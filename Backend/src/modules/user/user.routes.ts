import { Router, Request, Response } from "express";
import { register, login, logout } from "./user.controller.js";
import { authenticate, AuthRequest } from "../../middleware/auth.middleware.js";
import { supabase } from "../../config/supabase.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// GET /api/v1/users/me — verify token and return user
router.get("/me", authenticate, async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).userId;

  const { data: user, error } = await supabase
    .from("users")
    .select("id, name, email, github_username, avatar_url, role, created_at")
    .eq("id", userId)
    .single();

  if (error || !user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({ user });
});

export default router;