import app from "./app.js";
import env from "./config/env.js";
import { connectDB } from "./database/connectDB.js";
import startInvitationExpirationJob from "./jobs/expireWorkspaceInvitations.job.js";
import startMediaCleanupJob from "./jobs/media-cleanup.job.js";

const PORT = env.PORT;

const startServer = async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    startInvitationExpirationJob();
    startMediaCleanupJob();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server startup failed.", err?.name, err?.code ?? "");
    process.exit(1);
  }
};

startServer();
