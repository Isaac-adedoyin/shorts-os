import { processRenderJobById } from "@shorts/render-queue";

const jobId = process.argv[2];

if (!jobId) {
  console.error("Missing job id");
  process.exit(1);
}

processRenderJobById(jobId)
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
