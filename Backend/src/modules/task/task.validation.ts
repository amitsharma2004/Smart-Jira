import Joi from "joi";

export const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  priority: Joi.string().valid("P0", "P1", "P2", "P3").default("P2"),
  status: Joi.string().valid("open", "in_progress", "fix_suggested", "fix_applied", "resolved").default("open"),
  github_issue_number: Joi.number().integer().optional(),
  assigned_to: Joi.string().uuid().optional().allow(null),
  file_path: Joi.string().optional().allow(""),
  root_cause: Joi.string().optional().allow(""),
  fix_suggestion: Joi.string().optional().allow(""),
  confidence: Joi.string().valid("low", "medium", "high").optional().allow(""),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  priority: Joi.string().valid("P0", "P1", "P2", "P3").optional(),
  status: Joi.string().valid("open", "in_progress", "fix_suggested", "fix_applied", "resolved").optional(),
  github_issue_number: Joi.number().integer().optional(),
  assigned_to: Joi.string().uuid().optional().allow(null),
  file_path: Joi.string().optional().allow(""),
  root_cause: Joi.string().optional().allow(""),
  fix_suggestion: Joi.string().optional().allow(""),
  confidence: Joi.string().valid("low", "medium", "high").optional().allow(""),
  fix_applied: Joi.boolean().optional(),
  resolved_at: Joi.string().isoDate().optional().allow(null),
}).min(1);
