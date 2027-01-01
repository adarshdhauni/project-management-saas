import cron from "node-cron";

import mediaCleanup from "../services/media-cleanup.service.js";

export default function startMediaCleanupJob() {
  return cron.schedule("* * * * *", async () => {
    try {
      for (let i = 0; i < 25 && await mediaCleanup.processOne(); i++) {
        // Limit each run so other work can proceed.
      }
    } catch {
      console.error("Media cleanup job failed.");
    }
  });
}
