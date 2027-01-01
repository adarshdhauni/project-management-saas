import mongoose from "mongoose";

import commentRepository from "../repositories/comment.repository.js";
import notificationRepository from "../repositories/notification.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import userRepository from "../repositories/user.repository.js";
import workspaceRepository from "../repositories/workspace.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "../utils/api-error.utils.js";
import { withTaskMutation } from "../utils/with-task-mutation.utils.js";
import activityService from "./activity.service.js";
import notificationService from "./notification.services.js";

const createTask = async (userId, projectId, taskData) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const project = await projectRepository.findById(projectId, { session });
      if (!project) throw new ApiError(404, "Project not found.");
      if (project.archivedAt) throw new ApiError(403, "Cannot create tasks in an archived project.");
      if (!(await projectRepository.lockTaskOrder(projectId, { session }))) {
        throw new ApiError(403, "Project is missing or archived.");
      }
      const membership = await workspaceMemberRepository.findByWorkspaceAndUser(project.workspace, userId, { session });
      if (!membership) throw new ApiError(403, "You do not have access to this workspace.");
      if (taskData.assignee && !(await workspaceMemberRepository.findByWorkspaceAndUser(
        project.workspace, taskData.assignee, { session },
      ))) {
        throw new ApiError(400, "Assignee must be a member of the workspace.");
      }
      const lastTask = await taskRepository.findLastByProject(projectId, null, { session });
      const task = await taskRepository.create({
        ...taskData, project: projectId, createdBy: userId,
        position: lastTask ? lastTask.position + 1000 : 1000,
      }, { session });
      await activityService.createActivity({
        workspaceId: project.workspace, userId, action: "task.created",
        entityType: "Task", entityId: task._id,
        metadata: { title: task.title, projectId: project._id, taskId: task._id },
      }, { session });
      if (taskData.assignee && String(taskData.assignee) !== String(userId)) {
        await notificationService.createNotification({
          recipient: taskData.assignee, actor: userId, workspace: project.workspace,
          type: "task.assigned", entityType: "Task", entityId: task._id,
          metadata: { taskTitle: task.title, projectId: project._id },
        }, { session });
      }
      return task;
    });
  } finally {
    await session.endSession();
  }
};

const getTasks = async (userId, projectId, filters = {}) => {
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

  const result = await taskRepository.findAllByProject(projectId, filters);

  return result;
};

const getTaskById = async (userId, taskId) => {
  const task = await taskRepository.findById(taskId);

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  const project = await projectRepository.findById(task.project);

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

  return task;
};

const updateTask = (userId, taskId, taskData) =>
  withTaskMutation(userId, taskId, async ({ task, project, session }) => {
    const workspace = await workspaceRepository.findById(project.workspace, { session });
    if (!workspace) throw new ApiError(404, "Workspace not found.");
    if (taskData.assignee && !(await workspaceMemberRepository.findByWorkspaceAndUser(project.workspace, taskData.assignee, { session }))) {
      throw new ApiError(400, "Assignee must be a member of the workspace.");
    }
    const changes = {};
    for (const [key, value] of Object.entries(taskData)) {
      if (value !== undefined && task[key]?.toString() !== value?.toString()) changes[key] = { from: task[key], to: value };
    }
    if (!Object.keys(changes).length) throw new ApiError(400, "No changes provided.");
    const updated = await taskRepository.updateById(taskId, taskData, { session });
    if (!updated) throw new ApiError(404, "Task not found.");
    if (changes.status) {
      await activityService.createActivity({
        workspaceId: project.workspace, userId, action: "task.status_changed", entityType: "Task", entityId: taskId,
        metadata: { projectId: project._id, taskId, from: changes.status.from, to: changes.status.to },
      }, { session });
    }
    if (changes.assignee) {
      const previous = changes.assignee.from ? await userRepository.findUserById(changes.assignee.from, { session }) : null;
      const next = changes.assignee.to ? await userRepository.findUserById(changes.assignee.to, { session }) : null;
      await activityService.createActivity({
        workspaceId: project.workspace, userId, action: "task.assigned", entityType: "Task", entityId: taskId,
        metadata: { projectId: project._id, taskId, from: previous?.name ?? null, to: next?.name ?? null },
      }, { session });
      if (taskData.assignee && String(taskData.assignee) !== String(userId)) {
        await notificationService.createNotification({
          recipient: taskData.assignee, actor: userId, workspace: project.workspace, type: "task.assigned",
          entityType: "Task", entityId: taskId, metadata: { workspaceName: workspace.name, taskTitle: task.title, projectId: project._id },
        }, { session });
      }
    }
    const other = { ...changes };
    delete other.status;
    delete other.assignee;
    if (Object.keys(other).length) {
      await activityService.createActivity({
        workspaceId: project.workspace, userId, action: "task.updated", entityType: "Task", entityId: taskId,
        metadata: { projectId: project._id, taskId, changes: other },
      }, { session });
    }
    return updated;
  });

const deleteTask = (userId, taskId) =>
  withTaskMutation(userId, taskId, async ({ task, project, session }) => {
    await taskRepository.deleteById(taskId, { session });
    await commentRepository.deleteByTaskIds([taskId], { session });
    await notificationRepository.deleteByTask(project.workspace, taskId, { session });
    await activityService.createActivity({
      workspaceId: project.workspace, userId, action: "task.deleted", entityType: "Task", entityId: taskId,
      metadata: { title: task.title, projectId: project._id, taskId },
    }, { session });
  });

const moveTask = async (userId, taskId, beforeTaskId = null) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const task = await taskRepository.findById(taskId, { session });
      if (!task) throw new ApiError(404, "Task not found.");
      const project = await projectRepository.lockTaskOrder(task.project, { session });
      if (!project) throw new ApiError(403, "Project is missing or archived.");
      const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
        project.workspace, userId, { session },
      );
      if (!membership) throw new ApiError(403, "You do not have access to this workspace.");
      if (beforeTaskId && String(beforeTaskId) === String(taskId)) {
        throw new ApiError(400, "A task cannot be moved before itself.");
      }

      const ordered = await taskRepository.orderedPositions(task.project, { session });
      const others = ordered.filter((item) => String(item._id) !== String(taskId));
      const index = beforeTaskId
        ? others.findIndex((item) => String(item._id) === String(beforeTaskId))
        : others.length;
      if (index < 0) throw new ApiError(400, "Target task does not belong to this project.");

      const oldIndex = ordered.findIndex((item) => String(item._id) === String(taskId));
      if (oldIndex === index) throw new ApiError(400, "Task is already in this position.");

      const calculatePosition = () => {
        const previous = others[index - 1]?.position;
        const next = others[index]?.position;
        if (next === undefined) return previous === undefined ? 1000 : previous + 1000;
        return previous === undefined ? next / 2 : (previous + next) / 2;
      };
      let position = calculatePosition();
      const previous = others[index - 1]?.position ?? 0;
      const next = others[index]?.position ?? Infinity;
      if (!Number.isFinite(position) || position - previous < 0.000001 || next - position < 0.000001 ||
          ordered.some((item, i) => i > 0 && item.position <= ordered[i - 1].position)) {
        await taskRepository.normalizePositions(ordered, { session });
        ordered.forEach((item, i) => { item.position = (i + 1) * 1000; });
        position = calculatePosition();
      }

      const updated = await taskRepository.updateById(taskId, { position }, { session });
      await activityService.createActivity({
        workspaceId: project.workspace, userId, action: "task.reordered",
        entityType: "Task", entityId: task._id,
        metadata: { projectId: project._id, taskId: task._id, title: task.title,
          fromPosition: task.position, toPosition: position, beforeTaskId },
      }, { session });
      return updated;
    });
  } finally {
    await session.endSession();
  }
};

const getWorkspaceTasks = async (userId, workspaceId, filters = {}) => {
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

  if (filters.projectId) {
    const project = await projectRepository.findById(filters.projectId);

    if (!project || project.workspace.toString() !== workspaceId.toString()) {
      throw new ApiError(404, "Project not found in this workspace.");
    }
  }

  const result = await taskRepository.findAllByWorkspace(workspaceId, filters);

  return result;
};

const taskService = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  moveTask,
  getWorkspaceTasks,
};

export default taskService;
