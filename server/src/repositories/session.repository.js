import Session from "../models/session.model.js";

const createSession = (sessionData) => {
  return Session.create(sessionData);
};

const rotateSession = async ({
  sessionId,
  userId,
  currentRefreshTokenHash,
  newRefreshTokenHash,
  expiresAt,
}) => {
  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      user: userId,
      refreshTokenHash: currentRefreshTokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        refreshTokenHash: newRefreshTokenHash,
        expiresAt,
        lastUsedAt: new Date(),
      },
    },
    { new: true },
  );
};

const revokeSession = async (sessionId, userId) => {
  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      user: userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    { new: true },
  );
};

const revokeAllUserSessions = async (userId, options = {}) => {
  return Session.updateMany(
    {
      user: userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    options,
  );
};

const sessionRepository = {
  createSession,
  rotateSession,
  revokeSession,
  revokeAllUserSessions,
};

export default sessionRepository;
