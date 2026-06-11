import { z } from "zod";

export const createAssetSchema = z.object({
  name: z.string().min(1),
  categoryId: z.string().uuid().nullable().optional(),
  storagePath: z.string().min(1),
  mimeType: z.string().min(1),
  fileSizeBytes: z.number().int().nonnegative(),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
  durationMs: z.number().int().nullable().optional()
});

