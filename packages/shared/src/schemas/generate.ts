import { z } from "zod";

export const generateReelRequestSchema = z.object({
  angle: z.string().min(2).optional(),
  templateKey: z.string().default("saas_promo"),
  outputMode: z.enum(["reel", "video"]).default("reel")
});
