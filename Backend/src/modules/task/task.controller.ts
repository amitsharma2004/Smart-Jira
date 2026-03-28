import { Request, Response } from "express";
import { supabase } from "../../config/supabase.js";
import logger from "../../config/logger.js";
import { AuthRequest } from "../../middleware/auth.middleware.js";
import { createTaskSchema, updateTaskSchema } from "./task.validation.js";

const SELECT = `
  id, title, priority, status, github_issue_number,
  file_path, root_cause, fix_suggestion, confidence,
  fix_applied, created_at, resolved_at, assigned_to
`;

// GET /api/v1/projects/:id/tasks
export async function getTasks(req: Request, res: Response) {
  const projectId = req.params.id;
  const { status } = req.query;

  logger.info(`[tasks] Fetching for projectId=${projectId} status=${status ?? "all"}`);

  let query = supabase
    .from("tasks")
    .select(SELECT)
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, error } = await query;

  if (error) {
    logger.error(`[tasks] Fetch failed — ${error.message}`);
    res.status(500).json({ error: "Could not fetch tasks" });
    return;
  }

  res.json({ tasks: data });
}

// POST /api/v1/projects/:id/tasks
export async function createTask(req: Request, res: Response) {
  const projectId = req.params.id;

  const { error: valError, value } = createTaskSchema.validate(req.body);
  if (valError) {
    logger.warn(`[tasks] Validation failed — ${valError.details[0].message}`);
    res.status(400).json({ error: valError.details[0].message });
    return;
  }

  logger.info(`[tasks] Creating task for projectId=${projectId} title="${value.title}"`);

  const { data, error } = await supabase
    .from("tasks")
    .insert({ project_id: projectId, ...value })
    .select(SELECT)
    .single();

  if (error) {
    logger.error(`[tasks] Create failed — ${error.message}`);
    res.status(500).json({ error: "Could not create task" });
    return;
  }

  logger.info(`[tasks] Created taskId=${data.id}`);
  res.status(201).json({ task: data });
}

// PATCH /api/v1/projects/:id/tasks/:taskId
export async function updateTask(req: Request, res: Response) {
  const { id: projectId, taskId } = req.params;

  const { error: valError, value } = updateTaskSchema.validate(req.body);
  if (valError) {
    logger.warn(`[tasks] Update validation failed — ${valError.details[0].message}`);
    res.status(400).json({ error: valError.details[0].message });
    return;
  }

  // auto set resolved_at when status → resolved
  if (value.status === "resolved" && !value.resolved_at) {
    value.resolved_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(value)
    .eq("id", taskId)
    .eq("project_id", projectId)
    .select(SELECT)
    .single();

  if (error || !data) {
    logger.error(`[tasks] Update failed — ${error?.message}`);
    res.status(404).json({ error: "Task not found or update failed" });
    return;
  }

  logger.info(`[tasks] Updated taskId=${taskId}`);
  res.json({ task: data });
}

// DELETE /api/v1/projects/:id/tasks/:taskId
export async function deleteTask(req: Request, res: Response) {
  const { id: projectId, taskId } = req.params;

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("project_id", projectId);

  if (error) {
    logger.error(`[tasks] Delete failed — ${error.message}`);
    res.status(500).json({ error: "Could not delete task" });
    return;
  }

  logger.info(`[tasks] Deleted taskId=${taskId}`);
  res.status(204).send();
}
