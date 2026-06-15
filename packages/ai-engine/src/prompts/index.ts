import type { ProjectRecord } from "@shorts/shared";

/**
 * Hook Prompt: Optimized for pattern interrupts and human conversational tone.
 */
export function buildHookPrompt(project: ProjectRecord, angle: string) {
  return `You are an elite TikTok/Reels retention strategist. Your job is to write 3 hyper-realistic, native-feeling hooks.

Project Context:
- Brand: ${project.name}
- Niche: ${project.niche ?? "General"}
- Audience: ${project.target_audience ?? "Broad"}
- Tone: ${project.brand_tone ?? "Conversational, direct, and authentic"}
- Angle: ${angle}

STRATEGIC FRAMEWORKS:
1. The "Negative Frame" (e.g., "Stop doing X if you want Y. Do this instead.")
2. The "Insider Secret" (e.g., "I'm a [Profession], and here is why [Common Belief] is wrong.")
3. The "Micro-Story" (e.g., "How we went from [State A] to [State B] in [Timeframe].")

CRITICAL CONSTRAINTS (ANTI-AI GUARDRAILS):
- DO NOT use typical AI jargon: "Welcome to...", "Are you tired of...", "Harness the power", "Delve", "Transformative", "Ultimate".
- Keep it under 15 words per hook. People scroll fast. Speak like a real human.

Return purely valid JSON matching this schema:
{"hooks":[{"text":"...", "score":0.0}]}
`;
}

/**
 * Script Prompt: Optimized for Remotion rendering, pacing, and actionable media retrieval.
 */
export function buildScriptPrompt(project: ProjectRecord, hook: string, angle: string, outputMode: "reel" | "video") {
  // Reels require faster pacing (approx 2-3 seconds per visual change).
  const maxWordsPerScene = outputMode === "reel" ? 12 : 25;

  return `You are a master short-form video director and copywriter. Create a hyper-realistic, high-retention script.

Project Context:
- Brand: ${project.name}
- Angle: ${angle}
- Selected Hook: ${hook}

INSTRUCTIONS FOR TEXT (CAPTIONS):
1. Speak directly to the viewer. Use conversational, B1-level English.
2. BAN LIST: "Embark", "Revolutionize", "Furthermore", "In conclusion". Use contractions (I'm, You'll, We've).
3. STRICT PACING: Maximum ${maxWordsPerScene} words per scene.

INSTRUCTIONS FOR VISUAL SUGGESTIONS (B-ROLL):
The 'visual_suggestion' field is passed directly to an automated media search engine. It MUST be literal, actionable, and photorealistic.
Use this exact syntax: [Shot Type] + [Subject] + [Action] + [Lighting/Setting].
- BAD: "A person looking stressed."
- GOOD: "Medium close-up, exhausted 30-year-old man rubbing his eyes at a messy desk, cinematic low-light."
- BAD: "Showing the dashboard."
- GOOD: "Screen recording style, mouse cursor clicking a green 'Approve' button on a clean SaaS dashboard."

Return purely valid JSON matching this schema:
{
  "title": "Short catchy title",
  "script": "The full narrative flow for reference",
  "scenes": [
    { "text": "Caption 1", "visual_suggestion": "Description 1" },
    { "text": "Caption 2", "visual_suggestion": "Description 2" }
  ]
}
`;
}

/**
 * CTA Prompt: Optimized for native platform behavior (comments/shares over link clicks).
 */
export function buildCtaPrompt(project: ProjectRecord, script: string) {
  return `Generate ONE conversational Call to Action (CTA) for the end of a short-form video.

Project: ${project.name}
CTA Preferences: ${(project.cta_preferences ?? []).join(", ") || "Drop a comment, check the link"}
Script Context: ${script}

CONSTRAINTS:
- Make it sound like a creator talking to their audience, not a corporate ad.
- BAD: "Click the link in our bio to discover more today!"
- GOOD: "Comment 'ACCESS' below and I'll DM you the exact template." or "Check the link in my bio to grab this."
- Max 10 words.

Return purely valid JSON matching this schema:
{"cta":"..."}
`;
}

// import type { ProjectRecord } from "@shorts/shared";

// export function buildHookPrompt(project: ProjectRecord, angle: string) {
//   return `You are a viral content strategist. Generate 3 high-performing hooks for a short-form video.
// Project: ${project.name}
// Niche: ${project.niche ?? "general"}
// Description: ${project.description ?? "N/A"}
// Target audience: ${project.target_audience ?? "broad"}
// Brand tone: ${project.brand_tone ?? "clear and useful"}
// Requested angle: ${angle}

// STRATEGIES TO USE:
// - The "Contra-Intuitive" (e.g. Stop doing X if you want Y)
// - The "Authority Gap" (e.g. Most creators miss this one simple thing)
// - The "Specific Benefit" (e.g. How to save 10 hours a week using X)
// - The "Emotional/Relatable" (e.g. We've all been here before...)

// Return JSON only in this shape:
// {"hooks":[{"text":"...", "score":0.0},{"text":"...", "score":0.0},{"text":"...", "score":0.0}]}`;
// }

// export function buildScriptPrompt(project: ProjectRecord, hook: string, angle: string, outputMode: "reel" | "video") {
//   return `Create a punchy, high-conversion short-form video script.
// Project Name: ${project.name}
// Niche: ${project.niche ?? "general"}
// Description: ${project.description ?? "N/A"}
// Target audience: ${project.target_audience ?? "broad"}
// Brand tone: ${project.brand_tone ?? "clear and useful"}
// Angle: ${angle}
// Hook: ${hook}

// INSTRUCTIONS:
// 1. 'text': This is the EXACT text to appear as a caption on screen. Keep it short and punchy.
// 2. 'visual_suggestion': Describe the ideal visual b-roll for this scene (e.g. "Close up of a person looking frustrated", "Screenshot of a clean dashboard", "Cinematic drone shot of a city").
// 3. DO NOT include stage directions in the 'text' field.
// 4. Each scene should move the narrative forward.
// 5. Pacing should be fast-paced for a ${outputMode}.

// Return JSON only in this shape:
// {
//   "title": "Short catchy title",
//   "script": "The full narrative flow for reference",
//   "scenes": [
//     { "text": "Caption 1", "visual_suggestion": "Description 1" },
//     { "text": "Caption 2", "visual_suggestion": "Description 2" }
//   ]
// }`;
// }

// export function buildCtaPrompt(project: ProjectRecord, script: string) {
//   return `Generate one concise CTA line for the following brand and reel script.
// Project: ${project.name}
// CTA preferences: ${(project.cta_preferences ?? []).join(", ") || "Download, learn more, try now"}
// Script: ${script}

// Return JSON only in this shape:
// {"cta":"..."}`;
// }
