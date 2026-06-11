import type { ProjectRecord } from "@shorts/shared";

export function buildHookPrompt(project: ProjectRecord, angle: string) {
  return `You are generating high-performing short-form video hooks.
Project: ${project.name}
Niche: ${project.niche ?? "general"}
Target audience: ${project.target_audience ?? "broad"}
Brand tone: ${project.brand_tone ?? "clear and useful"}
Requested angle: ${angle}
Vary the style across shocking, relatable, educational, storytelling, emotional, funny, and startup grind.

Return JSON only in this shape:
{"hooks":[{"text":"...", "score":0.0},{"text":"...", "score":0.0},{"text":"...", "score":0.0}]}`;
}

export function buildScriptPrompt(project: ProjectRecord, hook: string, angle: string, outputMode: "reel" | "video") {
  return `Write a concise, engaging short-form vertical reel script.
Project: ${project.name}
Target audience: ${project.target_audience ?? "broad"}
Brand tone: ${project.brand_tone ?? "clear and useful"}
Angle: ${angle}
Hook: ${hook}
Output mode: ${outputMode}
Vary pacing, scene structure, and visual rhythm.

Return JSON only in this shape:
{"title":"...", "script":"...", "scenes":["...", "...", "..."]}`;
}

export function buildCtaPrompt(project: ProjectRecord, script: string) {
  return `Generate one concise CTA line for the following brand and reel script.
Project: ${project.name}
CTA preferences: ${(project.cta_preferences ?? []).join(", ") || "Download, learn more, try now"}
Script: ${script}

Return JSON only in this shape:
{"cta":"..."}`;
}
