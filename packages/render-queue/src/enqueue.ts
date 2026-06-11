import { createReel, createRenderJob } from "@shorts/local-store";

type EnqueueInput = {
  projectId: string;
  requestedBy?: string;
  angle: string;
  templateKey: string;
  outputMode: "reel" | "video";
};

export async function enqueueRenderJob(input: EnqueueInput) {
  const reel = await createReel({
    projectId: input.projectId,
    title: `${input.angle || input.outputMode} reel`,
    status: "queued"
  });
  const job = await createRenderJob({
    projectId: input.projectId,
    reelId: reel.id,
    provider: "local-render-worker",
    status: "queued",
    inputPayload: {
      angle: input.angle,
      templateKey: input.templateKey,
      requestedBy: input.requestedBy,
      outputMode: input.outputMode
    }
  });

  return { reel, job };
}
