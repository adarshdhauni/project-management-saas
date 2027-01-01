import mongoose from "mongoose";

import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "./api-error.utils.js";

// Child writes share the project write boundary used by project deletion.
export const withTaskMutation = async (userId, taskId, operation) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const task = await taskRepository.findById(taskId, { session });
      if (!task) throw new ApiError(404, "Task not found.");
      const project = await projectRepository.lockForMutation(task.project, { session });
      if (!project) throw new ApiError(404, "Project not found.");
      if (project.archivedAt) throw new ApiError(403, "Cannot modify tasks in an archived project.");
      const membership = await workspaceMemberRepository.findByWorkspaceAndUser(project.workspace, userId, { session });
      if (!membership) throw new ApiError(403, "You do not have access to this workspace.");
      return operation({ task, project, membership, session });
    });
  } finally {
    await session.endSession();
  }
};
