export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type ProjectRecord = {
  id: string;
  name: string;
  description: string | null;
  niche: string | null;
  target_audience: string | null;
  brand_tone: string | null;
  cta_preferences: string[];
};

export type AssetCategoryRecord = {
  id: string;
  project_id: string;
  name: string;
  slug: string;
  system_key: string | null;
  sort_order: number;
};

export type AssetRecord = {
  id: string;
  project_id: string;
  category_id: string | null;
  name: string;
  storage_path: string;
  public_url?: string | null;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  duration_ms: number | null;
  created_at: string;
};

export type ReelScene = {
  index: number;
  text: string;
  durationInFrames: number;
  assetUrl?: string;
  assetType?: "image" | "video";
  layout?: "cover" | "split-left" | "split-right" | "focus-card";
  accentColor?: string;
  eyebrow?: string;
  captionVariant?: "stack" | "quote" | "banner";
  motion?: "drift" | "push" | "parallax";
  transition?: "fade" | "slide-up" | "zoom-in";
};

export type ReelRenderPayload = {
  title: string;
  projectName: string;
  subtitleStyle: {
    primaryColor: string;
    accentColor: string;
  };
  cta: string;
  outputMode: "reel" | "video";
  scenes: ReelScene[];
};
