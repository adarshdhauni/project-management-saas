import Workspace from "../models/workspace.model.js";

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
    new: true,
    runValidators: true,
    ...options,
  });
};

const deleteById = (workspaceId, options = {}) => {
  return Workspace.findByIdAndDelete(workspaceId, options);
};

const searchByName = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return Workspace.find({
    _id: { $in: workspaceIds },
    name: { $regex: escapedQuery, $options: "i" },
  })
    .select("name slug logo")
    .limit(limit)
    .lean();
};

const workspaceRepository = {
  create,
  updateWorkspace,
  findById,
  findBySlug,
  findAllByOwner,
  updateById,
  deleteById,
  searchByName
};

export default workspaceRepository;
