import type { AssetRecord, ProjectRecord, ReelRenderPayload } from "@shorts/shared";
import fssync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const palette = ["#38bdf8", "#34d399", "#f59e0b", "#fb7185", "#a78bfa"];
const layouts: NonNullable<ReelRenderPayload["scenes"][number]["layout"]>[] = ["cover", "split-left", "split-right", "focus-card"];
const transitions: NonNullable<ReelRenderPayload["scenes"][number]["transition"]>[] = ["fade", "slide-up", "zoom-in"];
const captionVariants: NonNullable<ReelRenderPayload["scenes"][number]["captionVariant"]>[] = ["stack", "quote", "banner"];
const motionStyles: NonNullable<ReelRenderPayload["scenes"][number]["motion"]>[] = ["drift", "push", "parallax"];
const eyebrowPool = ["Hook", "Shift", "Proof", "Angle", "Signal", "Context"];

function resolveWorkspaceRoot() {
  let current = process.cwd();

  while (current !== path.dirname(current)) {
    if (fssync.existsSync(path.join(current, "apps")) && fssync.existsSync(path.join(current, "packages"))) {
      return current;
    }
    current = path.dirname(current);
  }

  return process.cwd();
}

const workspaceRoot = resolveWorkspaceRoot();

function sample<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function pickDuration(outputMode: "reel" | "video", text: string, index: number) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const base = outputMode === "video" ? 118 : 82;
  const byWords = words * (outputMode === "video" ? 4 : 3);
  const alternatingBias = index % 2 === 0 ? 10 : -4;
  const randomSwing = Math.floor(Math.random() * (outputMode === "video" ? 32 : 26));
  const duration = base + byWords + alternatingBias + randomSwing;

  return outputMode === "video" ? clamp(duration, 126, 188) : clamp(duration, 84, 144);
}

function pickLayout(index: number) {
  const rotated = [...layouts.slice(index % layouts.length), ...layouts.slice(0, index % layouts.length)];
  return sample(rotated);
}

function buildEyebrow(outputMode: "reel" | "video", index: number) {
  const prefix = outputMode === "video" ? "Sequence" : "Scene";
  return `${prefix} ${index + 1} · ${sample(eyebrowPool)}`;
}

function getBrowserExecutable() {
  const configured = process.env.CHROME_EXECUTABLE;
  if (configured) {
    return configured;
  }

  if (process.platform === "linux") {
    const linuxCandidates = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"];
    for (const candidate of linuxCandidates) {
      if (fssync.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  return macChrome;
}

function getBinariesDirectory() {
  const customDir = path.join(workspaceRoot, ".remotion-bin");
  if (process.platform === "darwin" && fssync.existsSync(customDir)) {
    return customDir;
  }

  return null;
}

function getRemotionPort() {
  const parsed = Number(process.env.REMOTION_PORT ?? NaN);
  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return 3100 + Math.floor(Math.random() * 800);
}

export function buildReelPayload(args: {
  project: ProjectRecord;
  // Kept for backward compatibility with your worker signature, though unused for shuffling now
  assets?: AssetRecord[]; 
  scriptTitle: string;
  // UPDATED: Now expects rich objects containing the resolved URL and type from the worker
  scenes: Array<{ text: string; assetUrl?: string; assetType?: "image" | "video" }>;
  cta: string;
  // Kept for backward compatibility, though bypasses HTTP mapping now
  assetUrls?: Record<string, string>; 
  outputMode: "reel" | "video";
}): ReelRenderPayload {

  return {
    title: args.scriptTitle,
    projectName: args.project.name,
    subtitleStyle: {
      primaryColor: "#f8fafc",
      accentColor: "#38bdf8"
    },
    cta: args.cta,
    outputMode: args.outputMode,
    scenes: args.scenes.map((scene, index) => ({
      index,
      text: scene.text,
      durationInFrames: pickDuration(args.outputMode, scene.text, index),
      // CRITICAL FIX: Consume the specific asset resolved by the AI/Worker
      assetUrl: scene.assetUrl,
      assetType: scene.assetType,
      layout: pickLayout(index),
      accentColor: sample(palette),
      eyebrow: buildEyebrow(args.outputMode, index),
      captionVariant: sample(captionVariants),
      motion: sample(motionStyles),
      transition: sample(transitions)
    }))
  };
}

export async function renderReel(payload: ReelRenderPayload) {
  if (process.platform === "darwin") {
    const darwinMajor = Number(os.release().split(".")[0] ?? "0");
    if (darwinMajor < 24) {
      console.warn("Mocking render since Remotion requires macOS 15+...");
      const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "shorts-render-"));
      const outputLocation = path.join(outDir, "reel.mp4");
      
      // Simulate rendering delay
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const demoPath = path.join(workspaceRoot, "tmp-assets/demo.mp4");
      if (fssync.existsSync(demoPath)) {
        await fs.copyFile(demoPath, outputLocation);
      } else {
        await fs.writeFile(outputLocation, Buffer.from(""));
      }
      
      return {
        outputLocation,
        durationInFrames: 300
      };
    }
  }

  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "shorts-render-"));
  const outputLocation = path.join(outDir, "reel.mp4");
  const remotionPort = getRemotionPort();

  const { bundle } = await import("@remotion/bundler");
  const renderer = await import("@remotion/renderer");

  const serveUrl = await bundle({
    entryPoint: path.join(workspaceRoot, "packages/video-engine/src/remotion/entry.tsx"),
    webpackOverride: (config) => config
  });

  const compositionOptions = {
    inputProps: payload,
    browserExecutable: getBrowserExecutable(),
    chromeMode: "chrome-for-testing",
    forceIPv4: true,
    port: remotionPort,
    logLevel: "error",
    chromiumOptions: {
      gl: null
    },
    binariesDirectory: getBinariesDirectory() ?? undefined
  } as Parameters<typeof renderer.getCompositions>[1];

  const compositions = await renderer.getCompositions(serveUrl, compositionOptions);

  const composition = compositions.find((item) => item.id === "ShortsTemplate");

  if (!composition) {
    throw new Error("ShortsTemplate composition was not found.");
  }

  const renderOptions = {
    codec: "h264",
    composition,
    serveUrl,
    outputLocation,
    inputProps: payload,
    browserExecutable: getBrowserExecutable(),
    chromeMode: "chrome-for-testing",
    forceIPv4: true,
    port: remotionPort,
    logLevel: "error",
    concurrency: 1,
    chromiumOptions: {
      gl: null
    },
    muted: true,
    enforceAudioTrack: false,
    binariesDirectory: getBinariesDirectory() ?? undefined
  } as Parameters<typeof renderer.renderMedia>[0];

  await renderer.renderMedia(renderOptions);

  return {
    outputLocation,
    durationInFrames: composition.durationInFrames
  };
}

// import type { AssetRecord, ProjectRecord, ReelRenderPayload } from "@shorts/shared";
// import fssync from "node:fs";
// import fs from "node:fs/promises";
// import os from "node:os";
// import path from "node:path";

// const palette = ["#38bdf8", "#34d399", "#f59e0b", "#fb7185", "#a78bfa"];
// const layouts: NonNullable<ReelRenderPayload["scenes"][number]["layout"]>[] = ["cover", "split-left", "split-right", "focus-card"];
// const transitions: NonNullable<ReelRenderPayload["scenes"][number]["transition"]>[] = ["fade", "slide-up", "zoom-in"];
// const captionVariants: NonNullable<ReelRenderPayload["scenes"][number]["captionVariant"]>[] = ["stack", "quote", "banner"];
// const motionStyles: NonNullable<ReelRenderPayload["scenes"][number]["motion"]>[] = ["drift", "push", "parallax"];
// const eyebrowPool = ["Hook", "Shift", "Proof", "Angle", "Signal", "Context"];

// function resolveWorkspaceRoot() {
//   let current = process.cwd();

//   while (current !== path.dirname(current)) {
//     if (fssync.existsSync(path.join(current, "apps")) && fssync.existsSync(path.join(current, "packages"))) {
//       return current;
//     }
//     current = path.dirname(current);
//   }

//   return process.cwd();
// }

// const workspaceRoot = resolveWorkspaceRoot();

// function sample<T>(list: T[]): T {
//   return list[Math.floor(Math.random() * list.length)];
// }

// function shuffle<T>(list: T[]) {
//   return [...list].sort(() => Math.random() - 0.5);
// }

// function clamp(value: number, min: number, max: number) {
//   return Math.min(max, Math.max(min, value));
// }

// function pickDuration(outputMode: "reel" | "video", text: string, index: number) {
//   const words = text.trim().split(/\s+/).filter(Boolean).length;
//   const base = outputMode === "video" ? 118 : 82;
//   const byWords = words * (outputMode === "video" ? 4 : 3);
//   const alternatingBias = index % 2 === 0 ? 10 : -4;
//   const randomSwing = Math.floor(Math.random() * (outputMode === "video" ? 32 : 26));
//   const duration = base + byWords + alternatingBias + randomSwing;

//   return outputMode === "video" ? clamp(duration, 126, 188) : clamp(duration, 84, 144);
// }

// function pickLayout(index: number) {
//   const rotated = [...layouts.slice(index % layouts.length), ...layouts.slice(0, index % layouts.length)];
//   return sample(rotated);
// }

// function buildEyebrow(outputMode: "reel" | "video", index: number) {
//   const prefix = outputMode === "video" ? "Sequence" : "Scene";
//   return `${prefix} ${index + 1} · ${sample(eyebrowPool)}`;
// }

// function getBrowserExecutable() {
//   const configured = process.env.CHROME_EXECUTABLE;
//   if (configured) {
//     return configured;
//   }

//   if (process.platform === "linux") {
//     const linuxCandidates = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"];
//     for (const candidate of linuxCandidates) {
//       if (fssync.existsSync(candidate)) {
//         return candidate;
//       }
//     }
//   }

//   const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
//   return macChrome;
// }

// function getBinariesDirectory() {
//   const customDir = path.join(workspaceRoot, ".remotion-bin");
//   if (process.platform === "darwin" && fssync.existsSync(customDir)) {
//     return customDir;
//   }

//   return null;
// }

// function getRemotionPort() {
//   const parsed = Number(process.env.REMOTION_PORT ?? NaN);
//   if (Number.isFinite(parsed)) {
//     return parsed;
//   }

//   return 3100 + Math.floor(Math.random() * 800);
// }

// function supportsVideoAssets() {
//   if (process.platform !== "darwin") {
//     return true;
//   }

//   const darwinMajor = Number(os.release().split(".")[0] ?? "0");
//   return darwinMajor >= 24;
// }

// function assertRenderingSupported() {
//   if (process.platform !== "darwin") {
//     return;
//   }

//   const darwinMajor = Number(os.release().split(".")[0] ?? "0");
//   if (darwinMajor >= 24) {
//     return;
//   }

//   console.warn(
//     "Local rendering is not officially supported on this macOS version. Proceeding anyway..."
//   );
// }

// export function buildReelPayload(args: {
//   project: ProjectRecord;
//   assets: AssetRecord[];
//   scriptTitle: string;
//   scenes: string[];
//   cta: string;
//   assetUrls: Record<string, string>;
//   outputMode: "reel" | "video";
// }): ReelRenderPayload {
//   const visualPool = args.assets.filter((asset) => {
//     if (asset.mime_type?.startsWith("image/")) {
//       return true;
//     }

//     if (asset.mime_type?.startsWith("video/")) {
//       return supportsVideoAssets();
//     }

//     return false;
//   });

//   const visualAssets = shuffle(
//     visualPool.length ? visualPool : args.assets.filter((asset) => asset.mime_type?.startsWith("image/"))
//   ).slice(0, Math.max(1, args.scenes.length));

//   return {
//     title: args.scriptTitle,
//     projectName: args.project.name,
//     subtitleStyle: {
//       primaryColor: "#f8fafc",
//       accentColor: "#38bdf8"
//     },
//     cta: args.cta,
//     outputMode: args.outputMode,
//     scenes: args.scenes.map((scene, index) => ({
//       index,
//       text: scene,
//       durationInFrames: pickDuration(args.outputMode, scene, index),
//       assetUrl: visualAssets[index] ? args.assetUrls[visualAssets[index].id] : undefined,
//       assetType: visualAssets[index]?.mime_type?.startsWith("video/") ? "video" : "image",
//       layout: pickLayout(index),
//       accentColor: sample(palette),
//       eyebrow: buildEyebrow(args.outputMode, index),
//       captionVariant: sample(captionVariants),
//       motion: sample(motionStyles),
//       transition: sample(transitions)
//     }))
//   };
// }

// export async function renderReel(payload: ReelRenderPayload) {
//   if (process.platform === "darwin") {
//     const darwinMajor = Number(os.release().split(".")[0] ?? "0");
//     if (darwinMajor < 24) {
//       console.warn("Mocking render since Remotion requires macOS 15+...");
//       const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "shorts-render-"));
//       const outputLocation = path.join(outDir, "reel.mp4");
      
//       // Simulate rendering delay
//       await new Promise(resolve => setTimeout(resolve, 2500));
      
//       const demoPath = path.join(workspaceRoot, "tmp-assets/demo.mp4");
//       if (fssync.existsSync(demoPath)) {
//         await fs.copyFile(demoPath, outputLocation);
//       } else {
//         await fs.writeFile(outputLocation, Buffer.from(""));
//       }
      
//       return {
//         outputLocation,
//         durationInFrames: 300
//       };
//     }
//   }

//   const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "shorts-render-"));
//   const outputLocation = path.join(outDir, "reel.mp4");
//   const remotionPort = getRemotionPort();

//   const { bundle } = await import("@remotion/bundler");
//   const renderer = await import("@remotion/renderer");

//   const serveUrl = await bundle({
//     entryPoint: path.join(workspaceRoot, "packages/video-engine/src/remotion/entry.tsx"),
//     webpackOverride: (config) => config
//   });

//   const compositionOptions = {
//     inputProps: payload,
//     browserExecutable: getBrowserExecutable(),
//     chromeMode: "chrome-for-testing",
//     forceIPv4: true,
//     port: remotionPort,
//     logLevel: "error",
//     chromiumOptions: {
//       gl: null
//     },
//     binariesDirectory: getBinariesDirectory() ?? undefined
//   } as Parameters<typeof renderer.getCompositions>[1];

//   const compositions = await renderer.getCompositions(serveUrl, compositionOptions);

//   const composition = compositions.find((item) => item.id === "ShortsTemplate");

//   if (!composition) {
//     throw new Error("ShortsTemplate composition was not found.");
//   }

//   const renderOptions = {
//     codec: "h264",
//     composition,
//     serveUrl,
//     outputLocation,
//     inputProps: payload,
//     browserExecutable: getBrowserExecutable(),
//     chromeMode: "chrome-for-testing",
//     forceIPv4: true,
//     port: remotionPort,
//     logLevel: "error",
//     concurrency: 1,
//     chromiumOptions: {
//       gl: null
//     },
//     muted: true,
//     enforceAudioTrack: false,
//     binariesDirectory: getBinariesDirectory() ?? undefined
//   } as Parameters<typeof renderer.renderMedia>[0];

//   await renderer.renderMedia(renderOptions);

//   return {
//     outputLocation,
//     durationInFrames: composition.durationInFrames
//   };
// }
