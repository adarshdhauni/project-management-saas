import mongoose from "mongoose";
import slugify from "slugify";

import activityRepository from "../repositories/activity.repository.js";
import commentRepository from "../repositories/comment.repository.js";
import notificationRepository from "../repositories/notification.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import userRepository from "../repositories/user.repository.js";
import workspaceRepository from "../repositories/workspace.repository.js";
import workspaceInvitationRepository from "../repositories/workspace-invitation.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "../utils/api-error.utils.js";
import { withWorkspaceMutation } from "../utils/with-workspace-mutation.utils.js";
import activityService from "./activity.service.js";
import cloudinaryService from "./cloudinary.service.js";
import workspaceLogoImageService from "./logo-image.service.js";
import mediaCleanup from "./media-cleanup.service.js";
import notificationService from "./notification.services.js";

const createWorkspace = async (userId, workspaceData) => {
  const slug = slugify(workspaceData.name, {
    lower: true,
    strict: true,
    trim: true,
  });

  const existingWorkspace = await workspaceRepository.findBySlug(slug);

  if (existingWorkspace) {
    throw new ApiError(409, "Workspace with this name already exists.");
  }

  const workspaceToCreate = {
    ...workspaceData,
    slug,
    owner: userId,
  };

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const workspace = await workspaceRepository.create(workspaceToCreate, {
      session,
    });

    const memberData = {
      workspace: workspace._id,
      user: userId,
      role: "owner",
      invitedBy: userId,
    };

    await workspaceMemberRepository.create(memberData, { session });

    await activityService.createActivity(
      {
        workspaceId: workspace._id,
        userId,
        action: "workspace.created",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          name: workspace.name,
          workspaceId: workspace._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return workspace;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const getUserWorkspaces = async (userId) => {
  const memberships = await workspaceMemberRepository.findAllByUser(userId);

  return memberships.map((membership) => membership.workspace).filter(Boolean);
};

const getWorkspaceById = async (userId, workspaceId) => {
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

  return workspace;
};

const updateWorkspace = (userId, workspaceId, updateData) =>
  withWorkspaceMutation(workspaceId, async (workspace, session) => {
    const membership = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
    if (membership?.role !== "owner") throw new ApiError(403, "Only the workspace owner can update this workspace.");
    const data = { ...updateData };
    if (data.name && data.name !== workspace.name) {
      const slug = slugify(data.name, { lower: true, strict: true, trim: true });
      const existing = await workspaceRepository.findBySlug(slug, { session });
      if (existing && !existing._id.equals(workspaceId)) throw new ApiError(409, "Workspace with this name already exists.");
      data.slug = slug;
    }
    const changes = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && workspace[key]?.toString() !== value?.toString()) {
        changes[key] = { from: workspace[key], to: value };
      }
    }
    if (!Object.keys(changes).length) throw new ApiError(400, "No changes provided.");
    const updated = await workspaceRepository.updateById(workspaceId, data, { session });
    await activityService.createActivity({
      workspaceId, userId, action: "workspace.updated", entityType: "Workspace", entityId: workspaceId,
      metadata: { workspaceId, changes },
    }, { session });
    return updated;
  });

const deleteWorkspace = async (userId, workspaceId) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const workspace = await workspaceRepository.lockForMutation(workspaceId, { session });
      if (!workspace) throw new ApiError(404, "Workspace not found.");
      const membership = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
      if (membership?.role !== "owner") {
        throw new ApiError(403, "Only the workspace owner can delete this workspace.");
      }
      const projects = await projectRepository.findIdsByWorkspace(workspaceId, { session });
      const projectIds = projects.map((project) => project._id);
      const tasks = await taskRepository.findIdsByProjects(projectIds, { session });
      const taskIds = tasks.map((task) => task._id);
      await commentRepository.deleteByTaskIds(taskIds, { session });
      await taskRepository.deleteByProjectIds(projectIds, { session });
      await projectRepository.deleteByWorkspace(workspaceId, { session });
      await activityRepository.deleteAllByWorkspace(workspaceId, { session });
      await workspaceInvitationRepository.deleteAllByWorkspace(workspaceId, { session });
      await notificationRepository.deleteByWorkspace(workspaceId, { session });
      await mediaCleanup.enqueue(workspace.logoPublicId, session);
      await workspaceMemberRepository.deleteAllByWorkspace(workspaceId, { session });
      const deleted = await workspaceRepository.deleteById(workspaceId, { session });
      if (!deleted) throw new ApiError(404, "Workspace not found.");
    });
  } finally {
    await session.endSession();
  }
};

const inviteMember = (userId, workspaceId, { email, role }) =>
  withWorkspaceMutation(workspaceId, async (workspace, session) => {
    const requester = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
    if (requester?.role !== "owner") throw new ApiError(403, "Only the workspace owner can invite members.");
    const user = await userRepository.findUserByEmail(email, { session });
    if (!user) throw new ApiError(404, "User not found.");
    if (user._id.equals(userId)) throw new ApiError(400, "You cannot invite yourself.");
    if (await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, user._id, { session })) {
      throw new ApiError(409, "User is already a member.");
    }
    if (await workspaceInvitationRepository.findPendingByWorkspaceAndEmail(workspaceId, email, { session })) {
      throw new ApiError(409, "A pending invitation already exists for this user.");
    }
    const invitation = await workspaceInvitationRepository.create({ workspace: workspaceId, invitedBy: userId, email, role }, { session });
    await activityService.createActivity({
      workspaceId, userId, action: "member.invited", entityType: "Workspace", entityId: workspaceId,
      metadata: { email, role, workspaceId },
    }, { session });
    await notificationService.createNotification({
      recipient: user._id, actor: userId, workspace: workspaceId, type: "workspace.invited",
      entityType: "Workspace", entityId: workspaceId, metadata: { workspaceName: workspace.name, role, invitationId: invitation._id },
    }, { session });
    return invitation;
  });

const respondToInvitation = async (userId, invitationId, accept) => {
  const initial = await workspaceInvitationRepository.findById(invitationId);
  if (!initial) throw new ApiError(404, "Invitation does not exist.");
  const result = await withWorkspaceMutation(initial.workspace, async (workspace, session) => {
    const invitation = await workspaceInvitationRepository.findById(invitationId, { session });
    if (!invitation) throw new ApiError(404, "Invitation does not exist.");
    if (invitation.status !== "pending") throw new ApiError(409, "This invitation has already been processed.");
    const user = await userRepository.findUserById(userId, { session });
    if (!user) throw new ApiError(404, "User not found.");
    if (invitation.email !== user.email) throw new ApiError(403, "This invitation does not belong to you.");
    if (invitation.expiresAt <= new Date()) {
      await workspaceInvitationRepository.expireIfPendingAndExpired(invitationId, { session });
      return { expired: true };
    }
    if (accept && await workspaceMemberRepository.findByWorkspaceAndUser(workspace._id, userId, { session })) {
      throw new ApiError(409, "User is already a member.");
    }
    const updated = await workspaceInvitationRepository.updatePendingById(invitationId, {
      $set: { status: accept ? "accepted" : "rejected" },
    }, { session });
    if (!updated) throw new ApiError(409, "This invitation is no longer pending or has expired.");
    if (accept) {
      const member = await workspaceMemberRepository.create({
        workspace: workspace._id, user: userId, role: invitation.role, invitedBy: invitation.invitedBy,
      }, { session });
      await activityService.createActivity({
        workspaceId: workspace._id, userId, action: "member.joined", entityType: "WorkspaceMember", entityId: member._id,
        metadata: { workspaceId: workspace._id, workspaceName: workspace.name, role: member.role },
      }, { session });
      return { member };
    }
    await activityService.createActivity({
      workspaceId: workspace._id, userId, action: "member.invitation_rejected", entityType: "Workspace", entityId: workspace._id,
      metadata: { workspaceId: workspace._id, workspaceName: workspace.name, email: invitation.email, role: invitation.role },
    }, { session });
    return {};
  });
  if (result.expired) throw new ApiError(410, "This invitation has expired.");
  return result.member;
};

const acceptInvitation = (userId, invitationId) => respondToInvitation(userId, invitationId, true);
const rejectInvitation = (userId, invitationId) => respondToInvitation(userId, invitationId, false);

const getMyPendingInvitations = async (userId) => {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const pendingInvitations =
    await workspaceInvitationRepository.findPendingByEmail(user.email);

  return pendingInvitations;
};

const getWorkspaceMembers = async (userId, workspaceId, filter = {}) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const currentMember = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    userId,
  );

  if (!currentMember) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  const workspaceMembers = await workspaceMemberRepository.findAllByWorkspace(
    workspaceId,
    filter,
  );

  return {
    ...workspaceMembers,
    currentUserRole: currentMember.role,
  };
};

const updateMemberRole = (userId, workspaceId, memberId, role) =>
  withWorkspaceMutation(workspaceId, async (workspace, session) => {
    const requester = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
    if (requester?.role !== "owner") throw new ApiError(403, "Only the workspace owner can update member roles.");
    const target = await workspaceMemberRepository.findById(memberId, { session });
    if (!target) throw new ApiError(404, "Member not found.");
    if (!target.workspace.equals(workspaceId)) throw new ApiError(400, "Member does not belong to this workspace.");
    if (target.role === "owner") throw new ApiError(409, "Owner role cannot be modified.");
    if (target.role === role) throw new ApiError(409, "Member already has this role.");
    if (!target.user) throw new ApiError(404, "User not found.");
    const previousRole = target.role;
    const updated = await workspaceMemberRepository.updateById(memberId, { role }, { session });
    await activityService.createActivity({
      workspaceId, userId, action: "member.role_changed", entityType: "WorkspaceMember", entityId: target._id,
      metadata: { workspaceId, workspaceName: workspace.name, memberName: target.user.name, previousRole, newRole: role },
    }, { session });
    await notificationService.createNotification({
      recipient: target.user._id, actor: userId, workspace: workspaceId, type: "member.role_changed",
      entityType: "WorkspaceMember", entityId: target._id, metadata: { workspaceName: workspace.name, previousRole, newRole: role },
    }, { session });
    return updated;
  });

const removeMember = (userId, workspaceId, memberId) =>
  withWorkspaceMutation(workspaceId, async (workspace, session) => {
    const requester = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
    if (!requester || !["owner", "admin"].includes(requester.role)) {
      throw new ApiError(403, "Only workspace owners and admins can remove members.");
    }
    const target = await workspaceMemberRepository.findById(memberId, { session });
    if (!target) throw new ApiError(404, "Member not found.");
    if (!target.workspace.equals(workspaceId)) throw new ApiError(400, "Member does not belong to this workspace.");
    if (target.role === "owner") throw new ApiError(409, "Owner cannot be removed.");
    if (requester.role === "admin" && target.role === "admin") throw new ApiError(403, "Admins cannot remove other admins.");
    if (!target.user) throw new ApiError(404, "User not found.");
    if (target.user._id.equals(userId)) throw new ApiError(409, "You cannot remove yourself from the workspace.");
    await workspaceMemberRepository.deleteById(memberId, { session });
    await activityService.createActivity({
      workspaceId, userId, action: "member.removed", entityType: "WorkspaceMember", entityId: target._id,
      metadata: { workspaceId, workspaceName: workspace.name, memberName: target.user.name, role: target.role },
    }, { session });
    await notificationService.createNotification({
      recipient: target.user._id, actor: userId, workspace: workspaceId, type: "member.removed",
      entityType: "WorkspaceMember", entityId: target._id, metadata: { workspaceName: workspace.name },
    }, { session });
  });

const leaveWorkspace = (userId, workspaceId) =>
  withWorkspaceMutation(workspaceId, async (workspace, session) => {
    const membership = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, { session });
    if (!membership) throw new ApiError(403, "You are not a member of this workspace.");
    if (membership.role === "owner") throw new ApiError(409, "Transfer ownership or delete the workspace before leaving.");
    const user = await userRepository.findUserById(userId, { session });
    if (!user) throw new ApiError(404, "User not found.");
    await workspaceMemberRepository.deleteById(membership._id, { session });
    await activityService.createActivity({
      workspaceId, userId, action: "member.left", entityType: "WorkspaceMember", entityId: membership._id,
      metadata: { workspaceId, workspaceName: workspace.name, memberName: user.name, role: membership.role },
    }, { session });
  });

export const getWorkspaceOverview = async (workspaceId, userId) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const isMember = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    userId,
  );

  if (!isMember) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  const [projectCount, taskCount, memberCount, recentProjects, recentActivity] =
    await Promise.all([
      projectRepository.countByWorkspace(workspaceId),
      taskRepository.countByWorkspace(workspaceId),
      workspaceMemberRepository.countByWorkspace(workspaceId),
      projectRepository.findRecentByWorkspace(workspaceId, 5),
      activityRepository.findRecentByWorkspace(workspaceId, 5),
    ]);

  return {
    workspace,
    stats: {
      projects: projectCount,
      tasks: taskCount,
      members: memberCount,
    },
    recentProjects,
    recentActivity,
  };
};

const getMyWorkspaceMembership = async (userId, workspaceId) => {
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

  return {
    _id: membership._id,
    workspace: membership.workspace,
    role: membership.role,
  };
};

const transferWorkspaceOwnership = async (userId, workspaceId, memberId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const workspace = await workspaceRepository.lockForMutation(workspaceId, { session });
      if (!workspace) throw new ApiError(404, "Workspace not found.");

      const requester = await workspaceMemberRepository.findByWorkspaceAndUser(
        workspaceId, userId, { session },
      );
      if (requester?.role !== "owner") {
        throw new ApiError(403, "Only the workspace owner can transfer ownership.");
      }

      const target = await workspaceMemberRepository.findById(memberId, { session });
      if (!target) throw new ApiError(404, "Member not found.");
      if (!target.workspace.equals(workspaceId)) {
        throw new ApiError(400, "Member does not belong to this workspace.");
      }
      if (!target.user) throw new ApiError(404, "User not found.");
      if (target.role === "owner" || target._id.equals(requester._id)) {
        throw new ApiError(409, "The selected member is already the workspace owner.");
      }

      const newOwner = await userRepository.findUserById(target.user._id, { session });
      const previousOwner = await userRepository.findUserById(userId, { session });
      if (!newOwner || !previousOwner) throw new ApiError(404, "User not found.");

      // All transfers write the workspace document, so concurrent transfers conflict.
      await workspaceRepository.updateById(workspaceId, { owner: newOwner._id }, { session });
      await workspaceMemberRepository.updateById(requester._id, { role: "admin" }, { session });
      await workspaceMemberRepository.updateById(target._id, { role: "owner" }, { session });

      await activityService.createActivity({
        workspaceId, userId, action: "workspace.ownership_transferred",
        entityType: "Workspace", entityId: workspace._id,
        metadata: { workspaceId, previousOwnerName: previousOwner.name, newOwnerName: newOwner.name },
      }, { session });
      await notificationService.createNotification({
        recipient: userId, actor: userId, workspace: workspaceId,
        type: "member.role_changed", entityType: "WorkspaceMember", entityId: requester._id,
        metadata: { previousRole: "owner", newRole: "admin", workspaceName: workspace.name },
      }, { session });
    });
  } finally {
    await session.endSession();
  }
};

const assertLogoOwner = async (userId, workspaceId, options = {}) => {
  const workspace = await workspaceRepository.findById(workspaceId, options);
  if (!workspace) throw new ApiError(404, "Workspace not found.");
  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId, options);
  if (membership?.role !== "owner") {
    throw new ApiError(403, "Only the workspace owner can manage its logo.");
  }
  return workspace;
};

const saveWorkspaceLogo = async (userId, workspaceId, image) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const workspace = await assertLogoOwner(userId, workspaceId, { session });
      if (!image && !workspace.logo && !workspace.logoPublicId) return workspace;
      const updated = await workspaceRepository.updateWorkspace(workspaceId, {
        logo: image?.secure_url ?? null, logoPublicId: image?.public_id ?? null,
      }, { session });
      if (!updated) throw new ApiError(404, "Workspace not found.");
      if (workspace.logoPublicId !== image?.public_id) {
        await mediaCleanup.enqueue(workspace.logoPublicId, session);
      }
      await activityService.createActivity({
        workspaceId, userId,
        action: image ? "workspace.logo_updated" : "workspace.logo_removed",
        entityType: "Workspace", entityId: workspace._id,
        metadata: { workspaceId: workspace._id, workspaceName: workspace.name },
      }, { session });
      const members = await workspaceMemberRepository.findAllByWorkspaceId(workspaceId, { session });
      for (const member of members) {
        if (member.user.equals(userId)) continue;
        await notificationService.createNotification({
          recipient: member.user, actor: userId, workspace: workspaceId,
          type: image ? "workspace.logo_updated" : "workspace.logo_removed",
          entityType: "Workspace", entityId: workspace._id,
          metadata: { workspaceName: workspace.name },
        }, { session });
      }
      return updated;
    });
  } finally {
    await session.endSession();
  }
};

const uploadWorkspaceLogo = async (userId, workspaceId, fileBuffer) => {
  await assertLogoOwner(userId, workspaceId);
  const processed = await workspaceLogoImageService.processLogo(fileBuffer);
  const upload = await cloudinaryService.uploadImage(processed.buffer, { format: "webp" });
  if (!upload?.secure_url || !upload?.public_id) {
    await mediaCleanup.discardUpload(upload?.public_id);
    throw new ApiError(502, "Workspace logo upload failed.");
  }
  try {
    return await saveWorkspaceLogo(userId, workspaceId, upload);
  } catch (error) {
    if (!error.hasErrorLabel?.("UnknownTransactionCommitResult")) {
      await mediaCleanup.discardUpload(upload.public_id);
    }
    throw error;
  }
};

const removeWorkspaceLogo = (userId, workspaceId) => saveWorkspaceLogo(userId, workspaceId, null);

const expireWorkspaceInvitations = async () => {
  const result = await workspaceInvitationRepository.updateMany(
    {
      status: "pending",
      expiresAt: { $lte: new Date() },
    },
    {
      $set: { status: "expired" },
    },
  );

  return result.modifiedCount;
};

const workspaceService = {
  createWorkspace,
  getUserWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  inviteMember,
  acceptInvitation,
  rejectInvitation,
  getMyPendingInvitations,
  getWorkspaceMembers,
  updateMemberRole,
  removeMember,
  leaveWorkspace,
  getWorkspaceOverview,
  getMyWorkspaceMembership,
  transferWorkspaceOwnership,
  expireWorkspaceInvitations,
  uploadWorkspaceLogo,
  removeWorkspaceLogo,
};

export default workspaceService;
