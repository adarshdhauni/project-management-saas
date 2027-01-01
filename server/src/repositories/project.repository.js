import Project from "../models/project.model.js";

const lockForMutation = (projectId, options) => Project.findOneAndUpdate(
  { _id: projectId },
  { $inc: { mutationRevision: 1 } },
  { ...options, timestamps: false, returnDocument: "after" },
);

const lockTaskOrder = (projectId, options) => Project.findOneAndUpdate(
  { _id: projectId, archivedAt: null },
  { $inc: { taskOrderRevision: 1, mutationRevision: 1 } },
  { ...options, timestamps: false, returnDocument: "after" },
);

const create = async (projectData, options = {}) => {
  const [project] = await Project.create([projectData], options);

  return project;
};

const findById = (projectId, options = {}) => {
  return Project.findById(projectId, null, options);
};

const findAllByWorkspace = async (workspaceId, filters = {}, options = {}) => {
  const { page = 1, limit = 20, search = "", archived } = filters;

  const skip = (page - 1) * limit;

  const query = {
    workspace: workspaceId,
  };

  if (archived === "true") {
    query.archivedAt = { $ne: null };
  } else if (archived === "false") {
    query.archivedAt = null;
  }

  const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  if (search.trim()) {
    query.name = {
      $regex: escapeRegex(search.trim()),
      $options: "i",
    };
  }

  const [projects, total] = await Promise.all([
    Project.find(query, null, options)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Project.countDocuments(query, options),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    projects,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

const updateById = (projectId, updateData, options = {}) => {
  return Project.findByIdAndUpdate(projectId, updateData, {
    returnDocument: "after",
    runValidators: true,
    ...options,
  });
};

const updateActiveProjectById = (projectId, projectData, options = {}) => {
  return Project.findOneAndUpdate(
    {
      _id: projectId,
      archivedAt: null,
    },
    projectData,
    {
      returnDocument: "after",
      runValidators: true,
      ...options,
    },
  );
};

const deleteById = (projectId, options = {}) => {
  return Project.findByIdAndDelete(projectId, options);
};

const findByWorkspaceAndName = (workspaceId, name, options = {}) => {
  return Project.findOne(
    {
      workspace: workspaceId,
      name,
    },
    null,
    options,
  );
};

const findByWorkspaceAndId = (workspaceId, projectId, options = {}) => {
  return Project.findOne(
    {
      _id: projectId,
      workspace: workspaceId,
    },
    null,
    options,
  );
};

const countByWorkspace = (workspaceId, options = {}) => {
  return Project.countDocuments(
    {
      workspace: workspaceId,
      archivedAt: null,
    },
    options,
  );
};

const findRecentByWorkspace = (workspaceId, limit = 5, options = {}) => {
  return Project.find(
    {
      workspace: workspaceId,
      archivedAt: null,
    },
    null,
    options,
  )
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();
};

const archiveById = (projectId, options = {}) => {
  return Project.findOneAndUpdate(
    {
      _id: projectId,
      archivedAt: null,
    },
    {
      archivedAt: new Date(),
    },
    {
      returnDocument: "after",
      runValidators: true,
      ...options,
    },
  );
};

const restoreById = (projectId, options = {}) => {
  return Project.findOneAndUpdate(
    {
      _id: projectId,
      archivedAt: { $ne: null },
    },
    {
      archivedAt: null,
    },
    {
      returnDocument: "after",
      runValidators: true,
      ...options,
    },
  );
};

const searchByNameOrDescription = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return Project.aggregate([
    {
      $match: {
        workspace: { $in: workspaceIds },
        $or: [
          { name: { $regex: escapedQuery, $options: "i" } },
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
                    input: "$name",
                    regex: `^${escapedQuery}$`,
                    options: "i",
                  },
                },
                then: 5,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$name",
                    regex: `^${escapedQuery}`,
                    options: "i",
                  },
                },
                then: 4,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$name",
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
      $project: {
        name: 1,
        description: 1,
        workspace: 1,
      },
    },
    {
      $lookup: {
        from: "workspaces",
        localField: "workspace",
        foreignField: "_id",
        pipeline: [{ $project: { name: 1 } }],
        as: "workspace",
      },
    },
    { $unwind: "$workspace" },
    { $limit: limit },
  ]);
};

const findIdsByWorkspace = (workspaceId, options = {}) => {
  return Project.find({ workspace: workspaceId }, { _id: 1 }, options).lean();
};

const deleteByWorkspace = (workspaceId, options = {}) => {
  return Project.deleteMany({ workspace: workspaceId }, options);
};

const projectRepository = {
  lockForMutation,
  lockTaskOrder,
  create,
  findById,
  findAllByWorkspace,
  updateById,
  updateActiveProjectById,
  deleteById,
  findByWorkspaceAndName,
  findByWorkspaceAndId,
  countByWorkspace,
  findRecentByWorkspace,
  archiveById,
  restoreById,
  searchByNameOrDescription,
  findIdsByWorkspace,
  deleteByWorkspace,
};

export default projectRepository;
