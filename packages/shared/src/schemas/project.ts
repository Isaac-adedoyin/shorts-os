import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().default(""),
  niche: z.string().optional().default(""),
  targetAudience: z.string().optional().default(""),
  brandTone: z.string().optional().default(""),
  ctaPreferences: z.array(z.string()).default([])
});

