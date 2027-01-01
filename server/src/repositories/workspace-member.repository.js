import mongoose from "mongoose";

import WorkspaceMember from "../models/workspace-member.model.js";
import { escapeRegex } from "../utils/escape-regex.utils.js";

const create = async (memberData, options = {}) => {
  const [member] = await WorkspaceMember.create([memberData], options);

  return member;
};

const findById = (memberId, options = {}) => {
  return WorkspaceMember.findById(memberId, null, options).populate(
    "user",
    "name email avatar",
  );
};

const findByWorkspaceAndUser = (workspaceId, userId, options = {}) => {
  return WorkspaceMember.findOne(
    {
      workspace: workspaceId,
      user: userId,
    },
    null,
    options,
  );
};

const findAllByWorkspaceId = (workspaceId, options = {}) => {
  return WorkspaceMember.find({ workspace: workspaceId }, "user", options);
};

const findAllByWorkspace = async (workspaceId, filters = {}, options = {}) => {
  const { page = 1, limit = 20, search = "" } = filters;

  const skip = (page - 1) * limit;

  const pipeline = [
    {
      $match: {
        workspace: new mongoose.Types.ObjectId(workspaceId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },

    {
      $unwind: "$user",
    },
    {
      $project: {
        workspace: 1,
        role: 1,
        createdAt: 1,
        updatedAt: 1,
        user: {
          _id: "$user._id",
          name: "$user.name",
          email: "$user.email",
          avatar: "$user.avatar",
        },
      },
    },
  ];

  if (search.trim()) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), "i");

    pipeline.push({
      $match: {
        $or: [{ "user.name": searchRegex }, { "user.email": searchRegex }],
      },
    });
  }

  pipeline.push(
    {
      $sort: {
        createdAt: 1,
      },
    },
    {
      $facet: {
        members: [{ $skip: skip }, { $limit: limit }],
        total: [{ $count: "count" }],
      },
    },
  );

  const [result] = await WorkspaceMember.aggregate(pipeline).option(options);

  const members = result?.members ?? [];
  const total = result?.total?.[0]?.count ?? 0;
  const totalPages = Math.ceil(total / limit);

  return {
    members,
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

const findAllByUser = (userId, options = {}) => {
  return WorkspaceMember.find({ user: userId }, "workspace role", options)
    .populate("workspace", "name description logo")
    .lean();
};

const updateById = (memberId, updateData, options = {}) => {
  return WorkspaceMember.findByIdAndUpdate(memberId, updateData, {
    returnDocument: "after",
    runValidators: true,
    ...options,
  });
};

const deleteById = (memberId, options = {}) => {
  return WorkspaceMember.findByIdAndDelete(memberId, options);
};

const deleteAllByWorkspace = (workspaceId, options = {}) => {
  return WorkspaceMember.deleteMany(
    {
      workspace: workspaceId,
    },
    options,
  );
};

const countByWorkspace = (workspaceId, options = {}) => {
  return WorkspaceMember.countDocuments(
    {
      workspace: workspaceId,
    },
    options,
  );
};

const searchMembers = (query, workspaceIds, limit = 5) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return WorkspaceMember.aggregate([
    {
      $match: {
        workspace: { $in: workspaceIds },
      },
    },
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
      $match: {
        $or: [
          { "user.name": { $regex: escapedQuery, $options: "i" } },
          { "user.email": { $regex: escapedQuery, $options: "i" } },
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
                    input: { $ifNull: ["$user.name", ""] },
                    regex: `^${escapedQuery}$`,
                    options: "i",
                  },
                },
                then: 5,
              },
              {
                case: {
                  $regexMatch: {
                    input: { $ifNull: ["$user.name", ""] },
                    regex: `^${escapedQuery}`,
                    options: "i",
                  },
                },
                then: 4,
              },
              {
                case: {
                  $regexMatch: {
                    input: { $ifNull: ["$user.name", ""] },
                    regex: escapedQuery,
                    options: "i",
                  },
                },
                then: 3,
              },
              {
                case: {
                  $regexMatch: {
                    input: { $ifNull: ["$user.email", ""] },
                    regex: `^${escapedQuery}$`,
                    options: "i",
                  },
                },
                then: 2,
              },
              {
                case: {
                  $regexMatch: {
                    input: { $ifNull: ["$user.email", ""] },
                    regex: `^${escapedQuery}`,
                    options: "i",
                  },
                },
                then: 1,
              },
            ],
            default: 0,
          },
        },
      },
    },
    {
      $lookup: {
        from: "workspaces",
        localField: "workspace",
        foreignField: "_id",
        as: "workspace",
      },
    },
    { $unwind: "$workspace" },
    {
      $sort: {
        "workspace.name": 1,
      },
    },
    {
      $group: {
        _id: "$user._id",
        name: { $first: "$user.name" },
        email: { $first: "$user.email" },
        avatar: { $first: "$user.avatar" },
        relevanceScore: { $max: "$relevanceScore" },
        memberships: {
          $push: {
            workspaceId: "$workspace._id",
            workspaceName: "$workspace.name",
            role: "$role",
          },
        },
      },
    },
    {
      $sort: {
        relevanceScore: -1,
        name: 1,
        _id: 1,
      },
    },
    { $limit: limit },
    {
      $project: {
        name: 1,
        email: 1,
        avatar: 1,
        memberships: 1,
      },
    },
  ]);
};

const workspaceMemberRepository = {
  create,
  findById,
  findAllByWorkspaceId,
  findByWorkspaceAndUser,
  findAllByWorkspace,
  findAllByUser,
  updateById,
  deleteById,
  deleteAllByWorkspace,
  countByWorkspace,
  searchMembers,
};

export default workspaceMemberRepository;
