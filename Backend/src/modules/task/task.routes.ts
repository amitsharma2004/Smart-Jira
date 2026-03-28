import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { getTasks, createTask, updateTask, deleteTask } from "./task.controller.js";

const router = Router({ mergeParams: true });

router.get("/", authenticate, getTasks);
router.post("/", authenticate, createTask);
router.patch("/:taskId", authenticate, updateTask);
router.delete("/:taskId", authenticate, deleteTask);

export default router;
