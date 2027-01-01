import crypto from "node:crypto";

import mongoose from "mongoose";

import env from "../config/env.js";
import sessionRepository from "../repositories/session.repository.js";
import userRepository from "../repositories/user.repository.js";
import ApiError from "../utils/api-error.utils.js";
import avatarImageService from "./avatar-image.service.js";
import cloudinaryService from "./cloudinary.service.js";
import emailService from "./email.service.js";
import mediaCleanup from "./media-cleanup.service.js";

const updateUser = async (userId, updatedData) => {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User does not exist.");
  }

  const { name, email, currentPassword } = updatedData;
  if (email && email !== user.email) {
    const withPassword = await userRepository.findUserByIdWithPassword(userId);
    if (!withPassword || !currentPassword || !(await withPassword.comparePassword(currentPassword))) {
      throw new ApiError(403, "Current password is required to change your email.");
    }
    const existing = await userRepository.findUserByEmail(email);
    if (existing) throw new ApiError(409, "Email address is already in use.");

    const token = crypto.randomBytes(32).toString("hex");
    await userRepository.setPendingEmail(userId, {
      pendingEmail: email,
      emailVerificationHash: crypto.createHash("sha256").update(token).digest("hex"),
      emailVerificationExpires: new Date(Date.now() + 15 * 60 * 1000),
    });
    await emailService.sendEmailVerification({
      email, url: `${env.CLIENT_URL}/auth/verify-email/${token}`,
    });
  }
  const updatedUser = name
    ? await userRepository.updateUser(userId, { name })
    : user;

  return updatedUser;
};

const verifyEmail = async (token) => {
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const user = await userRepository.confirmPendingEmail(hash, { session });
      if (!user) throw new ApiError(400, "Invalid or expired email verification link.");
      await sessionRepository.revokeAllUserSessions(user._id, { session });
    });
  } finally {
    await session.endSession();
  }
};

const uploadAvatar = async (userId, fileBuffer) => {
  const user = await userRepository.findUserById(userId);
  if (!user) throw new ApiError(404, "User does not exist.");

  const processedImage = await avatarImageService.processAvatar(fileBuffer);
  const upload = await cloudinaryService.uploadImage(processedImage.buffer, { format: "webp" });
  if (!upload?.secure_url || !upload?.public_id) {
    if (upload?.public_id) await mediaCleanup.discardUpload(upload.public_id);
    throw new ApiError(502, "Avatar upload failed.");
  }

  let session;
  try {
    session = await mongoose.startSession();
    return await session.withTransaction(async () => {
      const current = await userRepository.findUserById(userId, { session });
      if (!current) throw new ApiError(404, "User does not exist.");
      const updated = await userRepository.updateUser(userId, {
        avatar: upload.secure_url, avatarPublicId: upload.public_id,
      }, { session });
      if (current.avatarPublicId && current.avatarPublicId !== upload.public_id) {
        await mediaCleanup.enqueue(current.avatarPublicId, session);
      }
      return updated;
    });
  } catch (error) {
    // A commit with an unknown result must be reconciled before deleting the new asset.
    if (!error.hasErrorLabel?.("UnknownTransactionCommitResult")) {
      await mediaCleanup.discardUpload(upload.public_id);
    }
    throw error;
  } finally {
    await session?.endSession();
  }
};

const removeAvatar = async (userId) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const user = await userRepository.findUserById(userId, { session });
      if (!user) throw new ApiError(404, "User does not exist.");
      if (!user.avatar && !user.avatarPublicId) return user;
      const updated = await userRepository.updateUser(userId, {
        avatar: null, avatarPublicId: null,
      }, { session });
      await mediaCleanup.enqueue(user.avatarPublicId, session);
      return updated;
    });
  } finally {
    await session.endSession();
  }
};

const changePassword = async (userId, userData) => {
  const user = await userRepository.findUserByIdWithPassword(userId);

  if (!user) {
    throw new ApiError(404, "User does not exist.");
  }

  const isMatch = await user.comparePassword(userData.oldPassword);

  if (!isMatch) {
    throw new ApiError(403, "Invalid current password.");
  }

  const mongoSession = await mongoose.startSession();

  try {
    await mongoSession.withTransaction(async () => {
      user.password = userData.newPassword;

      await user.save({ session: mongoSession });
      await userRepository.clearPasswordReset(user._id, { session: mongoSession });
      await userRepository.clearPendingEmail(user._id, { session: mongoSession });

      await sessionRepository.revokeAllUserSessions(user._id, {
        session: mongoSession,
      });
    });
  } finally {
    await mongoSession.endSession();
  }
};

const userService = {
  updateUser,
  verifyEmail,
  uploadAvatar,
  removeAvatar,
  changePassword,
};

export default userService;
