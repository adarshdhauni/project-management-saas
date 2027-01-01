import mongoose from "mongoose";

import workspaceRepository from "../repositories/workspace.repository.js";
import ApiError from "./api-error.utils.js";

// A write to the workspace makes creation conflict with concurrent deletion.
export const withWorkspaceMutation = async (workspaceId, operation) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const workspace = await workspaceRepository.lockForMutation(workspaceId, { session });
      if (!workspace) throw new ApiError(404, "Workspace not found.");
      return operation(workspace, session);
    });
  } finally {
    await session.endSession();
  }
};
