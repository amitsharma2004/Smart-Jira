import Joi from "joi";

export const createProjectSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  github_repo: Joi.string().max(100).optional().allow(""),
  github_owner: Joi.string().max(100).optional().allow(""),
  github_token: Joi.string().optional().allow(""),
  skills_config: Joi.object().optional(),
  auto_fix_enabled: Joi.boolean().optional(),
});

export const updateProjectSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  github_repo: Joi.string().max(100).optional().allow(""),
  github_owner: Joi.string().max(100).optional().allow(""),
  github_token: Joi.string().optional().allow(""),
  skills_config: Joi.object().optional(),
  auto_fix_enabled: Joi.boolean().optional(),
}).min(1);
