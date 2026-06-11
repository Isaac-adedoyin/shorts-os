import type { ProjectRecord } from "@shorts/shared";
import OpenAI from "openai";
import { buildCtaPrompt, buildHookPrompt, buildScriptPrompt } from "./prompts";

type HookCandidate = { text: string; score: number };
type ScriptResult = { title: string; script: string; scenes: string[] };

let client: OpenAI | null = null;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return client;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

async function generateJson(prompt: string) {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL ?? "gpt-5.1-mini",
    input: prompt
  });

  return response.output_text;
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
    script: `${hook} Start with the pain point, show the product in action, explain the shift, and close with a direct invitation.`,
    scenes: [
      hook,
      `Show the product solving ${angle.toLowerCase()} quickly with real screens.`,
      `Close with a benefit-driven CTA that matches ${project.name}.`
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
