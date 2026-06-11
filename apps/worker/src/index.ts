import { processQueuedJobs } from "@shorts/render-queue";

const intervalMs = 5000;

async function tick() {
  try {
    const processed = await processQueuedJobs(2);
    if (processed.length) {
      console.log(`[worker] processed jobs: ${processed.join(", ")}`);
    } else {
      console.log("[worker] idle");
    }
  } catch (error) {
    console.error("[worker] failure", error);
  }
}

console.log("[worker] started");
void tick();
setInterval(() => {
  void tick();
}, intervalMs);
