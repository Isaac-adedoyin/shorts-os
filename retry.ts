import { listRenderJobs, updateRenderJob, updateReel } from "./packages/local-store/src/index.ts";

async function retryFailedJobs() {
  const allProjects = await import("./packages/local-store/src/index.ts").then(m => m.listProjects());
  
  for (const proj of allProjects) {
    const jobs = await listRenderJobs(proj.id);
    for (const job of jobs) {
      if (job.status === "failed") {
        console.log(`Retrying job ${job.id}`);
        await updateRenderJob(job.id, {
          status: "queued",
          error_message: null
        });
        await updateReel(job.reel_id, {
          status: "queued"
        });
      }
    }
  }
}

retryFailedJobs().catch(console.error);
