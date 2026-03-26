import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import logger from "../config/logger.js";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export interface AuthRequest extends Request {
  userId: string;
  userEmail: string;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  // Check Authorization: Bearer <token> header first, then cookie
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
  const token = bearerToken ?? req.cookies?.token ?? null;

  if (!token) {
    logger.warn(`[auth] No token provided — ${req.method} ${req.originalUrl}`);
    res.status(401).json({ error: "Unauthorized — no token provided" });
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { id: string; email: string };
    (req as AuthRequest).userId = payload.id;
    (req as AuthRequest).userEmail = payload.email;
    logger.info(`[auth] Token valid — userId=${payload.id} ${req.method} ${req.originalUrl}`);
    next();
  } catch (err) {
    logger.warn(`[auth] Invalid/expired token — ${req.method} ${req.originalUrl}`);
    res.status(401).json({ error: "Unauthorized — invalid or expired token" });
  }
}
