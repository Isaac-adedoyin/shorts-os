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
import path from "node:path";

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

/**
 * Maps the AI's visual intent to the actual local media library using a keyword intersection.
 * Bypasses HTTP (port 3000) and returns a raw `file://` protocol path for Chromium.
 */
function resolveBestAssetPath(suggestion: string, assets: AssetRecord[]): { url?: string; type?: "video" | "image" } {
  if (!assets || assets.length === 0) return {};
  
  // Normalize AI suggestion, stripping out basic stop words for better TF-IDF scoring
  const rawWords = suggestion.toLowerCase().match(/\b(\w+)\b/g) || [];
  const stopWords = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'with', 'at', 'is', 'to', 'and']);
  const targetWords = rawWords.filter(word => !stopWords.has(word));
  
  let bestAsset = assets[0];
  let bestScore = -1;

  for (const asset of assets) {
    // Combine name, description (if available), and mime_type for robust keyword matching
    const meta = `${asset.name} ${asset.mime_type}`.toLowerCase();
    
    let score = 0;
    for (const word of targetWords) {
      if (meta.includes(word)) score++;
    }

    if (score > bestScore) {
      bestScore = score;
      bestAsset = asset;
    }
  }

  // Determine media type based on standard mime types or extensions
  const isVideo = bestAsset.mime_type?.startsWith("video/") || bestAsset.storage_path.endsWith(".mp4");

  // Bypass Next.js HTTP server. Feed headless Chromium the absolute file path.
  const resolvedUrl = bestAsset.storage_path.startsWith("http") 
    ? bestAsset.storage_path 
    : `file://${bestAsset.storage_path.startsWith("/") ? bestAsset.storage_path : path.resolve(bestAsset.storage_path)}`;

  return {
    url: resolvedUrl,
    type: isVideo ? "video" : "image"
  };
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
    
    console.log(`[Worker] Loading context for Project: ${job.project_id}`);
    const { project, assets } = await loadProjectContext(job.project_id);

    // --- 1. AI Generation ---
    console.log(`[Worker] Generating hooks & script for angle: ${angle}`);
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

    // --- 2. Media Resolution ---
    console.log(`[Worker] Resolving media for ${script.scenes.length} scenes...`);
    const resolvedScenes = script.scenes.map((scene) => {
      // Fallback to the caption text if visual_suggestion is hallucinated away by the LLM
      const suggestion = scene.visual_suggestion || scene.text;
      const media = resolveBestAssetPath(suggestion, assets);
      
      return {
        text: scene.text,
        assetUrl: media.url,
        assetType: media.type
      };
    });

    // --- 3. Payload Construction ---
    // NOTE: This requires `buildReelPayload` in video-engine to be updated to accept `resolvedScenes`
    const payload = buildReelPayload({
      project,
      assets, // Keeping to satisfy your existing signature, though no longer used for B-roll selection
      scriptTitle: script.title,
      scenes: resolvedScenes as any, // Mapped to the new structure containing assetUrl/Type
      cta,
      assetUrls: {}, // Deprecated: No longer routing through the HTTP map
      outputMode
    });

    // --- 4. Video Rendering ---
    console.log(`[Worker] Executing Remotion render...`);
    const render = await renderReel(payload);
    
    const fileBuffer = await fs.readFile(render.outputLocation);
    const localOutputPath = getRenderFilePath(job.reel_id);
    
    // Copy the file out of the OS tmpdir to your persistent data directory
    await fs.copyFile(render.outputLocation, localOutputPath);
    const outputUrl = `/api/renders/${job.reel_id}`;

    // Memory Management: Clean up the orphaned Remotion temporary directory
    try {
      await fs.rm(path.dirname(render.outputLocation), { recursive: true, force: true });
    } catch (cleanupErr) {
      console.warn(`[Worker] Failed to cleanup temp directory: ${path.dirname(render.outputLocation)}`);
    }

    // --- 5. State Updates ---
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
      value: { hook: topHook.text, cta },
      confidence: topHook.score
    });

    console.log(`[Worker] Job ${jobId} completed successfully.`);
    return true;

  } catch (error) {
    console.error(`[Worker] Job ${jobId} failed:`, error);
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
    // Processed sequentially to avoid OOM crashes from multiple headless Chromium instances
    await processJob(job.id);
    processed.push(job.id);
  }
  return processed;
}


// import { generateCta, generateHooks, generateScript } from "@shorts/ai-engine";
// import {
//   createGeneratedScript,
//   createHooks,
//   getAssetPublicUrl,
//   getProject,
//   getRenderFilePath,
//   getRenderJob,
//   listAssets,
//   listProjects,
//   listRenderJobs,
//   updateReel,
//   updateRenderJob,
//   upsertAiMemory
// } from "@shorts/local-store";
// import type { AssetRecord, ProjectRecord } from "@shorts/shared";
// import { buildReelPayload, renderReel } from "@shorts/video-engine";
// import fs from "node:fs/promises";

// const anglePool = [
//   "productivity",
//   "AI tools",
//   "exam stress",
//   "motivation",
//   "luxury",
//   "educational",
//   "funny",
//   "startup life",
//   "storytelling"
// ];

// function chooseAngle(inputAngle?: string) {
//   if (inputAngle?.trim()) {
//     return inputAngle;
//   }

//   return anglePool[Math.floor(Math.random() * anglePool.length)];
// }

// async function loadProjectContext(projectId: string) {
//   const [project, assets] = await Promise.all([getProject(projectId), listAssets(projectId)]);

//   if (!project) {
//     throw new Error("Project not found.");
//   }

//   return {
//     project: project as ProjectRecord,
//     assets: (assets ?? []) as AssetRecord[]
//   };
// }

// async function processJob(jobId: string) {
//   const job = await getRenderJob(jobId);
//   if (!job || job.status !== "queued") {
//     return false;
//   }

//   await updateRenderJob(jobId, { status: "processing", started_at: new Date().toISOString() });
//   await updateReel(job.reel_id, { status: "rendering" });

//   try {
//     const angle = chooseAngle(typeof job.input_payload?.angle === "string" ? job.input_payload.angle : undefined);
//     const outputMode = job.input_payload?.outputMode === "video" ? "video" : "reel";
//     const { project, assets } = await loadProjectContext(job.project_id);

//     const hooks = await generateHooks(project, angle);
//     const topHook = hooks[0];
//     const storedHooks = await createHooks(
//       project.id,
//       hooks.map((hook) => ({
//         content: hook.text,
//         score: hook.score,
//         source: "ai",
//         status: "generated"
//       }))
//     );

//     const script = await generateScript(project, topHook.text, angle, outputMode);
//     const cta = await generateCta(project, script.script);

//     const scriptRow = await createGeneratedScript({
//       projectId: project.id,
//       hookId: storedHooks[0]?.id ?? null,
//       title: script.title,
//       scriptText: script.script,
//       ctaText: cta,
//       status: "used"
//     });

//     const assetUrls = Object.fromEntries(
//       assets.map((asset) => [asset.id, asset.public_url ?? getAssetPublicUrl(asset.id)])
//     );

//     const payload = buildReelPayload({
//       project,
//       assets,
//       scriptTitle: script.title,
//       scenes: script.scenes.map(s => s.text),
//       cta,
//       assetUrls,
//       outputMode
//     });

//     const render = await renderReel(payload);
//     const fileBuffer = await fs.readFile(render.outputLocation);
//     const localOutputPath = getRenderFilePath(job.reel_id);
//     await fs.copyFile(render.outputLocation, localOutputPath);
//     const outputUrl = `/api/renders/${job.reel_id}`;

//     await updateReel(job.reel_id, {
//       status: "completed",
//       script_id: scriptRow.id,
//       output_url: outputUrl,
//       output_duration_ms: Math.round((render.durationInFrames / 30) * 1000),
//       render_metadata: {
//         ...payload,
//         localOutputPath,
//         fileSizeBytes: fileBuffer.byteLength
//       }
//     });
//     await updateRenderJob(jobId, {
//       status: "completed",
//       completed_at: new Date().toISOString(),
//       output_payload: { outputUrl, localOutputPath, fileSizeBytes: fileBuffer.byteLength }
//     });
//     await upsertAiMemory({
//       projectId: project.id,
//       memoryType: "hook_preference",
//       key: `top-hook:${angle.toLowerCase()}`,
//       value: {
//         hook: topHook.text,
//         cta
//       },
//       confidence: topHook.score
//     });

//     return true;
//   } catch (error) {
//     await updateReel(job.reel_id, { status: "failed" });
//     await updateRenderJob(jobId, {
//       status: "failed",
//       completed_at: new Date().toISOString(),
//       error_message: error instanceof Error ? error.message : "Unknown render failure"
//     });
//     throw error;
//   }
// }

// export async function processRenderJobById(jobId: string) {
//   return processJob(jobId);
// }

// export async function processQueuedJobs(limit = 1) {
//   const projects = await listProjects();
//   const jobs = (await Promise.all(projects.map((project) => listRenderJobs(project.id))))
//     .flat()
//     .filter((job) => job.status === "queued")
//     .sort((a, b) => a.created_at.localeCompare(b.created_at))
//     .slice(0, limit);

//   const processed: string[] = [];
//   for (const job of jobs) {
//     await processJob(job.id);
//     processed.push(job.id);
//   }
//   return processed;
// }
