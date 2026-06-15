import type { AssetCategoryRecord, AssetRecord, ProjectRecord } from "@shorts/shared";
import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs/promises";
import fssync from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type LocalProject = ProjectRecord & {
  owner_id: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type LocalAssetCategory = AssetCategoryRecord & {
  created_at: string;
};

export type LocalAsset = AssetRecord & {
  public_url: string | null;
  file_size_bytes: number | null;
  kind: "image" | "video" | "audio" | "other";
  source_type: string;
  processing_status: string;
  ai_tags: string[];
  metadata: Record<string, unknown>;
  uploaded_by: string | null;
};

export type LocalHook = {
  id: string;
  project_id: string;
  content: string;
  score: number;
  source: string;
  status: string;
  created_at: string;
};

export type LocalGeneratedScript = {
  id: string;
  project_id: string;
  hook_id: string | null;
  title: string;
  script_text: string;
  cta_text: string | null;
  status: string;
  created_at: string;
};

export type LocalReel = {
  id: string;
  project_id: string;
  script_id: string | null;
  title: string | null;
  status: string;
  output_url: string | null;
  output_duration_ms: number | null;
  render_metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type LocalRenderJob = {
  id: string;
  project_id: string;
  reel_id: string;
  provider: string | null;
  status: string;
  input_payload: Record<string, unknown> | null;
  output_payload: Record<string, unknown> | null;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type LocalMemory = {
  id: string;
  project_id: string;
  memory_type: string;
  key: string;
  value: Record<string, unknown>;
  confidence: number | null;
  updated_at: string;
};

type LocalDatabase = {
  projects: LocalProject[];
  assetCategories: LocalAssetCategory[];
  assets: LocalAsset[];
  hooks: LocalHook[];
  generatedScripts: LocalGeneratedScript[];
  reels: LocalReel[];
  renderJobs: LocalRenderJob[];
  aiMemory: LocalMemory[];
};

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
const generatedDir = process.env.DATA_DIR
  ? path.isAbsolute(process.env.DATA_DIR)
    ? process.env.DATA_DIR
    : path.resolve(workspaceRoot, process.env.DATA_DIR)
  : path.join(workspaceRoot, ".generated");
const dbPath = path.join(generatedDir, "workspace.json");
const assetsDir = path.join(generatedDir, "assets");
const rendersDir = path.join(generatedDir, "renders");

const defaultCategories = [
  { name: "Screenshots", slug: "screenshots", sort_order: 1, system_key: "screenshots" },
  { name: "Videos", slug: "videos", sort_order: 2, system_key: "videos" },
  { name: "Branding", slug: "branding", sort_order: 3, system_key: "branding" },
  { name: "Creator Assets", slug: "creator-assets", sort_order: 4, system_key: "creator_assets" },
  { name: "Marketing Assets", slug: "marketing-assets", sort_order: 5, system_key: "marketing_assets" }
] as const;

function createEmptyDatabase(): LocalDatabase {
  return {
    projects: [],
    assetCategories: [],
    assets: [],
    hooks: [],
    generatedScripts: [],
    reels: [],
    renderJobs: [],
    aiMemory: []
  };
}

async function ensureWorkspace() {
  await fs.mkdir(generatedDir, { recursive: true });
  await fs.mkdir(assetsDir, { recursive: true });
  await fs.mkdir(rendersDir, { recursive: true });

  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(createEmptyDatabase(), null, 2), "utf8");
  }
}

let cachedDb: LocalDatabase | null = null;
let lastReadTime = 0;

async function readDatabase() {
  await ensureWorkspace();
  
  const stat = await fs.stat(dbPath).catch(() => null);
  const mtimeMs = stat?.mtimeMs ?? 0;

  if (cachedDb && mtimeMs <= lastReadTime) {
    return cachedDb;
  }

  const raw = await fs.readFile(dbPath, "utf8");
  cachedDb = JSON.parse(raw) as LocalDatabase;
  lastReadTime = mtimeMs || Date.now();
  return cachedDb;
}

async function writeDatabase(db: LocalDatabase) {
  await ensureWorkspace();
  const tempPath = `${dbPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tempPath, dbPath);
  
  cachedDb = db;
  const stat = await fs.stat(dbPath).catch(() => null);
  lastReadTime = stat?.mtimeMs ?? Date.now();
}

function sortByNewest<T extends { created_at: string }>(items: T[]) {
  return [...items].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function getBaseUrl() {
  return (process.env.APP_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
}

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

function getCloudinaryFolder(projectId: string) {
  return `${process.env.CLOUDINARY_ASSET_FOLDER ?? "shorts-os"}/${projectId}`;
}

async function uploadAssetToCloudinary(input: {
  assetId: string;
  projectId: string;
  fileName: string;
  fileBuffer: Uint8Array;
  mimeType: string;
  kind: "image" | "video" | "audio" | "other";
}) {
  configureCloudinary();

  const resourceType =
    input.kind === "video" ? "video" : input.kind === "audio" ? "video" : "auto";
  const publicId = `${getCloudinaryFolder(input.projectId)}/${input.assetId}`;

  return new Promise<{
    publicUrl: string;
    storagePath: string;
    width: number | null;
    height: number | null;
    bytes: number | null;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: getCloudinaryFolder(input.projectId),
        public_id: input.assetId,
        resource_type: resourceType,
        use_filename: false,
        unique_filename: false,
        overwrite: true,
        filename_override: input.fileName,
        context: {
          original_filename: input.fileName,
          mime_type: input.mimeType
        }
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed."));
          return;
        }

        resolve({
          publicUrl: result.secure_url,
          storagePath: `cloudinary:${publicId}`,
          width: typeof result.width === "number" ? result.width : null,
          height: typeof result.height === "number" ? result.height : null,
          bytes: typeof result.bytes === "number" ? result.bytes : null
        });
      }
    );

    stream.end(Buffer.from(input.fileBuffer));
  });
}

export function getRenderFilePath(reelId: string) {
  return path.join(rendersDir, `${reelId}.mp4`);
}

export function getAssetFilePath(assetId: string, fileName?: string) {
  const ext = fileName ? path.extname(fileName) : "";
  return path.join(assetsDir, `${assetId}${ext}`);
}

export function getAssetPublicUrl(assetId: string) {
  return `${getBaseUrl()}/api/assets/${assetId}`;
}

export async function listProjects() {
  const db = await readDatabase();
  return sortByNewest(db.projects);
}

export async function getProject(projectId: string) {
  const db = await readDatabase();
  return db.projects.find((project) => project.id === projectId) ?? null;
}

export async function createProject(input: {
  ownerId: string;
  name: string;
  description: string;
  niche: string;
  targetAudience: string;
  brandTone: string;
  ctaPreferences: string[];
}) {
  const db = await readDatabase();
  const timestamp = new Date().toISOString();
  const project: LocalProject = {
    id: randomUUID(),
    owner_id: input.ownerId,
    name: input.name,
    description: input.description || null,
    niche: input.niche || null,
    target_audience: input.targetAudience || null,
    brand_tone: input.brandTone || null,
    cta_preferences: input.ctaPreferences,
    slug: slugify(input.name),
    created_at: timestamp,
    updated_at: timestamp
  };

  db.projects.unshift(project);
  db.assetCategories.push(
    ...defaultCategories.map((category) => ({
      id: randomUUID(),
      project_id: project.id,
      name: category.name,
      slug: category.slug,
      system_key: category.system_key,
      sort_order: category.sort_order,
      created_at: timestamp
    }))
  );

  await writeDatabase(db);
  return project;
}

export async function updateProject(
  projectId: string,
  input: Partial<{
    name: string;
    description: string;
    niche: string;
    targetAudience: string;
    brandTone: string;
    ctaPreferences: string[];
  }>
) {
  const db = await readDatabase();
  const project = db.projects.find((item) => item.id === projectId);
  if (!project) {
    return null;
  }

  if (input.name !== undefined) {
    project.name = input.name;
    project.slug = slugify(input.name);
  }
  if (input.description !== undefined) {
    project.description = input.description || null;
  }
  if (input.niche !== undefined) {
    project.niche = input.niche || null;
  }
  if (input.targetAudience !== undefined) {
    project.target_audience = input.targetAudience || null;
  }
  if (input.brandTone !== undefined) {
    project.brand_tone = input.brandTone || null;
  }
  if (input.ctaPreferences !== undefined) {
    project.cta_preferences = input.ctaPreferences;
  }
  project.updated_at = new Date().toISOString();

  await writeDatabase(db);
  return project;
}

export async function listAssetCategories(projectId: string) {
  const db = await readDatabase();
  return [...db.assetCategories]
    .filter((category) => category.project_id === projectId)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function listAssets(projectId?: string) {
  const db = await readDatabase();
  return sortByNewest(projectId ? db.assets.filter((asset) => asset.project_id === projectId) : db.assets);
}

export async function getAsset(assetId: string) {
  const db = await readDatabase();
  return db.assets.find((asset) => asset.id === assetId) ?? null;
}

export async function createAsset(input: {
  projectId: string;
  categoryId: string | null;
  uploadedBy: string | null;
  name: string;
  mimeType: string;
  fileSizeBytes: number;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  kind: "image" | "video" | "audio" | "other";
  fileName: string;
  fileBuffer: Uint8Array;
}) {
  const db = await readDatabase();
  const timestamp = new Date().toISOString();
  const assetId = randomUUID();
  let storagePath = getAssetFilePath(assetId, input.fileName);
  let publicUrl = getAssetPublicUrl(assetId);
  let width = input.width;
  let height = input.height;
  let fileSizeBytes = input.fileSizeBytes;

  if (hasCloudinaryConfig()) {
    const uploaded = await uploadAssetToCloudinary({
      assetId,
      projectId: input.projectId,
      fileName: input.fileName,
      fileBuffer: input.fileBuffer,
      mimeType: input.mimeType,
      kind: input.kind
    });

    storagePath = uploaded.storagePath;
    publicUrl = uploaded.publicUrl;
    width = uploaded.width ?? width;
    height = uploaded.height ?? height;
    fileSizeBytes = uploaded.bytes ?? fileSizeBytes;
  } else {
    await fs.writeFile(storagePath, Buffer.from(input.fileBuffer));
  }

  const asset: LocalAsset = {
    id: assetId,
    project_id: input.projectId,
    category_id: input.categoryId,
    uploaded_by: input.uploadedBy,
    name: input.name,
    storage_path: storagePath,
    public_url: publicUrl,
    mime_type: input.mimeType,
    file_size_bytes: fileSizeBytes,
    width,
    height,
    duration_ms: input.durationMs,
    kind: input.kind,
    source_type: "upload",
    processing_status: "ready",
    ai_tags: [],
    metadata: {
      uploadSource: "dashboard",
      thumbnail: publicUrl
    },
    created_at: timestamp
  };

  db.assets.unshift(asset);
  await writeDatabase(db);
  return asset;
}

export async function listHooks(projectId: string) {
  const db = await readDatabase();
  return sortByNewest(db.hooks.filter((hook) => hook.project_id === projectId));
}

export async function createHooks(
  projectId: string,
  hooks: Array<{ content: string; score: number; source: string; status: string }>
) {
  const db = await readDatabase();
  const timestamp = new Date().toISOString();
  const created = hooks.map((hook) => ({
    id: randomUUID(),
    project_id: projectId,
    content: hook.content,
    score: hook.score,
    source: hook.source,
    status: hook.status,
    created_at: timestamp
  }));
  db.hooks.unshift(...created);
  await writeDatabase(db);
  return created;
}

export async function listGeneratedScripts(projectId: string) {
  const db = await readDatabase();
  return sortByNewest(db.generatedScripts.filter((script) => script.project_id === projectId));
}

export async function createGeneratedScript(input: {
  projectId: string;
  hookId: string | null;
  title: string;
  scriptText: string;
  ctaText: string | null;
  status: string;
}) {
  const db = await readDatabase();
  const script: LocalGeneratedScript = {
    id: randomUUID(),
    project_id: input.projectId,
    hook_id: input.hookId,
    title: input.title,
    script_text: input.scriptText,
    cta_text: input.ctaText,
    status: input.status,
    created_at: new Date().toISOString()
  };
  db.generatedScripts.unshift(script);
  await writeDatabase(db);
  return script;
}

export async function listReels(projectId?: string) {
  const db = await readDatabase();
  return sortByNewest(projectId ? db.reels.filter((reel) => reel.project_id === projectId) : db.reels);
}

export async function getReel(reelId: string) {
  const db = await readDatabase();
  return db.reels.find((reel) => reel.id === reelId) ?? null;
}

export async function createReel(input: { projectId: string; title: string | null; status: string }) {
  const db = await readDatabase();
  const timestamp = new Date().toISOString();
  const reel: LocalReel = {
    id: randomUUID(),
    project_id: input.projectId,
    script_id: null,
    title: input.title,
    status: input.status,
    output_url: null,
    output_duration_ms: null,
    render_metadata: null,
    created_at: timestamp,
    updated_at: timestamp
  };
  db.reels.unshift(reel);
  await writeDatabase(db);
  return reel;
}

export async function updateReel(
  reelId: string,
  patch: Partial<Omit<LocalReel, "id" | "project_id" | "created_at">>
) {
  const db = await readDatabase();
  const reel = db.reels.find((item) => item.id === reelId);
  if (!reel) {
    return null;
  }
  Object.assign(reel, patch, { updated_at: new Date().toISOString() });
  await writeDatabase(db);
  return reel;
}

export async function listRenderJobs(projectId?: string) {
  const db = await readDatabase();
  return sortByNewest(projectId ? db.renderJobs.filter((job) => job.project_id === projectId) : db.renderJobs);
}

export async function getRenderJob(jobId: string) {
  const db = await readDatabase();
  return db.renderJobs.find((job) => job.id === jobId) ?? null;
}

export async function createRenderJob(input: {
  projectId: string;
  reelId: string;
  provider: string;
  status: string;
  inputPayload: Record<string, unknown>;
}) {
  const db = await readDatabase();
  const timestamp = new Date().toISOString();
  const job: LocalRenderJob = {
    id: randomUUID(),
    project_id: input.projectId,
    reel_id: input.reelId,
    provider: input.provider,
    status: input.status,
    input_payload: input.inputPayload,
    output_payload: null,
    error_message: null,
    started_at: null,
    completed_at: null,
    created_at: timestamp,
    updated_at: timestamp
  };
  db.renderJobs.unshift(job);
  await writeDatabase(db);
  return job;
}

export async function updateRenderJob(
  jobId: string,
  patch: Partial<Omit<LocalRenderJob, "id" | "project_id" | "reel_id" | "created_at">>
) {
  const db = await readDatabase();
  const job = db.renderJobs.find((item) => item.id === jobId);
  if (!job) {
    return null;
  }
  Object.assign(job, patch, { updated_at: new Date().toISOString() });
  await writeDatabase(db);
  return job;
}

export async function upsertAiMemory(input: {
  projectId: string;
  memoryType: string;
  key: string;
  value: Record<string, unknown>;
  confidence: number | null;
}) {
  const db = await readDatabase();
  const existing = db.aiMemory.find(
    (memory) =>
      memory.project_id === input.projectId &&
      memory.memory_type === input.memoryType &&
      memory.key === input.key
  );

  if (existing) {
    existing.value = input.value;
    existing.confidence = input.confidence;
    existing.updated_at = new Date().toISOString();
  } else {
    db.aiMemory.push({
      id: randomUUID(),
      project_id: input.projectId,
      memory_type: input.memoryType,
      key: input.key,
      value: input.value,
      confidence: input.confidence,
      updated_at: new Date().toISOString()
    });
  }

  await writeDatabase(db);
}
