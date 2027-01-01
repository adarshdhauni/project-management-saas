import crypto from "crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import env from "../config/env.js";
import sessionRepository from "../repositories/session.repository.js";
import userRepository from "../repositories/user.repository.js";
import emailService from "../services/email.service.js";
import ApiError from "../utils/api-error.utils.js";
import { hashToken } from "../utils/hash-refresh-token.utils.js";

const generateTokens = async (user) => {
  const sessionId = new mongoose.Types.ObjectId();

  const accessToken = user.generateAccessToken(sessionId);
  const refreshToken = user.generateRefreshToken(sessionId);

  const decodedToken = jwt.decode(refreshToken);

  if (!decodedToken?.exp) {
    throw new ApiError(500, "Unable to determine refresh token expiration.");
  }

  await sessionRepository.createSession({
    _id: sessionId,
    user: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(decodedToken.exp * 1000),
  });

  return { accessToken, refreshToken };
};

const register = async (userData) => {
  const userExists = await userRepository.findUserByEmail(userData.email);

  if (userExists) {
    throw new ApiError(409, "User already exists.");
  }

  const user = await userRepository.createUser(userData);

  const { accessToken, refreshToken } = await generateTokens(user);

  return {
    user,
    accessToken,
    refreshToken,
  };
};

const login = async (userData) => {
  const user = await userRepository.findUserByEmailWithPassword(userData.email);

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isMatch = await user.comparePassword(userData.password);

  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const { accessToken, refreshToken } = await generateTokens(user);

  return {
    user,
    accessToken,
    refreshToken,
  };
};

const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Invalid refresh token.");
  }

  let decoded;

  try {
    decoded = jwt.verify(incomingRefreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, "Invalid refresh token.");
  }

  if (
    typeof decoded !== "object" ||
    !mongoose.isValidObjectId(decoded.sub) ||
    !mongoose.isValidObjectId(decoded.sid)
  ) {
    throw new ApiError(401, "Invalid refresh token.");
  }

  const user = await userRepository.findUserById(decoded.sub);

  if (!user) {
    throw new ApiError(401, "Invalid refresh token.");
  }

  const accessToken = user.generateAccessToken(decoded.sid);
  const refreshToken = user.generateRefreshToken(decoded.sid);

  const decodedNewToken = jwt.decode(refreshToken);

  if (!decodedNewToken?.exp) {
    throw new ApiError(500, "Unable to determine refresh token expiration.");
  }

  const updatedSession = await sessionRepository.rotateSession({
    sessionId: decoded.sid,
    userId: user._id,
    currentRefreshTokenHash: hashToken(incomingRefreshToken),
    newRefreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(decodedNewToken.exp * 1000),
  });

  if (!updatedSession) {
    throw new ApiError(401, "Invalid refresh token.");
  }

  return {
    user,
    accessToken,
    refreshToken,
  };
};

const getCurrentUser = async (user) => {
  return user;
};

const logout = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    return;
  }

  let decoded;

  try {
    decoded = jwt.verify(incomingRefreshToken, env.JWT_REFRESH_SECRET);

    if (
      typeof decoded !== "object" ||
      !mongoose.isValidObjectId(decoded.sub) ||
      !mongoose.isValidObjectId(decoded.sid)
    ) {
      return;
    }
  } catch {
    return;
  }

  await sessionRepository.revokeSession(decoded.sid, decoded.sub, hashToken(incomingRefreshToken));
};

const forgotPassword = async (userData) => {
  const user = await userRepository.findUserByEmail(userData.email);

  if (!user) {
    return;
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);

  await userRepository.updatePasswordResetToken(
    user._id,
    hashedToken,
    passwordResetExpires,
  );

  const resetUrl = `${env.CLIENT_URL}/auth/reset-password/${resetToken}`;

  try {
    await emailService.sendPasswordResetEmail({ email: user.email, resetUrl });
  } catch {
    // Keep the response identical for existing and unknown accounts.
    console.error("Password reset email delivery failed.");
  }
};

const resetPassword = async (userData) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(userData.token)
    .digest("hex");

  const mongoSession = await mongoose.startSession();

  try {
    await mongoSession.withTransaction(async () => {
      const user = await userRepository.findUserByPasswordResetToken(
        hashedToken,
        { session: mongoSession },
      );

      if (!user) {
        throw new ApiError(400, "Invalid or expired password reset token.");
      }

      user.password = userData.password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;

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

const authService = {
  register,
  login,
  refreshAccessToken,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
};

export default authService;
