export const storageBuckets = {
  assets: process.env.ASSET_BUCKET ?? "project-assets",
  renders: process.env.RENDER_BUCKET ?? "project-renders"
} as const;

