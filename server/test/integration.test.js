import "./test-env.js";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

import sharp from "sharp";

const uri = process.env.TEST_MONGODB_URI;

test("isolated replica-set API workflows", { skip: !uri }, async (t) => {
  const parsed = new URL(uri);
  assert.equal(parsed.protocol, "mongodb:");
  assert.ok(["localhost", "127.0.0.1"].includes(parsed.hostname), "Use a local test replica set");
  assert.equal(parsed.username, "");
  assert.equal(parsed.password, "");

  const { default: mongoose } = await import("mongoose");
  const { default: app } = await import("../src/app.js");
  const { default: WorkspaceMember } = await import("../src/models/workspace-member.model.js");
  const { default: Workspace } = await import("../src/models/workspace.model.js");
  const { default: emailService } = await import("../src/services/email.service.js");
  let resetUrl;
  let verifyUrl;
  t.mock.method(emailService, "sendPasswordResetEmail", async (data) => { resetUrl = data.resetUrl; });
  t.mock.method(emailService, "sendEmailVerification", async (data) => { verifyUrl = data.url; });
  const dbName = "taskflow_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  t.after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  assert.ok(hello.setName, "Transactions require a local MongoDB replica set");
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const request = (path, method = "GET", body, cookie = "") => fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Taskflow-Request": "1", Cookie: cookie },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const cookies = (response) => response.headers.getSetCookie().map((v) => v.split(";")[0]).join("; ");
  const register = async (name, email) => {
    const response = await request("/auth/register", "POST", { name, email, password: "ExamplePassword123!" });
    assert.equal(response.status, 201);
    return { cookie: cookies(response), user: (await response.json()).data.user };
  };
  const owner = await register("Owner User", "owner@example.test");
  const member = await register("Member User", "member@example.test");
  const invitee = await register("Invited User", "invitee@example.test");
  const refresh = await Promise.all([
    request("/auth/refresh-token", "POST", undefined, owner.cookie),
    request("/auth/refresh-token", "POST", undefined, owner.cookie),
  ]);
  assert.deepEqual(refresh.map((r) => r.status).sort(), [200, 401]);
  const rotated = cookies(refresh.find((r) => r.status === 200));
  assert.equal((await request("/auth/refresh-token", "POST", undefined, owner.cookie)).status, 401);
  const workspaceResponse = await request("/workspaces", "POST", { name: "Test Workspace" }, rotated);
  assert.equal(workspaceResponse.status, 201);
  const workspace = (await workspaceResponse.json()).data;
  assert.equal((await request("/workspaces/invitations", "GET", undefined, rotated)).status, 200);
  assert.equal((await request(`/workspaces/${workspace._id}/transfer-ownership`, "PATCH", {
    memberId: String(new mongoose.Types.ObjectId()),
  }, rotated)).status, 404);
  const membership = await WorkspaceMember.create({ workspace: workspace._id, user: member.user._id, role: "member" });
  const { default: activityService } = await import("../src/services/activity.service.js");
  const failure = t.mock.method(activityService, "createActivity", async () => {
    throw new Error("Injected transaction failure");
  });
  assert.equal((await request(`/workspaces/${workspace._id}/transfer-ownership`, "PATCH", {
    memberId: membership._id,
  }, rotated)).status, 500);
  failure.mock.restore();
  assert.equal(String((await Workspace.findById(workspace._id)).owner), owner.user._id);
  assert.equal((await WorkspaceMember.findById(membership._id)).role, "member");
  assert.equal((await request(`/workspaces/${workspace._id}/transfer-ownership`, "PATCH", { memberId: membership._id }, rotated)).status, 200);
  assert.equal(String((await Workspace.findById(workspace._id)).owner), member.user._id);
  assert.equal((await request(`/workspaces/${workspace._id}`, "DELETE", undefined, rotated)).status, 403);
  assert.equal((await request(`/workspaces/${workspace._id}/invite`, "POST", {
    email: "invitee@example.test",
  }, rotated)).status, 403);
  const invitationResponse = await request(`/workspaces/${workspace._id}/invite`, "POST", {
    email: "invitee@example.test", role: "member",
  }, member.cookie);
  assert.equal(invitationResponse.status, 201);
  const invitation = (await invitationResponse.json()).data;
  const pending = await request("/workspaces/invitations", "GET", undefined, invitee.cookie);
  assert.equal((await pending.json()).data[0]._id, invitation._id);
  assert.equal((await request(`/workspaces/invitations/${invitation._id}/accept`, "POST", undefined, rotated)).status, 403);
  assert.equal((await request(`/workspaces/invitations/${invitation._id}/accept`, "POST", undefined, invitee.cookie)).status, 200);
  assert.equal((await request("/tasks/not-an-id", "GET", undefined, member.cookie)).status, 400);
  const { default: cloudinary } = await import("../src/services/cloudinary.service.js");
  let imageId = 0;
  t.mock.method(cloudinary, "uploadImage", async () => ({
    public_id: `test-image-${++imageId}`, secure_url: `https://example.test/image-${imageId}.webp`,
  }));
  const png = await sharp({ create: {
    width: 12, height: 12, channels: 3, background: "#336699",
  } }).png().toBuffer();
  const upload = (path, field, cookie) => {
    const form = new FormData();
    form.append(field, new Blob([png], { type: "image/png" }), "test.png");
    return fetch(base + path, {
      method: "PATCH", headers: { Cookie: cookie, "X-Taskflow-Request": "1" }, body: form,
    });
  };
  assert.equal((await upload("/users/avatar", "avatar", member.cookie)).status, 200);
  assert.equal((await request("/users/avatar", "DELETE", undefined, member.cookie)).status, 200);
  assert.equal((await upload(`/workspaces/${workspace._id}/logo`, "logo", rotated)).status, 403);
  assert.equal((await upload(`/workspaces/${workspace._id}/logo`, "logo", member.cookie)).status, 200);
  assert.equal((await request(`/workspaces/${workspace._id}/logo`, "DELETE", undefined, member.cookie)).status, 200);
  assert.equal(await mongoose.models.MediaCleanup.countDocuments(), 2);
  const projectResponse = await request(`/workspaces/${workspace._id}/projects`, "POST", { name: "Test Project" }, member.cookie);
  assert.equal(projectResponse.status, 201);
  const project = (await projectResponse.json()).data;
  const taskResponse = await request(`/projects/${project._id}/tasks`, "POST", {
    title: "Test task", description: "Initial description", assignee: member.user._id, dueDate: "2030-01-01",
  }, member.cookie);
  assert.equal(taskResponse.status, 201);
  const task = (await taskResponse.json()).data;
  assert.equal((await request(`/tasks/${task._id}`, "PATCH", {
    description: "", assignee: null, dueDate: null,
  }, member.cookie)).status, 200);
  const clearedTask = await mongoose.models.Task.findById(task._id);
  assert.equal(clearedTask.description, "");
  assert.equal(clearedTask.assignee, null);
  assert.equal(clearedTask.dueDate, null);
  const secondResponse = await request(`/projects/${project._id}/tasks`, "POST", { title: "Second task" }, member.cookie);
  assert.equal(secondResponse.status, 201);
  const second = (await secondResponse.json()).data;
  assert.equal((await request(`/tasks/${second._id}/position`, "PATCH", {
    beforeTaskId: task._id,
  }, rotated)).status, 200);
  const storedFirst = await mongoose.models.Task.findById(second._id);
  const storedSecond = await mongoose.models.Task.findById(task._id);
  assert.ok(storedFirst.position < storedSecond.position);
  assert.equal((await request(`/tasks/${task._id}/position`, "PATCH", {
    beforeTaskId: task._id,
  }, invitee.cookie)).status, 400);
  const concurrentCreates = await Promise.all([
    request(`/projects/${project._id}/tasks`, "POST", { title: "Concurrent task A" }, invitee.cookie),
    request(`/projects/${project._id}/tasks`, "POST", { title: "Concurrent task B" }, invitee.cookie),
  ]);
  assert.deepEqual(concurrentCreates.map((response) => response.status), [201, 201]);
  const moves = await Promise.all([
    request(`/tasks/${second._id}/position`, "PATCH", { beforeTaskId: null }, invitee.cookie),
    request(`/tasks/${task._id}/position`, "PATCH", { beforeTaskId: null }, invitee.cookie),
  ]);
  assert.ok(moves.every((response) => [200, 400].includes(response.status)));
  assert.ok(moves.some((response) => response.status === 200));
  const positions = await mongoose.models.Task.find({ project: project._id }).distinct("position");
  assert.equal(positions.length, 4);
  const commentResponse = await request(`/tasks/${second._id}/comments`, "POST", { content: "Initial comment" }, invitee.cookie);
  assert.equal(commentResponse.status, 201);
  const comment = (await commentResponse.json()).data;
  assert.equal((await request(`/comments/${comment._id}`, "PATCH", { content: "Edited comment" }, member.cookie)).status, 403);
  assert.equal((await request(`/comments/${comment._id}`, "PATCH", { content: "Edited comment" }, invitee.cookie)).status, 200);
  assert.equal((await request(`/tasks/${second._id}`, "DELETE", undefined, invitee.cookie)).status, 200);
  assert.equal(await mongoose.models.Comment.countDocuments({ task: second._id }), 0);
  assert.equal((await request(`/tasks/${task._id}`, "PATCH", { title: "Edited by another member" }, invitee.cookie)).status, 200);
  assert.equal((await request(`/projects/${project._id}/archive`, "PATCH", undefined, member.cookie)).status, 200);
  assert.equal((await request(`/tasks/${task._id}`, "PATCH", { title: "Blocked edit" }, rotated)).status, 403);
  assert.equal((await request("/auth/logout", "POST", undefined, rotated)).status, 200);
  assert.equal((await request("/auth/refresh-token", "POST", undefined, rotated)).status, 401);
  assert.equal((await request("/auth/me", "GET", undefined, rotated)).status, 401);
  assert.equal((await request("/auth/login", "POST", { email: "owner@example.test", password: "WrongPassword123!" })).status, 401);
  const login = await request("/auth/login", "POST", { email: "owner@example.test", password: "ExamplePassword123!" });
  assert.equal(login.status, 200);
  const fresh = cookies(login);
  assert.equal((await request("/users/me", "PATCH", {
    email: "new-owner@example.test", currentPassword: "ExamplePassword123!",
  }, fresh)).status, 200);
  const verifyToken = verifyUrl.split("/").at(-1);
  assert.equal((await request("/users/verify-email", "POST", { token: verifyToken })).status, 200);
  assert.equal((await request("/users/verify-email", "POST", { token: verifyToken })).status, 400);
  assert.equal((await request("/auth/me", "GET", undefined, fresh)).status, 401);
  assert.equal((await request("/auth/forgot-password", "POST", { email: "new-owner@example.test" })).status, 200);
  const resetToken = resetUrl.split("/").at(-1);
  assert.equal((await request("/auth/reset-password", "POST", { token: resetToken, password: "NewPassword123!" })).status, 200);
  assert.equal((await request("/auth/reset-password", "POST", { token: resetToken, password: "NewPassword123!" })).status, 400);
  const newLogin = await request("/auth/login", "POST", { email: "new-owner@example.test", password: "NewPassword123!" });
  assert.equal(newLogin.status, 200);
  const newCookie = cookies(newLogin);
  assert.equal((await request("/users/change-password", "PATCH", {
    oldPassword: "NewPassword123!", newPassword: "ChangedPassword123!",
  }, newCookie)).status, 200);
  assert.equal((await request("/auth/me", "GET", undefined, newCookie)).status, 401);
  assert.equal((await request(`/projects/${project._id}`, "DELETE", undefined, member.cookie)).status, 200);
  assert.equal(await mongoose.models.Task.countDocuments({ project: project._id }), 0);
  assert.equal((await request(`/workspaces/${workspace._id}`, "DELETE", undefined, member.cookie)).status, 200);
  for (const model of ["WorkspaceMember", "WorkspaceInvitation", "Notification", "Activity", "Project"]) {
    assert.equal(await mongoose.models[model].countDocuments({ workspace: workspace._id }), 0);
  }
});
