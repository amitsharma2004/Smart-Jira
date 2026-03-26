import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.js";
import userRouter from "./modules/user/user.routes.js";
import projectRouter from "./modules/project/project.routes.js";
import agentRouter from "./modules/agent/agent.routes.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/api/v1/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Auth routes (GitHub OAuth)
app.use("/api/v1/auth", authRouter);

// User routes (register, login, logout)
app.use("/api/v1/users", userRouter);

// Project routes
app.use("/api/v1/projects", projectRouter);

// Agent routes (nested under project)
app.use("/api/v1/projects/:id/agents", agentRouter);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Route Not Found" });
});

export default app;
