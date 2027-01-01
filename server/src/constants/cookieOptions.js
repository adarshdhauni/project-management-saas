import ms from "ms";

import env from "../config/env.js";

export const accessTokenCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: ms(env.ACCESS_TOKEN_EXPIRES_IN),
};

export const refreshTokenCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: ms(env.REFRESH_TOKEN_EXPIRES_IN),
};
