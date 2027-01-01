import commentService from "../services/comment.service.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const createComment = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(
    req.user._id,
    req.params.taskId,
    req.body.content,
  );

  return res
    .status(201)
    .json(new ApiResponse(comment, "Comment created successfully."));
});

const getComments = asyncHandler(async (req, res) => {
  const result = await commentService.getComments(
    req.user._id,
    req.params.taskId,
    req.validatedQuery,
  );

  return res
    .status(200)
    .json(new ApiResponse(result, "Comments retrieved successfully."));
});

const getCommentById = asyncHandler(async (req, res) => {
  const comment = await commentService.getCommentById(
    req.user._id,
    req.params.commentId,
  );

  return res
    .status(200)
    .json(new ApiResponse(comment, "Comment retrieved successfully."));
});

const updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(
    req.user._id,
    req.params.commentId,
    req.body.content,
  );

  return res
    .status(200)
    .json(new ApiResponse(comment, "Comment updated successfully."));
});

const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.user._id, req.params.commentId);

  return res
    .status(200)
    .json(new ApiResponse(null, "Comment deleted successfully."));
});

const commentController = {
  createComment,
  getComments,
  getCommentById,
  updateComment,
  deleteComment,
};

export default commentController;
