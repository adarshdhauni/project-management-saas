import "./test-env.js";

import assert from "node:assert/strict";
import { test } from "node:test";

import sharp from "sharp";

const { default: User } = await import("../src/models/user.model.js");
const { escapeRegex } = await import("../src/utils/escape-regex.utils.js");
const { default: app } = await import("../src/app.js");
const { default: jwt } = await import("jsonwebtoken");
const { default: imageProcessing } = await import("../src/services/image-processing.service.js");

test("image processing rejects invalid input and produces square WebP", async () => {
  await assert.rejects(imageProcessing.processSquareImage(Buffer.from("not an image")), { statusCode: 400 });
  const input = await sharp({ create: {
    width: 12, height: 8, channels: 3, background: "#336699",
  } }).png().toBuffer();
  const result = await imageProcessing.processSquareImage(input);
  const metadata = await sharp(result.buffer).metadata();
  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 512);
  assert.equal(metadata.height, 512);
});

test("refresh tokens issued in the same second are distinct", () => {
  const user = new User({ name: "Test User", email: "test@example.com" });
  const sessionId = "0123456789abcdef01234567";
  const first = user.generateRefreshToken(sessionId);
  const second = user.generateRefreshToken(sessionId);
  assert.notEqual(first, second);
  assert.notEqual(jwt.decode(first).jti, jwt.decode(second).jti);
  assert.equal(jwt.decode(first).sid, sessionId);
});

test("search metacharacters are treated literally", () => {
  const input = "a.*[x](y)\\$";
  const pattern = new RegExp(escapeRegex(input), "i");
  assert.ok(pattern.test(input));
  assert.equal(pattern.test("abcxy"), false);
});

test("HTTP boundary rejects cross-site forms and disallowed origins", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (headers) => fetch(`${base}/api/v1/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: "{}",
  });
  assert.equal((await post({})).status, 403);
  assert.equal((await post({ Origin: "https://untrusted.example", "X-Taskflow-Request": "1" })).status, 403);
  assert.equal((await post({ Origin: "http://localhost:5173", "X-Taskflow-Request": "1" })).status, 400);
  const preflight = await fetch(`${base}/api/v1/auth/login`, {
    method: "OPTIONS",
    headers: { Origin: "http://localhost:5173", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "x-taskflow-request" },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), "http://localhost:5173");
});

test("login rate limit rejects repeated invalid requests", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/v1/auth/login`;
  let status;
  for (let i = 0; i < 21; i++) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Taskflow-Request": "1" },
      body: "{}",
    });
    status = response.status;
    await response.arrayBuffer();
  }
  assert.equal(status, 429);
});
