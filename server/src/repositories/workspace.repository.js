import Workspace from "../models/workspace.model.js";

const lockForMutation = (workspaceId, options) => Workspace.findOneAndUpdate(
  { _id: workspaceId },
  { $inc: { mutationRevision: 1 } },
  { ...options, timestamps: false, returnDocument: "after" },
);

const create = async (workspaceData, options = {}) => {
  return Workspace.create([workspaceData], options).then(
    ([workspace]) => workspace,
  );
};

const updateWorkspace = (workspaceId, updateData, options = {}) => {
  return Workspace.findByIdAndUpdate(
    workspaceId,
    { $set: updateData },
    {
      returnDocument: "after",
      runValidators: true,
      ...options,
    },
  );
};

const findById = (workspaceId, options = {}) => {
  return Workspace.findById(workspaceId, null, options);
};

const findBySlug = (slug, options = {}) => {
  return Workspace.findOne({ slug }, null, options);
};

const findAllByOwner = (owner, options = {}) => {
  return Workspace.find({ owner }, null, options);
};

const updateById = (workspaceId, updateData, options = {}) => {
  return Workspace.findByIdAndUpdate(workspaceId, updateData, {
    returnDocument: "after",
    runValidators: true,
    ...options,
  });
};

const deleteById = (workspaceId, options = {}) => {
  return Workspace.findByIdAndDelete(workspaceId, options);
};


const searchByName = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return Workspace.aggregate([
    {
      $match: {
        _id: { $in: workspaceIds },
        name: { $regex: escapedQuery, $options: "i" },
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
                then: 3,
              },
              {
                case: {
                  $regexMatch: {
                    input: "$name",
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
        name: 1,
      },
    },
    { $limit: limit },
    {
      $project: {
        name: 1,
        slug: 1,
        logo: 1,
      },
    },
  ]);
};

const workspaceRepository = {
  lockForMutation,
  create,
  updateWorkspace,
  findById,
  findBySlug,
  findAllByOwner,
  updateById,
  deleteById,
  searchByName,
};

export default workspaceRepository;
