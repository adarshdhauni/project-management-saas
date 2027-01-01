import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import env from "../config/env.js";
import sessionRepository from "../repositories/session.repository.js";
import userRepository from "../repositories/user.repository.js";
import ApiError from "../utils/api-error.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

export const protect = asyncHandler(async (req, res, next) => {
  const accessToken = req.cookies.accessToken;

  if (!accessToken) {
    throw new ApiError(401, "Unauthorized.");
  }

  let decoded;

  try {
    decoded = jwt.verify(accessToken, env.JWT_ACCESS_SECRET);
  } catch {
    throw new ApiError(401, "Unauthorized.");
  }

  if (typeof decoded !== "object" || !mongoose.isValidObjectId(decoded.sub) ||
      !mongoose.isValidObjectId(decoded.sid)) {
    throw new ApiError(401, "Unauthorized.");
  }

  if (!(await sessionRepository.findActiveSession(decoded.sid, decoded.sub))) {
    throw new ApiError(401, "Unauthorized.");
  }

  const user = await userRepository.findUserById(decoded.sub);

  if (!user) {
    throw new ApiError(401, "Unauthorized.");
  }

  req.user = user;

  next();
});
