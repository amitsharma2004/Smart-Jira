import { Router, Request, Response } from "express";
import { supabase } from "../config/supabase.js";
import logger from "../config/logger.js";
import jwt from "jsonwebtoken";

const router = Router();

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID!;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET!;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const JWT_SECRET = process.env.JWT_SECRET || "secret";

// Step 1: Redirect to GitHub
router.get("/github", (_req: Request, res: Response) => {
  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: `http://localhost:${process.env.PORT || 3000}/api/v1/auth/github/callback`,
    scope: "read:user user:email",
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

// Step 2: GitHub callback
router.get("/github/callback", async (req: Request, res: Response) => {
  const code = req.query.code as string;

  if (!code) {
    res.status(400).json({ error: "No code provided" });
    return;
  }

  try {
    // Exchange code → access token
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ client_id: GITHUB_CLIENT_ID, client_secret: GITHUB_CLIENT_SECRET, code }),
    });

    const tokenData = await tokenRes.json() as { access_token?: string; error?: string };

    if (!tokenData.access_token) {
      logger.error(`[oauth] Token exchange failed — ${JSON.stringify(tokenData)}`);
      res.status(401).json({ error: "GitHub authentication failed" });
      return;
    }

    logger.info("[oauth] Token exchange successful");

    // Fetch GitHub user
    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json" },
    });
    const githubUser = await userRes.json() as {
      id: number; login: string; name: string; avatar_url: string; email: string | null;
    };

    logger.info(`[oauth] GitHub user fetched — login=${githubUser.login}`);

    // Fetch primary verified email if not public
    let email = githubUser.email;
    if (!email) {
      const emailRes = await fetch("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json" },
      });
      const emails = await emailRes.json() as { email: string; primary: boolean; verified: boolean }[];
      email = emails.find((e) => e.primary && e.verified)?.email ?? null;
    }

    if (!email) {
      logger.error("[oauth] Could not retrieve email from GitHub");
      res.status(400).json({ error: "Could not retrieve email from GitHub" });
      return;
    }

    // Check if user exists by github_id or email
    const { data: existingUser } = await supabase
      .from("users")
      .select("id, email, github_id")
      .or(`github_id.eq.${githubUser.id},email.eq.${email}`)
      .single();

    let userId: string;

    if (existingUser) {
      // Update github info if missing
      if (!existingUser.github_id) {
        await supabase
          .from("users")
          .update({ github_id: githubUser.id, github_username: githubUser.login, avatar_url: githubUser.avatar_url })
          .eq("id", existingUser.id);
      }
      userId = existingUser.id;
      logger.info(`[oauth] Existing user logged in — userId=${userId} email=${email}`);
    } else {
      // Create new user
      const { data: newUser, error: insertError } = await supabase
        .from("users")
        .insert({
          email,
          name: githubUser.name || githubUser.login,
          github_id: githubUser.id,
          github_username: githubUser.login,
          avatar_url: githubUser.avatar_url,
          role: "member",
        })
        .select("id")
        .single();

      if (insertError || !newUser) {
        logger.error(`[oauth] User insert failed — ${insertError?.message}`);
        res.status(500).json({ error: "Could not create user" });
        return;
      }

      userId = newUser.id;
      logger.info(`[oauth] New user created — userId=${userId} email=${email}`);
    }

    // Issue JWT
    const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.redirect(`${FRONTEND_URL}/dashboard`);
  } catch (err) {
    logger.error(`[oauth] Unhandled error — ${err}`);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
