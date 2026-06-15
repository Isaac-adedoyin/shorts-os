import type { ProjectRecord } from "@shorts/shared";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildCtaPrompt, buildHookPrompt, buildScriptPrompt } from "./prompts";

type HookCandidate = { text: string; score: number };
type ScriptResult = { 
  title: string; 
  script: string; 
  scenes: Array<{ text: string; visual_suggestion: string }> 
};

let genAI: GoogleGenerativeAI | null = null;

function getClient() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey);
  }

  return genAI;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    // Remove markdown code blocks if present
    const cleanJson = value.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson) as T;
  } catch {
    return fallback;
  }
}

async function generateJson(prompt: string) {
  const ai = getClient();

  if (!ai) {
    return null;
  }

  const model = ai.getGenerativeModel({
    model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return null;
  }
}

export async function generateHooks(project: ProjectRecord, angle: string): Promise<HookCandidate[]> {
  const fallback = [
    { text: `The ${angle} trick ${project.target_audience ?? "your audience"} keeps missing`, score: 0.84 },
    { text: `This is how ${project.name} makes ${angle.toLowerCase()} feel effortless`, score: 0.8 },
    { text: `Stop posting random clips. Build ${angle.toLowerCase()} reels that convert.`, score: 0.77 }
  ];

  const output = await generateJson(buildHookPrompt(project, angle));
  if (!output) {
    return fallback;
  }

  const parsed = parseJson<{ hooks: HookCandidate[] }>(output, { hooks: fallback });
  return parsed.hooks?.length ? parsed.hooks : fallback;
}

export async function generateScript(
  project: ProjectRecord,
  hook: string,
  angle: string,
  outputMode: "reel" | "video"
): Promise<ScriptResult> {
  const fallback = {
    title: `${project.name} ${angle} reel`,
    script: `${hook}. This is a problem we solve every day at ${project.name}. Let's change how you handle ${angle.toLowerCase()}.`,
    scenes: [
      { text: hook, visual_suggestion: "Intense close-up related to the hook" },
      { text: `Most people struggle with ${angle.toLowerCase()}, but it doesn't have to be hard.`, visual_suggestion: "Person looking confused or overwhelmed" },
      { text: `With ${project.name}, we've built the ultimate solution for ${project.target_audience ?? "you"}.`, visual_suggestion: "Fast montage of the product UI" },
      { text: `Click the link to get started today.`, visual_suggestion: "Direct call to action screen" }
    ]
  };

  const output = await generateJson(buildScriptPrompt(project, hook, angle, outputMode));
  if (!output) {
    return fallback;
  }

  return parseJson<ScriptResult>(output, fallback);
}

export async function generateCta(project: ProjectRecord, script: string): Promise<string> {
  const fallback = project.cta_preferences?.[0] ?? "Try it now";
  const output = await generateJson(buildCtaPrompt(project, script));

  if (!output) {
    return fallback;
  }

  const parsed = parseJson<{ cta: string }>(output, { cta: fallback });
  return parsed.cta || fallback;
}
