import { Request, Response } from "express";
import { supabase } from "../../config/supabase.js";
import logger from "../../config/logger.js";
import { AuthRequest } from "../../middleware/auth.middleware.js";
import { createProjectSchema, updateProjectSchema } from "./project.validation.js";
import { seedDefaultAgents } from "../agent/agent.seed.js";

const SELECT_FIELDS = "id, name, github_repo, github_owner, auto_fix_enabled, skills_config, created_at";

// GET /api/v1/projects
export async function getProjects(req: Request, res: Response) {
  const userId = (req as AuthRequest).userId;
  logger.info(`[projects] Fetching all for userId=${userId}`);

  const { data, error } = await supabase
    .from("projects")
    .select(SELECT_FIELDS)
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    logger.error(`[projects] Fetch failed — ${error.message}`);
    res.status(500).json({ error: "Could not fetch projects" });
    return;
  }

  res.json({ projects: data });
}

// GET /api/v1/projects/:id
export async function getProject(req: Request, res: Response) {
  const userId = (req as AuthRequest).userId;
  const { id } = req.params;
  logger.info(`[projects] Fetching projectId=${id} for userId=${userId}`);

  const { data, error } = await supabase
    .from("projects")
    .select(SELECT_FIELDS)
    .eq("id", id)
    .eq("owner_id", userId)
    .single();

  if (error || !data) {
    logger.warn(`[projects] Not found — projectId=${id} userId=${userId}`);
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json({ project: data });
}

// POST /api/v1/projects
export async function createProject(req: Request, res: Response) {
  const userId = (req as AuthRequest).userId;

  const { error: valError, value } = createProjectSchema.validate(req.body);
  if (valError) {
    logger.warn(`[projects] Validation failed — ${valError.details[0].message}`);
    res.status(400).json({ error: valError.details[0].message });
    return;
  }

  logger.info(`[projects] Creating for userId=${userId} name=${value.name}`);

  const { data, error } = await supabase
    .from("projects")
    .insert({ owner_id: userId, ...value, auto_fix_enabled: value.auto_fix_enabled ?? false })
    .select(SELECT_FIELDS)
    .single();

  if (error) {
    logger.error(`[projects] Create failed — ${error.message}`);
    res.status(500).json({ error: "Could not create project" });
    return;
  }

  logger.info(`[projects] Created projectId=${data.id}`);
  await seedDefaultAgents(data.id);
  res.status(201).json({ project: data });
}

// PATCH /api/v1/projects/:id
export async function updateProject(req: Request, res: Response) {
  const userId = (req as AuthRequest).userId;
  const { id } = req.params;

  const { error: valError, value } = updateProjectSchema.validate(req.body);
  if (valError) {
    logger.warn(`[projects] Update validation failed — ${valError.details[0].message}`);
    res.status(400).json({ error: valError.details[0].message });
    return;
  }

  logger.info(`[projects] Updating projectId=${id} for userId=${userId}`);

  const { data, error } = await supabase
    .from("projects")
    .update(value)
    .eq("id", id)
    .eq("owner_id", userId)
    .select(SELECT_FIELDS)
    .single();

  if (error || !data) {
    logger.error(`[projects] Update failed — ${error?.message}`);
    res.status(404).json({ error: "Project not found or update failed" });
    return;
  }

  logger.info(`[projects] Updated projectId=${id}`);
  res.json({ project: data });
}

// DELETE /api/v1/projects/:id
export async function deleteProject(req: Request, res: Response) {
  const userId = (req as AuthRequest).userId;
  const { id } = req.params;

  logger.info(`[projects] Deleting projectId=${id} for userId=${userId}`);

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("owner_id", userId);

  if (error) {
    logger.error(`[projects] Delete failed — ${error.message}`);
    res.status(500).json({ error: "Could not delete project" });
    return;
  }

  logger.info(`[projects] Deleted projectId=${id}`);
  res.status(204).send();
}
