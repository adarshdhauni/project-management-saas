import commentRepository from "../repositories/comment.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "../utils/api-error.utils.js";
import { withTaskMutation } from "../utils/with-task-mutation.utils.js";
import activityService from "./activity.service.js";

const createComment = (userId, taskId, content) =>
  withTaskMutation(userId, taskId, async ({ task, project, session }) => {
    const comment = await commentRepository.create({ task: taskId, user: userId, content }, { session });
    await activityService.createActivity({
      workspaceId: project.workspace, userId, action: "comment.created",
      entityType: "Comment", entityId: comment._id,
      metadata: { projectId: project._id, taskId: task._id, taskTitle: task.title, preview: content.slice(0, 100) },
    }, { session });
    return comment;
  });

const getComments = async (userId, taskId, filters = {}) => {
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

  const { page = 1, limit = 20, commentId } = filters;

  let targetPage = page;

  if (commentId) {
    targetPage = await commentRepository.findPageForComment(
      taskId,
      commentId,
      limit,
    );

    if (targetPage === null) {
      throw new ApiError(404, "Comment not found.");
    }
  }

  return commentRepository.findAllByTask(taskId, {
    page: targetPage,
    limit,
  });
};

const getCommentById = async (userId, commentId) => {
  const comment = await commentRepository.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found.");
  }

  const task = await taskRepository.findById(comment.task);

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

  return comment;
};

const updateComment = async (userId, commentId, content) => {
  const initial = await commentRepository.findById(commentId);
  if (!initial) throw new ApiError(404, "Comment not found.");
  return withTaskMutation(userId, initial.task, async ({ task, project, session }) => {
    const comment = await commentRepository.findById(commentId, { session });
    if (!comment) throw new ApiError(404, "Comment not found.");
    if (String(comment.user) !== String(userId)) throw new ApiError(403, "You do not have permission to update this comment.");
    if (comment.content === content) throw new ApiError(400, "No changes provided.");
    const updated = await commentRepository.updateById(commentId, { content }, { session });
    await activityService.createActivity({
      workspaceId: project.workspace, userId, action: "comment.updated",
      entityType: "Comment", entityId: commentId,
      metadata: { projectId: project._id, taskId: task._id, taskTitle: task.title,
        from: comment.content.slice(0, 100), to: content.slice(0, 100) },
    }, { session });
    return updated;
  });
};

const deleteComment = async (userId, commentId) => {
  const initial = await commentRepository.findById(commentId);
  if (!initial) throw new ApiError(404, "Comment not found.");
  await withTaskMutation(userId, initial.task, async ({ task, project, membership, session }) => {
    const comment = await commentRepository.findById(commentId, { session });
    if (!comment) throw new ApiError(404, "Comment not found.");
    if (String(comment.user) !== String(userId) && !["owner", "admin"].includes(membership.role)) {
      throw new ApiError(403, "You do not have permission to delete this comment.");
    }
    await commentRepository.deleteById(commentId, { session });
    await activityService.createActivity({
      workspaceId: project.workspace, userId, action: "comment.deleted",
      entityType: "Comment", entityId: commentId,
      metadata: { projectId: project._id, taskId: task._id, taskTitle: task.title, preview: comment.content.slice(0, 100) },
    }, { session });
  });
};

const commentService = {
  createComment,
  getComments,
  getCommentById,
  updateComment,
  deleteComment,
};

export default commentService;
