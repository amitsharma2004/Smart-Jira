import { Router, Request, Response } from "express";
import { supabase } from "../../config/supabase.js";
import logger from "../../config/logger.js";
import { authenticate, AuthRequest } from "../../middleware/auth.middleware.js";

const router = Router({ mergeParams: true }); // gets :id from parent

// GET /api/v1/projects/:id/agents
router.get("/", authenticate, async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).userId;
  const projectId = req.params.id;

  logger.info(`[agents] Fetching for projectId=${projectId} userId=${userId}`);

  const { data, error } = await supabase
    .from("agents")
    .select("id, name, type, config, is_active, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    logger.error(`[agents] Fetch failed — ${error.message}`);
    res.status(500).json({ error: "Could not fetch agents" });
    return;
  }

  logger.info (data.length);

  res.json({ agents: data });
});

// PATCH /api/v1/projects/:id/agents/:agentId
router.patch("/:agentId", authenticate, async (req: Request, res: Response) => {
  const { id: projectId, agentId } = req.params;
  const { is_active, config } = req.body;

  logger.info(`[agents] Updating agentId=${agentId} projectId=${projectId}`);

  const { data, error } = await supabase
    .from("agents")
    .update({ ...(is_active !== undefined && { is_active }), ...(config && { config }) })
    .eq("id", agentId)
    .eq("project_id", projectId)
    .select()
    .single();

  if (error || !data) {
    logger.error(`[agents] Update failed — ${error?.message}`);
    res.status(404).json({ error: "Agent not found or update failed" });
    return;
  }

  res.json({ agent: data });
});

export default router;
