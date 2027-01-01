import mongoose from "mongoose";

import commentRepository from "../repositories/comment.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import workspaceRepository from "../repositories/workspace.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "../utils/api-error.utils.js";
import activityService from "./activity.service.js";

const createProject = async (userId, workspaceId, projectData) => {
  const { name, description, color, icon } = projectData;

  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  const existingProject = await projectRepository.findByWorkspaceAndName(
    workspaceId,
    name,
  );

  if (existingProject) {
    throw new ApiError(
      409,
      "A project with this name already exists in the workspace.",
    );
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const project = await projectRepository.create(
      {
        workspace: workspaceId,
        name,
        description,
        color,
        icon,
        createdBy: userId,
      },
      { session },
    );
    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "project.created",
        entityType: "Project",
        entityId: project._id,
        metadata: {
          name: project.name,
          projectId: project._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return project;
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      throw new ApiError(
        409,
        "A project with this name already exists in the workspace.",
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const getWorkspaceProjects = async (userId, workspaceId, filters = {}) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  const projects = await projectRepository.findAllByWorkspace(
    workspaceId,
    filters,
  );

  return projects;
};

const getProjectById = async (userId, projectId) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    project.workspace,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  return project;
};

const updateProject = async (userId, projectId, projectData) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  if (project.archivedAt) {
    throw new ApiError(403, "Cannot update an archived project.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    project.workspace,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (membership.role !== "owner" && membership.role !== "admin") {
    throw new ApiError(
      403,
      "You do not have permission to update this project.",
    );
  }

  if (projectData.name && projectData.name !== project.name) {
    const existingProject = await projectRepository.findByWorkspaceAndName(
      project.workspace,
      projectData.name,
    );

    if (existingProject) {
      throw new ApiError(
        409,
        "A project with this name already exists in the workspace.",
      );
    }
  }

  const changes = {};

  for (const [key, value] of Object.entries(projectData)) {
    if (value === undefined) {
      continue;
    }

    if ((project[key] ?? null) !== (value ?? null)) {
      changes[key] = {
        from: project[key],
        to: value,
      };
    }
  }

  if (Object.keys(changes).length === 0) {
    throw new ApiError(400, "No changes provided.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const updatedProject = await projectRepository.updateActiveProjectById(
      projectId,
      projectData,
      { session },
    );

    if (!updatedProject) {
      throw new ApiError(
        409,
        "Project was archived or no longer exists. Please try again.",
      );
    }

    await activityService.createActivity(
      {
        workspaceId: project.workspace,
        userId,
        action: "project.updated",
        entityType: "Project",
        entityId: project._id,
        metadata: {
          projectId: project._id,
          changes,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return updatedProject;
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      throw new ApiError(
        409,
        "A project with this name already exists in the workspace.",
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const deleteProject = async (userId, projectId) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    project.workspace,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (membership.role !== "owner" && membership.role !== "admin") {
    throw new ApiError(
      403,
      "You do not have permission to delete this project.",
    );
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const tasks = await taskRepository.findIdsByProject(projectId, {
      session,
    });

    const taskIds = tasks.map((task) => task._id);

    await commentRepository.deleteByTaskIds(taskIds, { session });

    await taskRepository.deleteByProject(projectId, { session });

    const deletedProject = await projectRepository.deleteById(projectId, {
      session,
    });

    if (!deletedProject) {
      throw new ApiError(404, "Project not found.");
    }

    await activityService.createActivity(
      {
        workspaceId: project.workspace,
        userId,
        action: "project.deleted",
        entityType: "Project",
        entityId: project._id,
        metadata: {
          name: project.name,
          projectId: project._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const archiveProject = async (userId, projectId) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    project.workspace,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (!["owner", "admin"].includes(membership.role)) {
    throw new ApiError(
      403,
      "You do not have permission to archive this project.",
    );
  }

  if (project.archivedAt) {
    throw new ApiError(400, "Project is already archived.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const archivedProject = await projectRepository.archiveById(projectId, {
      session,
    });

    if (!archivedProject) {
      throw new ApiError(409, "Project state has changed. Please try again.");
    }

    await activityService.createActivity(
      {
        workspaceId: project.workspace,
        userId,
        action: "project.archived",
        entityType: "Project",
        entityId: project._id,
        metadata: {
          name: project.name,
          projectId: project._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return archivedProject;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const restoreProject = async (userId, projectId) => {
  const project = await projectRepository.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    project.workspace,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (!["owner", "admin"].includes(membership.role)) {
    throw new ApiError(
      403,
      "You do not have permission to restore this project.",
    );
  }

  if (!project.archivedAt) {
    throw new ApiError(400, "Project is not archived.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const restoredProject = await projectRepository.restoreById(projectId, {
      session,
    });

    if (!restoredProject) {
      throw new ApiError(409, "Project state has changed. Please try again.");
    }

    await activityService.createActivity(
      {
        workspaceId: project.workspace,
        userId,
        action: "project.restored",
        entityType: "Project",
        entityId: project._id,
        metadata: {
          name: project.name,
          projectId: project._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return restoredProject;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const projectService = {
  createProject,
  getWorkspaceProjects,
  getProjectById,
  updateProject,
  deleteProject,
  archiveProject,
  restoreProject,
};

export default projectService;
