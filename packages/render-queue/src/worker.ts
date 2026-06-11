import { generateCta, generateHooks, generateScript } from "@shorts/ai-engine";
import {
  createGeneratedScript,
  createHooks,
  getAssetPublicUrl,
  getProject,
  getRenderFilePath,
  getRenderJob,
  listAssets,
  listProjects,
  listRenderJobs,
  updateReel,
  updateRenderJob,
  upsertAiMemory
} from "@shorts/local-store";
import type { AssetRecord, ProjectRecord } from "@shorts/shared";
import { buildReelPayload, renderReel } from "@shorts/video-engine";
import fs from "node:fs/promises";

const anglePool = [
  "productivity",
  "AI tools",
  "exam stress",
  "motivation",
  "luxury",
  "educational",
  "funny",
  "startup life",
  "storytelling"
];

function chooseAngle(inputAngle?: string) {
  if (inputAngle?.trim()) {
    return inputAngle;
  }

  return anglePool[Math.floor(Math.random() * anglePool.length)];
}

async function loadProjectContext(projectId: string) {
  const [project, assets] = await Promise.all([getProject(projectId), listAssets(projectId)]);

  if (!project) {
    throw new Error("Project not found.");
  }

  return {
    project: project as ProjectRecord,
    assets: (assets ?? []) as AssetRecord[]
  };
}

async function processJob(jobId: string) {
  const job = await getRenderJob(jobId);
  if (!job || job.status !== "queued") {
    return false;
  }

  await updateRenderJob(jobId, { status: "processing", started_at: new Date().toISOString() });
  await updateReel(job.reel_id, { status: "rendering" });

  try {
    const angle = chooseAngle(typeof job.input_payload?.angle === "string" ? job.input_payload.angle : undefined);
    const outputMode = job.input_payload?.outputMode === "video" ? "video" : "reel";
    const { project, assets } = await loadProjectContext(job.project_id);

    const hooks = await generateHooks(project, angle);
    const topHook = hooks[0];
    const storedHooks = await createHooks(
      project.id,
      hooks.map((hook) => ({
        content: hook.text,
        score: hook.score,
        source: "ai",
        status: "generated"
      }))
    );

    const script = await generateScript(project, topHook.text, angle, outputMode);
    const cta = await generateCta(project, script.script);

    const scriptRow = await createGeneratedScript({
      projectId: project.id,
      hookId: storedHooks[0]?.id ?? null,
      title: script.title,
      scriptText: script.script,
      ctaText: cta,
      status: "used"
    });

    const assetUrls = Object.fromEntries(
      assets.map((asset) => [asset.id, asset.public_url ?? getAssetPublicUrl(asset.id)])
    );

    const payload = buildReelPayload({
      project,
      assets,
      scriptTitle: script.title,
      scenes: script.scenes,
      cta,
      assetUrls,
      outputMode
    });

    const render = await renderReel(payload);
    const fileBuffer = await fs.readFile(render.outputLocation);
    const localOutputPath = getRenderFilePath(job.reel_id);
    await fs.copyFile(render.outputLocation, localOutputPath);
    const outputUrl = `/api/renders/${job.reel_id}`;

    await updateReel(job.reel_id, {
      status: "completed",
      script_id: scriptRow.id,
      output_url: outputUrl,
      output_duration_ms: Math.round((render.durationInFrames / 30) * 1000),
      render_metadata: {
        ...payload,
        localOutputPath,
        fileSizeBytes: fileBuffer.byteLength
      }
    });
    await updateRenderJob(jobId, {
      status: "completed",
      completed_at: new Date().toISOString(),
      output_payload: { outputUrl, localOutputPath, fileSizeBytes: fileBuffer.byteLength }
    });
    await upsertAiMemory({
      projectId: project.id,
      memoryType: "hook_preference",
      key: `top-hook:${angle.toLowerCase()}`,
      value: {
        hook: topHook.text,
        cta
      },
      confidence: topHook.score
    });

    return true;
  } catch (error) {
    await updateReel(job.reel_id, { status: "failed" });
    await updateRenderJob(jobId, {
      status: "failed",
      completed_at: new Date().toISOString(),
      error_message: error instanceof Error ? error.message : "Unknown render failure"
    });
    throw error;
  }
}

export async function processRenderJobById(jobId: string) {
  return processJob(jobId);
}

export async function processQueuedJobs(limit = 1) {
  const projects = await listProjects();
  const jobs = (await Promise.all(projects.map((project) => listRenderJobs(project.id))))
    .flat()
    .filter((job) => job.status === "queued")
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .slice(0, limit);

  const processed: string[] = [];
  for (const job of jobs) {
    await processJob(job.id);
    processed.push(job.id);
  }
  return processed;
}
