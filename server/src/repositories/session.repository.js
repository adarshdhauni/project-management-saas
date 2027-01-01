import Session from "../models/session.model.js";

const createSession = (sessionData) => {
  return Session.create(sessionData);
};

const findActiveSession = (sessionId, userId) => Session.exists({
  _id: sessionId, user: userId, revokedAt: null, expiresAt: { $gt: new Date() },
});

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
    { returnDocument: "after" },
  );
};

const revokeSession = async (sessionId, userId, refreshTokenHash) => {
  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      user: userId,
      refreshTokenHash,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    { returnDocument: "after" },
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
  findActiveSession,
  createSession,
  rotateSession,
  revokeSession,
  revokeAllUserSessions,
};

export default sessionRepository;
