import mongoose from "mongoose";
import slugify from "slugify";

import activityRepository from "../repositories/activity.repository.js";
import commentRepository from "../repositories/comment.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import userRepository from "../repositories/user.repository.js";
import workspaceRepository from "../repositories/workspace.repository.js";
import workspaceInvitationRepository from "../repositories/workspace-invitation.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import ApiError from "../utils/api-error.utils.js";
import activityService from "./activity.service.js";
import cloudinaryService from "./cloudinary.service.js";
import workspaceLogoImageService from "./logo-image.service.js";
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

const updateWorkspace = async (userId, workspaceId, updateData) => {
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

  if (membership.role !== "owner") {
    throw new ApiError(
      403,
      "Only the workspace owner can update this workspace.",
    );
  }

  if (updateData.name && updateData.name !== workspace.name) {
    const slug = slugify(updateData.name, {
      lower: true,
      strict: true,
      trim: true,
    });

    const slugExists = await workspaceRepository.findBySlug(slug);

    if (slugExists) {
      throw new ApiError(409, "Workspace with this name already exists.");
    }

    updateData.slug = slug;
  }

  const changes = {};

  for (const [key, value] of Object.entries(updateData)) {
    if (value === undefined) {
      continue;
    }

    if (workspace[key]?.toString() !== value?.toString()) {
      changes[key] = {
        from: workspace[key],
        to: value,
      };
    }
  }

  if (Object.keys(changes).length === 0) {
    throw new ApiError(400, "No changes provided.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const updatedWorkspace = await workspaceRepository.updateById(
      workspaceId,
      updateData,
      { session },
    );

    await activityService.createActivity(
      {
        workspaceId: workspace._id,
        userId,
        action: "workspace.updated",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          workspaceId: workspace._id,
          changes,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return updatedWorkspace;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const deleteWorkspace = async (userId, workspaceId) => {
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

  if (membership.role !== "owner") {
    throw new ApiError(
      403,
      "Only the workspace owner can delete this workspace.",
    );
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const projects = await projectRepository.findIdsByWorkspace(workspaceId, {
      session,
    });

    const projectIds = projects.map((project) => project._id);

    const tasks = await taskRepository.findIdsByProjects(projectIds, {
      session,
    });

    const taskIds = tasks.map((task) => task._id);

    await commentRepository.deleteByTaskIds(taskIds, { session });

    await taskRepository.deleteByProjectIds(projectIds, { session });

    await projectRepository.deleteByWorkspace(workspaceId, { session });

    await activityRepository.deleteAllByWorkspace(workspaceId, { session });

    await workspaceInvitationRepository.deleteAllPendingByWorkspace(
      workspaceId,
      { session },
    );

    await workspaceMemberRepository.deleteAllByWorkspace(workspaceId, {
      session,
    });

    const deletedWorkspace = await workspaceRepository.deleteById(workspaceId, {
      session,
    });

    if (!deletedWorkspace) {
      throw new ApiError(404, "Workspace not found.");
    }

    await session.commitTransaction();

    return;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const inviteMember = async (userId, workspaceId, inviteData) => {
  const { email, role } = inviteData;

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

  if (membership.role !== "owner") {
    throw new ApiError(403, "Only the workspace owner can invite members.");
  }

  const user = await userRepository.findUserByEmail(email);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user._id.equals(userId)) {
    throw new ApiError(400, "You cannot invite yourself.");
  }

  const isMember = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    user._id,
  );

  if (isMember) {
    throw new ApiError(409, "User is already a member.");
  }

  const isPending =
    await workspaceInvitationRepository.findPendingByWorkspaceAndEmail(
      workspaceId,
      email,
    );

  if (isPending) {
    throw new ApiError(
      409,
      "A pending invitation already exists for this user.",
    );
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const invitation = await workspaceInvitationRepository.create(
      {
        workspace: workspaceId,
        invitedBy: userId,
        email,
        role,
      },
      { session },
    );

    await activityService.createActivity(
      {
        workspaceId: workspace._id,
        userId,
        action: "member.invited",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          email,
          role,
          workspaceId: workspace._id,
        },
      },
      { session },
    );

    await notificationService.createNotification(
      {
        recipient: user._id,
        actor: userId,
        workspace: workspace._id,
        type: "workspace.invited",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          workspaceName: workspace.name,
          role,
          invitationId: invitation._id,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return invitation;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const acceptInvitation = async (userId, invitationId) => {
  const invitation = await workspaceInvitationRepository.findById(invitationId);

  if (!invitation) {
    throw new ApiError(404, "Invitation does not exist.");
  }

  if (invitation.status !== "pending") {
    throw new ApiError(409, "This invitation has already been processed.");
  }

  if (invitation.expiresAt <= new Date()) {
    await workspaceInvitationRepository.expireIfPendingAndExpired(invitationId);

    throw new ApiError(410, "This invitation has expired.");
  }

  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (invitation.email !== user.email) {
    throw new ApiError(403, "This invitation does not belong to you.");
  }

  const isMember = await workspaceMemberRepository.findByWorkspaceAndUser(
    invitation.workspace,
    userId,
  );

  if (isMember) {
    throw new ApiError(409, "User is already a member.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const workspace = await workspaceRepository.findById(invitation.workspace, {
      session,
    });

    if (!workspace) {
      throw new ApiError(404, "The workspace no longer exists.");
    }

    const updatedInvitation =
      await workspaceInvitationRepository.updatePendingById(
        invitationId,
        { $set: { status: "accepted" } },
        { session },
      );

    if (!updatedInvitation) {
      throw new ApiError(
        409,
        "This invitation is no longer pending or has expired.",
      );
    }

    const workspaceMember = await workspaceMemberRepository.create(
      {
        workspace: invitation.workspace,
        user: userId,
        role: invitation.role,
        invitedBy: invitation.invitedBy,
      },
      { session },
    );

    await activityService.createActivity(
      {
        workspaceId: invitation.workspace,
        userId,
        action: "member.joined",
        entityType: "WorkspaceMember",
        entityId: workspaceMember._id,
        metadata: {
          workspaceId: invitation.workspace,
          workspaceName: workspace.name,
          role: workspaceMember.role,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return workspaceMember;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    if (error.code === 11000) {
      throw new ApiError(409, "User is already a member.");
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const rejectInvitation = async (userId, invitationId) => {
  const invitation = await workspaceInvitationRepository.findById(invitationId);

  if (!invitation) {
    throw new ApiError(404, "Invitation does not exist.");
  }

  if (invitation.status !== "pending") {
    throw new ApiError(409, "This invitation has already been processed.");
  }

  if (invitation.expiresAt <= new Date()) {
    await workspaceInvitationRepository.expireIfPendingAndExpired(invitationId);

    throw new ApiError(410, "This invitation has expired.");
  }

  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (invitation.email !== user.email) {
    throw new ApiError(403, "This invitation does not belong to you.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const workspace = await workspaceRepository.findById(invitation.workspace, {
      session,
    });

    if (!workspace) {
      throw new ApiError(404, "The workspace no longer exists.");
    }

    const updatedInvitation =
      await workspaceInvitationRepository.updatePendingById(
        invitationId,
        { $set: { status: "rejected" } },
        { session },
      );

    if (!updatedInvitation) {
      throw new ApiError(
        409,
        "This invitation is no longer pending or has expired.",
      );
    }

    await activityService.createActivity(
      {
        workspaceId: invitation.workspace,
        userId,
        action: "member.invitation_rejected",
        entityType: "Workspace",
        entityId: invitation.workspace,
        metadata: {
          workspaceId: invitation.workspace,
          workspaceName: workspace.name,
          email: invitation.email,
          role: invitation.role,
        },
      },
      { session },
    );

    await session.commitTransaction();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    if (error.code === 11000) {
      throw new ApiError(409, "User is already a member.");
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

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

const updateMemberRole = async (userId, workspaceId, memberId, role) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const requesterMembership =
    await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId);

  if (!requesterMembership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (requesterMembership.role !== "owner") {
    throw new ApiError(
      403,
      "Only the workspace owner can update member roles.",
    );
  }

  const targetMember = await workspaceMemberRepository.findById(memberId);

  if (!targetMember) {
    throw new ApiError(404, "Member not found.");
  }

  if (!targetMember.workspace.equals(workspaceId)) {
    throw new ApiError(400, "Member does not belong to this workspace.");
  }

  if (targetMember.role === "owner") {
    throw new ApiError(409, "Owner role cannot be modified.");
  }

  if (targetMember.role === role) {
    throw new ApiError(409, "Member already has this role.");
  }

  const previousRole = targetMember.role;

  const member = await userRepository.findUserById(targetMember.user);

  if (!member) {
    throw new ApiError(404, "User not found.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const updatedMember = await workspaceMemberRepository.updateById(
      memberId,
      {
        role,
      },
      { session },
    );

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "member.role_changed",
        entityType: "WorkspaceMember",
        entityId: targetMember._id,
        metadata: {
          workspaceId: workspace._id,
          workspaceName: workspace.name,
          memberName: member.name,
          previousRole,
          newRole: role,
        },
      },
      { session },
    );

    await notificationService.createNotification(
      {
        recipient: targetMember.user,
        actor: userId,
        workspace: workspaceId,
        type: "member.role_changed",
        entityType: "WorkspaceMember",
        entityId: targetMember._id,
        metadata: {
          workspaceName: workspace.name,
          previousRole,
          newRole: role,
        },
      },
      { session },
    );

    await session.commitTransaction();

    return updatedMember;
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const removeMember = async (userId, workspaceId, memberId) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const requesterMembership =
    await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId);

  if (!requesterMembership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (
    requesterMembership.role !== "owner" &&
    requesterMembership.role !== "admin"
  ) {
    throw new ApiError(
      403,
      "Only workspace owners and admins can remove members.",
    );
  }

  const targetMember = await workspaceMemberRepository.findById(memberId);

  if (!targetMember) {
    throw new ApiError(404, "Member not found.");
  }

  if (!targetMember.workspace.equals(workspaceId)) {
    throw new ApiError(400, "Member does not belong to this workspace.");
  }

  if (targetMember.role === "owner") {
    throw new ApiError(409, "Owner cannot be removed.");
  }

  if (requesterMembership.role === "admin" && targetMember.role === "admin") {
    throw new ApiError(403, "Admins cannot remove other admins.");
  }

  if (targetMember.user.equals(userId)) {
    throw new ApiError(409, "You cannot remove yourself from the workspace.");
  }

  const member = await userRepository.findUserById(targetMember.user);

  if (!member) {
    throw new ApiError(404, "User not found.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    await workspaceMemberRepository.deleteById(memberId, { session });

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "member.removed",
        entityType: "WorkspaceMember",
        entityId: targetMember._id,
        metadata: {
          workspaceId,
          workspaceName: workspace.name,
          memberName: member.name,
          role: targetMember.role,
        },
      },
      { session },
    );

    await notificationService.createNotification(
      {
        recipient: targetMember.user,
        actor: userId,
        workspace: workspaceId,
        type: "member.removed",
        entityType: "WorkspaceMember",
        entityId: targetMember._id,
        metadata: {
          workspaceName: workspace.name,
        },
      },
      { session },
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

const leaveWorkspace = async (userId, workspaceId) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const membership = await workspaceMemberRepository.findByWorkspaceAndUser(
    workspaceId,
    userId,
  );

  if (!membership) {
    throw new ApiError(403, "You are not a member of this workspace.");
  }

  if (membership.role === "owner") {
    throw new ApiError(
      409,
      "Workspace owner cannot leave the workspace. Transfer ownership or delete the workspace instead.",
    );
  }

  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    await workspaceMemberRepository.deleteById(membership._id, { session });

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "member.left",
        entityType: "WorkspaceMember",
        entityId: membership._id,
        metadata: {
          workspaceId,
          workspaceName: workspace.name,
          memberName: user.name,
          role: membership.role,
        },
      },
      { session },
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};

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
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const requesterMembership =
    await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId);

  if (!requesterMembership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (requesterMembership.role !== "owner") {
    throw new ApiError(403, "Only the workspace owner can transfer ownership.");
  }

  const targetMember = await workspaceMemberRepository.findById(memberId);

  if (!targetMember) {
    throw new ApiError(404, "Member not found.");
  }

  if (!targetMember.workspace.equals(workspaceId)) {
    throw new ApiError(400, "Member does not belong to this workspace.");
  }

  if (targetMember._id.equals(requesterMembership._id)) {
    throw new ApiError(409, "You already own this workspace.");
  }

  if (targetMember.role === "owner") {
    throw new ApiError(
      409,
      "The selected member is already the workspace owner.",
    );
  }

  const newOwner = await userRepository.findUserById(targetMember.user);

  if (!newOwner) {
    throw new ApiError(404, "User not found.");
  }

  const previousOwner = await userRepository.findUserById(
    requesterMembership.user,
  );

  if (!previousOwner) {
    throw new ApiError(404, "Current owner not found.");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    await workspaceMemberRepository.updateById(
      requesterMembership._id,
      { role: "admin" },
      { session },
    );

    await workspaceMemberRepository.updateById(
      targetMember._id,
      { role: "owner" },
      { session },
    );

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "workspace.ownership_transferred",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          workspaceId: workspace._id,
          previousOwnerName: previousOwner.name,
          newOwnerName: newOwner.name,
        },
      },
      { session },
    );

    await notificationService.createNotification(
      {
        recipient: requesterMembership.user,
        actor: userId,
        workspace: workspaceId,
        type: "member.role_changed",
        entityType: "WorkspaceMember",
        entityId: requesterMembership._id,
        metadata: {
          previousRole: "owner",
          newRole: "admin",
          workspaceName: workspace.name,
        },
      },
      { session },
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

const uploadWorkspaceLogo = async (userId, workspaceId, fileBuffer) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const requesterMembership =
    await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId);

  if (!requesterMembership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (requesterMembership.role !== "owner") {
    throw new ApiError(403, "Only the workspace owner can manage its logo.");
  }

  const processedImage =
    await workspaceLogoImageService.processLogo(fileBuffer);

  const uploadResult = await cloudinaryService.uploadImage(
    processedImage.buffer,
    { format: "webp" },
  );

  if (!uploadResult?.secure_url || !uploadResult?.public_id) {
    if (uploadResult?.public_id) {
      try {
        await cloudinaryService.deleteImage(uploadResult.public_id);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up incomplete workspace logo upload:",
          cleanupError,
        );
      }
    }

    throw new ApiError(502, "Workspace logo upload failed.");
  }

  const oldPublicId = workspace.logoPublicId;
  const session = await mongoose.startSession();

  let updatedWorkspace;

  try {
    session.startTransaction();

    updatedWorkspace = await workspaceRepository.updateWorkspace(
      workspaceId,
      {
        logo: uploadResult.secure_url,
        logoPublicId: uploadResult.public_id,
      },
      { session },
    );

    if (!updatedWorkspace) {
      throw new ApiError(404, "Workspace does not exist.");
    }

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "workspace.logo_updated",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          workspaceId: workspace._id,
          workspaceName: workspace.name,
        },
      },
      { session },
    );

    const workspaceMembers =
      await workspaceMemberRepository.findAllByWorkspaceId(workspaceId, {
        session,
      });

    const recipients = workspaceMembers.filter(
      (member) => !member.user.equals(userId),
    );

    await Promise.all(
      recipients.map((member) =>
        notificationService.createNotification(
          {
            recipient: member.user,
            actor: userId,
            workspace: workspaceId,
            type: "workspace.logo_updated",
            entityType: "Workspace",
            entityId: workspace._id,
            metadata: {
              workspaceName: workspace.name,
            },
          },
          { session },
        ),
      ),
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();

    try {
      await cloudinaryService.deleteImage(uploadResult.public_id);
    } catch (cleanupError) {
      console.error(
        "Failed to clean up workspace logo after transaction failure:",
        cleanupError,
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }

  if (oldPublicId && oldPublicId !== uploadResult.public_id) {
    try {
      const deletionResult = await cloudinaryService.deleteImage(oldPublicId);

      if (
        deletionResult.result !== "ok" &&
        deletionResult.result !== "not found"
      ) {
        console.error(
          "Previous workspace logo cleanup was unsuccessful:",
          deletionResult,
        );
      }
    } catch (cleanupError) {
      console.error("Failed to delete previous workspace logo:", cleanupError);
    }
  }

  return updatedWorkspace;
};

const removeWorkspaceLogo = async (userId, workspaceId) => {
  const workspace = await workspaceRepository.findById(workspaceId);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found.");
  }

  const requesterMembership =
    await workspaceMemberRepository.findByWorkspaceAndUser(workspaceId, userId);

  if (!requesterMembership) {
    throw new ApiError(403, "You do not have access to this workspace.");
  }

  if (requesterMembership.role !== "owner") {
    throw new ApiError(403, "Only the workspace owner can manage its logo.");
  }

  if (!workspace.logo && !workspace.logoPublicId) {
    return workspace;
  }

  const oldPublicId = workspace.logoPublicId;
  const session = await mongoose.startSession();

  let updatedWorkspace;

  try {
    session.startTransaction();

    updatedWorkspace = await workspaceRepository.updateWorkspace(
      workspaceId,
      {
        logo: null,
        logoPublicId: null,
      },
      { session },
    );

    if (!updatedWorkspace) {
      throw new ApiError(404, "Workspace does not exist.");
    }

    await activityService.createActivity(
      {
        workspaceId,
        userId,
        action: "workspace.logo_removed",
        entityType: "Workspace",
        entityId: workspace._id,
        metadata: {
          workspaceId: workspace._id,
          workspaceName: workspace.name,
        },
      },
      { session },
    );

    const workspaceMembers =
      await workspaceMemberRepository.findAllByWorkspaceId(workspaceId, {
        session,
      });

    const recipients = workspaceMembers.filter(
      (member) => !member.user.equals(userId),
    );

    await Promise.all(
      recipients.map((member) =>
        notificationService.createNotification(
          {
            recipient: member.user,
            actor: userId,
            workspace: workspaceId,
            type: "workspace.logo_removed",
            entityType: "Workspace",
            entityId: workspace._id,
            metadata: {
              workspaceName: workspace.name,
            },
          },
          { session },
        ),
      ),
    );
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }

  if (oldPublicId) {
    try {
      const deletionResult = await cloudinaryService.deleteImage(oldPublicId);

      if (
        deletionResult.result !== "ok" &&
        deletionResult.result !== "not found"
      ) {
        console.error(
          "Previous workspace logo cleanup was unsuccessful:",
          deletionResult,
        );
      }
    } catch (cleanupError) {
      console.error("Failed to delete previous workspace logo:", cleanupError);
    }
  }

  return updatedWorkspace;
};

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
