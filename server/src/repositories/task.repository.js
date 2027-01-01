import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import { escapeRegex } from "../utils/escape-regex.utils.js";

const orderedPositions = (projectId, options) =>
  Task.find({ project: projectId }, "_id position", options).sort({ position: 1, _id: 1 }).lean();

const normalizePositions = (tasks, options) => Task.bulkWrite(
  tasks.map((task, index) => ({
    updateOne: { filter: { _id: task._id }, update: { $set: { position: (index + 1) * 1000 } } },
  })),
  options,
);

const create = async (taskData, options = {}) => {
  const [task] = await Task.create([taskData], options);

  return task;
};

const findById = (taskId, options = {}) => {
  return Task.findById(taskId, null, options);
};

const findAllByProject = async (projectId, filters = {}, options = {}) => {
  const {
    status,
    priority,
    assignee,
    search,
    sortBy = "position",
    sortOrder = "asc",
    page = 1,
    limit = 20,
  } = filters;

  const query = {
    project: projectId,
  };

  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (assignee === "unassigned") {
    query.assignee = null;
  } else if (assignee) {
    query.assignee = assignee;
  }

  if (search) {
    query.$or = [
      {
        title: {
            $regex: escapeRegex(search),
          $options: "i",
        },
      },
      {
        description: {
            $regex: escapeRegex(search),
          $options: "i",
        },
      },
    ];
  }

  const skip = (page - 1) * limit;

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [tasks, total] = await Promise.all([
    Task.find(query, null, options)
      .populate("assignee", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Task.countDocuments(query),
  ]);

  return {
    tasks,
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

const findPreviousByProjectAndPosition = (
  projectId,
  position,
  excludeTaskId,
  options = {},
) => {
  return Task.findOne(
    {
      project: projectId,
      _id: { $ne: excludeTaskId },
      position: { $lt: position },
    },
    null,
    options,
  ).sort({
    position: -1,
  });
};

const findLastByProject = (projectId, excludeTaskId = null, options = {}) => {
  const query = {
    project: projectId,
  };

  if (excludeTaskId) {
    query._id = { $ne: excludeTaskId };
  }

  return Task.findOne(query, null, options).sort({
    position: -1,
  });
};

const findIdsByProject = (projectId, options = {}) => {
  return Task.find({ project: projectId }, { _id: 1 }, options).lean();
};

const updateById = (taskId, updateData, options = {}) => {
  return Task.findByIdAndUpdate(taskId, updateData, {
    returnDocument: "after",
    runValidators: true,
    ...options,
  });
};

const deleteById = (taskId, options = {}) => {
  return Task.findByIdAndDelete(taskId, options);
};

const deleteByProject = (projectId, options = {}) => {
  return Task.deleteMany({ project: projectId }, options);
};

const countByWorkspace = async (workspaceId) => {
  const projects = await Project.find(
    { workspace: workspaceId },
    { _id: 1 },
  ).lean();

  const projectIds = projects.map((project) => project._id);

  return Task.countDocuments({
    project: { $in: projectIds },
  });
};

const findAllByWorkspace = async (workspaceId, filters = {}, options = {}) => {
  const {
    status,
    priority,
    assignee,
    projectId,
    search,
    sortBy = "createdAt",
    sortOrder = "desc",
    page = 1,
    limit = 20,
  } = filters;

  const projectQuery = {
    workspace: workspaceId,
  };

  if (projectId) {
    projectQuery._id = projectId;
  }

  const projects = await Project.find(projectQuery).select("_id").lean();

  const projectIds = projects.map((project) => project._id);

  if (projectIds.length === 0) {
    return {
      tasks: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: page > 1,
      },
    };
  }

  const query = {
    project: { $in: projectIds },
  };

  if (status) query.status = status;
  if (priority) query.priority = priority;

  if (assignee === "unassigned") {
    query.assignee = null;
  } else if (assignee) {
    query.assignee = assignee;
  }

  if (search) {
    query.$or = [
      { title: { $regex: escapeRegex(search), $options: "i" } },
      { description: { $regex: escapeRegex(search), $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [tasks, total] = await Promise.all([
    Task.find(query, null, options)
      .populate("project", "name icon color")
      .populate("assignee", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Task.countDocuments(query),
  ]);

  return {
    tasks,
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

const searchByTitleOrDescription = async (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const projectIds = await Project.distinct("_id", {
    workspace: { $in: workspaceIds },
  });

  if (!projectIds.length) return [];

  return Task.aggregate([
    {
      $match: {
        project: { $in: projectIds },
        $or: [
          { title: { $regex: escapedQuery, $options: "i" } },
          { description: { $regex: escapedQuery, $options: "i" } },
        ],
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
                    input: "$title",
                    regex: `^${escapedQuery}$`,
                    options: "i",
                  },
                },
                then: 5,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$title",
                    regex: `^${escapedQuery}`,
                    options: "i",
                  },
                },
                then: 4,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$title",
                    regex: escapedQuery,
                    options: "i",
                  },
                },
                then: 3,
              },
              {
                case: {
                  $regexMatch: {
                    input: { $ifNull: ["$description", ""] },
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
      $sort: {
        relevanceScore: -1,
        updatedAt: -1,
        _id: 1,
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              name: 1,
              workspace: 1,
            },
          },
          {
            $lookup: {
              from: "workspaces",
              localField: "workspace",
              foreignField: "_id",
              pipeline: [
                {
                  $project: {
                    name: 1,
                  },
                },
              ],
              as: "workspace",
            },
          },
          { $unwind: "$workspace" },
        ],
        as: "project",
      },
    },
    { $unwind: "$project" },
    { $limit: limit },
    {
      $project: {
        title: 1,
        description: 1,
        status: 1,
        priority: 1,
        dueDate: 1,
        project: {
          _id: "$project._id",
          name: "$project.name",
          workspace: {
            _id: "$project.workspace._id",
            name: "$project.workspace.name",
          },
        },
      },
    },
  ]);
};

const findIdsByProjects = (projectIds, options = {}) => {
  return Task.find(
    { project: { $in: projectIds } },
    { _id: 1 },
    options,
  ).lean();
};

const deleteByProjectIds = (projectIds, options = {}) => {
  return Task.deleteMany({ project: { $in: projectIds } }, options);
};

const taskRepository = {
  orderedPositions,
  normalizePositions,
  create,
  findById,
  findAllByProject,
  findPreviousByProjectAndPosition,
  findLastByProject,
  findIdsByProject,
  findIdsByProjects,
  updateById,
  deleteById,
  deleteByProject,
  deleteByProjectIds,
  countByWorkspace,
  findAllByWorkspace,
  searchByTitleOrDescription,
};

export default taskRepository;
