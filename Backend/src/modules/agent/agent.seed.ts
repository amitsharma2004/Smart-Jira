import { supabase } from "../../config/supabase.js";
import logger from "../../config/logger.js";

const DEFAULT_AGENTS = [
  {
    name: "Issue Analyzer",
    type: "ISSUE_ANALYZER",
    config: { autoLabel: true, autoAssign: true },
    is_active: true,
  },
  {
    name: "Code Fixer",
    type: "CODE_FIXER",
    config: { autoFix: false, confidenceThreshold: "high" },
    is_active: true,
  },
  {
    name: "Standup Reporter",
    type: "STANDUP_REPORTER",
    config: { cronTime: "30 4 * * 1-5", slackChannel: "" },
    is_active: true,
  },
];

export async function seedDefaultAgents(projectId: string): Promise<void> {
  const rows = DEFAULT_AGENTS.map((a) => ({ ...a, project_id: projectId }));

  const { error } = await supabase.from("agents").insert(rows);

  if (error) {
    logger.error(`[agents] Seed failed for projectId=${projectId} — ${error.message}`);
  } else {
    logger.info(`[agents] Seeded ${rows.length} default agents for projectId=${projectId}`);
  }
}
