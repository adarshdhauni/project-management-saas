import Project from "../models/project.model.js";
import Task from "../models/task.model.js";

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

  if (assignee) {
    query.assignee = assignee;
  }

  if (search) {
    query.$or = [
      {
        title: {
          $regex: search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: search,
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
    Task.find(query, null, options).sort(sort).skip(skip).limit(limit),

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

const updateById = (taskId, updateData, options = {}) => {
  return Task.findByIdAndUpdate(taskId, updateData, {
    new: true,
    runValidators: true,
    ...options,
  });
};

const deleteById = (taskId, options = {}) => {
  return Task.findByIdAndDelete(taskId, options);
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
  if (assignee) query.assignee = assignee;

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [tasks, total] = await Promise.all([
    Task.find(query, null, options)
      .populate("project", "name icon color")
      .populate("assignee", "name avatar")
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

const searchByTitleOrDescription = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return Project.distinct("_id", {
    workspace: { $in: workspaceIds },
  }).then((projectIds) => {
    if (!projectIds.length) return [];

    return Task.find({
      project: { $in: projectIds },
      $or: [
        { title: { $regex: escapedQuery, $options: "i" } },
        { description: { $regex: escapedQuery, $options: "i" } },
      ],
    })
      .select("title description status priority project dueDate")
      .populate({
        path: "project",
        select: "name workspace",
        populate: {
          path: "workspace",
          select: "name",
        },
      })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();
  });
};

const taskRepository = {
  create,
  findById,
  findAllByProject,
  findPreviousByProjectAndPosition,
  findLastByProject,
  updateById,
  deleteById,
  countByWorkspace,
  findAllByWorkspace,
  searchByTitleOrDescription
};

export default taskRepository;
