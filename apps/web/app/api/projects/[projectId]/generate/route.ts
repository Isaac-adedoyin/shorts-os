import { enqueueRenderJob } from "@shorts/render-queue/enqueue";
import { getReel, getRenderJob } from "@shorts/local-store";
import { generateReelRequestSchema } from "@shorts/shared";
import { execFile } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { promisify } from "node:util";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const execFileAsync = promisify(execFile);

function getWorkspaceRoot() {
  let current = process.cwd();

  while (current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, "apps")) && fs.existsSync(path.join(current, "packages"))) {
      return current;
    }
    current = path.dirname(current);
  }

  return process.cwd();
}

function extractProcessError(error: unknown) {
  if (!(error instanceof Error)) {
    return "Render worker failed.";
  }

  const execError = error as Error & {
    stdout?: string;
    stderr?: string;
  };
  const details = [execError.stderr, execError.stdout]
    .filter((value): value is string => Boolean(value))
    .join("\n")
    .trim();

  if (!details) {
    return execError.message;
  }

  const lines = details
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.at(-1) ?? execError.message;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const queueMode = process.env.QUEUE_MODE ?? "inline";
  const json = await request.json();
  const parsed = generateReelRequestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { reel, job } = await enqueueRenderJob({
    projectId,
    requestedBy: process.env.LOCAL_USER_ID,
    angle: parsed.data.angle ?? "",
    templateKey: parsed.data.templateKey,
    outputMode: parsed.data.outputMode
  });

  if (queueMode === "inline") {
    const workspaceRoot = getWorkspaceRoot();
    try {
      await execFileAsync("script", ["-q", "/dev/null", process.execPath, "--import", "tsx", path.join(workspaceRoot, "apps/worker/src/process-job.ts"), job.id], {
        cwd: workspaceRoot,
        env: process.env
      });
    } catch (error) {
      const [latestReel, latestJob] = await Promise.all([getReel(reel.id), getRenderJob(job.id)]);
      const message = latestJob?.error_message ?? extractProcessError(error);

      return NextResponse.json(
        {
          error: message,
          reel: latestReel ?? reel,
          job: latestJob ?? job
        },
        { status: 500 }
      );
    }

    const [latestReel, latestJob] = await Promise.all([getReel(reel.id), getRenderJob(job.id)]);
    return NextResponse.json({
      reel: latestReel ?? reel,
      job: latestJob ?? job
    });
  }

  return NextResponse.json({ reel, job });
}
