import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { getProjects, getProject, createProject, updateProject, deleteProject } from "./project.controller.js";
import agentRouter from "../agent/agent.routes.js";

const router = Router();

router.get("/", authenticate, getProjects);
router.post("/", authenticate, createProject);
router.get("/:id", authenticate, getProject);
router.patch("/:id", authenticate, updateProject);
router.delete("/:id", authenticate, deleteProject);

// Nested: /api/v1/projects/:id/agents
router.use("/:id/agents", agentRouter);

export default router;
