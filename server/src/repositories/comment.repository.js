import Comment from "../models/comment.model.js";

const create = async (commentData, options = {}) => {
  const [comment] = await Comment.create([commentData], options);

  return comment;
};

const findById = (commentId, options = {}) => {
  return Comment.findById(commentId, null, options);
};

const findAllByTask = async (taskId, filters = {}, options = {}) => {
  const { page = 1, limit = 20 } = filters;

  const query = {
    task: taskId,
  };

  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find(query, null, options)
      .populate("user", "name email avatar")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),

    Comment.countDocuments(query),
  ]);

  return {
    comments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPreviousPage: page > 1,
    },
  };
};

const findPageForComment = async (taskId, commentId, limit = 20) => {
  const targetComment = await Comment.findOne({
    _id: commentId,
    task: taskId,
  })
    .select("createdAt")
    .lean();

  if (!targetComment) {
    return null;
  }

  const precedingComments = await Comment.countDocuments({
    task: taskId,
    $or: [
      { createdAt: { $gt: targetComment.createdAt } },
      {
        createdAt: targetComment.createdAt,
        _id: { $gt: targetComment._id },
      },
    ],
  });

  return Math.floor(precedingComments / limit) + 1;
};

const updateById = (commentId, updateData, options = {}) => {
  return Comment.findByIdAndUpdate(commentId, updateData, {
    new: true,
    runValidators: true,
    ...options,
  });
};

const deleteById = (commentId, options = {}) => {
  return Comment.findByIdAndDelete(commentId, options);
};

const deleteByTaskIds = (taskIds, options = {}) => {
  return Comment.deleteMany(
    {
      task: { $in: taskIds },
    },
    {
      session: options.session,
    },
  );
};

const searchByContent = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return Comment.aggregate([
    {
      $match: {
        content: { $regex: escapedQuery, $options: "i" },
      },
    },
    {
      $addFields: {
        relevanceScore: {
          $switch: {
            branches: [
              {
                case: {
                  $regexMatch: {
                    input: "$content",
                    regex: `^${escapedQuery}$`,
                    options: "i",
                  },
                },
                then: 3,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$content",
                    regex: `^${escapedQuery}`,
                    options: "i",
                  },
                },
                then: 2,
              },
            ],
            default: 1,
          },
        },
      },
    },
    {
      $lookup: {
        from: "tasks",
        localField: "task",
        foreignField: "_id",
        as: "task",
      },
    },
    { $unwind: "$task" },
    {
      $lookup: {
        from: "projects",
        localField: "task.project",
        foreignField: "_id",
        as: "project",
      },
    },
    { $unwind: "$project" },
    {
      $match: {
        "project.workspace": { $in: workspaceIds },
      },
    },
    {
      $lookup: {
        from: "workspaces",
        localField: "project.workspace",
        foreignField: "_id",
        as: "workspace",
      },
    },
    { $unwind: "$workspace" },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $sort: {
        relevanceScore: -1,
        createdAt: -1,
        _id: 1,
      },
    },
    { $limit: limit },
    {
      $project: {
        content: 1,
        createdAt: 1,
        user: {
          _id: "$user._id",
          name: "$user.name",
          avatar: "$user.avatar",
        },
        task: {
          _id: "$task._id",
          title: "$task.title",
        },
        project: {
          _id: "$project._id",
          name: "$project.name",
        },
        workspace: {
          _id: "$workspace._id",
          name: "$workspace.name",
        },
      },
    },
  ]);
};

const commentRepository = {
  create,
  findById,
  findAllByTask,
  findPageForComment,
  updateById,
  deleteById,
  deleteByTaskIds,
  searchByContent,
};

export default commentRepository;
