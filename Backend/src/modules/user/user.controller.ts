import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { supabase } from "../../config/supabase.js";
import logger from "../../config/logger.js";
import { registerSchema, loginSchema } from "./user.validation.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret";
const SALT_ROUNDS = 10;

// ── Register ─────────────────────────────────────────────────────────────────

export async function register(req: Request, res: Response) {
  const ip = req.ip;
  logger.info(`[register] Attempt from IP=${ip} body.email=${req.body?.email}`);

  const { error, value } = registerSchema.validate(req.body);
  if (error) {
    logger.warn(`[register] Validation failed — ${error.details[0].message}`);
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  const { name, email, password, github_username } = value;

  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("email", email)
    .single();

  if (existing) {
    logger.warn(`[register] Duplicate email attempt — email=${email}`);
    res.status(409).json({ error: "Email already in use" });
    return;
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const { data: user, error: dbError } = await supabase
    .from("users")
    .insert({ name, email, password_hash, github_username })
    .select("id, name, email, github_username, role, created_at")
    .single();

  if (dbError) {
    logger.error(`[register] DB insert failed — email=${email} error=${dbError.message}`);
    res.status(500).json({ error: "Could not create user" });
    return;
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

  logger.info(`[register] Success — userId=${user.id} email=${email}`);
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(201).json({ user, token });
}

// ── Login ─────────────────────────────────────────────────────────────────────

export async function login(req: Request, res: Response) {
  const ip = req.ip;
  logger.info(`[login] Attempt from IP=${ip} email=${req.body?.email}`);

  const { error, value } = loginSchema.validate(req.body);
  if (error) {
    logger.warn(`[login] Validation failed — ${error.details[0].message}`);
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  const { email, password } = value;

  const { data: user, error: dbError } = await supabase
    .from("users")
    .select("id, name, email, password_hash, github_username, role, created_at")
    .eq("email", email)
    .single();

  if (dbError || !user) {
    logger.warn(`[login] User not found — email=${email}`);
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    logger.warn(`[login] Wrong password — email=${email} userId=${user.id}`);
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

  logger.info(`[login] Success — userId=${user.id} email=${email}`);
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

  const { password_hash: _, ...safeUser } = user;
  res.json({ user: safeUser, token });
}

// ── Logout ────────────────────────────────────────────────────────────────────

export async function logout(req: Request, res: Response) {
  const ip = req.ip;
  logger.info(`[logout] Request from IP=${ip}`);
  res.clearCookie("token");
  logger.info(`[logout] Cookie cleared`);
  res.json({ message: "Logged out successfully" });
}
