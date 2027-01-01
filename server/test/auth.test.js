import "./test-env.js";

import assert from "node:assert/strict";
import { test } from "node:test";

import jwt from "jsonwebtoken";

const { default: User } = await import("../src/models/user.model.js");
const { default: auth } = await import("../src/services/auth.service.js");
const { default: users } = await import("../src/repositories/user.repository.js");
const { default: sessions } = await import("../src/repositories/session.repository.js");
const { hashToken } = await import("../src/utils/hash-refresh-token.utils.js");

test("rotation accepts one token and rejects replay and invalid tokens", async (t) => {
  const user = new User({ name: "Test User", email: "test@example.com" });
  const sid = "0123456789abcdef01234567";
  const oldToken = user.generateRefreshToken(sid);
  let storedHash = hashToken(oldToken);
  t.mock.method(users, "findUserById", async () => user);
  t.mock.method(sessions, "rotateSession", async ({ currentRefreshTokenHash, newRefreshTokenHash }) => {
    if (currentRefreshTokenHash !== storedHash) return null;
    storedHash = newRefreshTokenHash;
    return { _id: sid };
  });
  const results = await Promise.allSettled([
    auth.refreshAccessToken(oldToken),
    auth.refreshAccessToken(oldToken),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const rotated = results.find((r) => r.status === "fulfilled").value;
  assert.equal(jwt.decode(rotated.accessToken).sid, sid);
  await assert.rejects(auth.refreshAccessToken(oldToken), { statusCode: 401 });
  await assert.rejects(auth.refreshAccessToken("invalid"), { statusCode: 401 });
  const expired = jwt.sign({ sub: String(user._id), sid }, process.env.JWT_REFRESH_SECRET, { expiresIn: -1 });
  await assert.rejects(auth.refreshAccessToken(expired), { statusCode: 401 });
});
