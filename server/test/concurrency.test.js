import "./test-env.js";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

const uri = process.env.TEST_MONGODB_URI;

const deferred = () => {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
};

const bounded = async (promise, label) => {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + " timed out")), 10000); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
};

// Hold the first transaction after its parent write. Release it only after
// the competing transaction has actually encountered a MongoDB write conflict.
const raceWithConflict = async (t, repository, methods, first, second) => {
  const locked = deferred();
  const conflict = deferred();
  const release = deferred();
  let calls = 0;
  const mocks = methods.map((method) => {
    const original = repository[method];
    return t.mock.method(repository, method, async (...args) => {
      const call = ++calls;
      try {
        const result = await original(...args);
        if (call === 1) {
          assert.ok(result, "First parent exists");
          locked.resolve();
          await release.promise;
        }
        return result;
      } catch (error) {
        if (error.code === 112 || error.hasErrorLabel?.("TransientTransactionError")) conflict.resolve();
        throw error;
      }
    });
  });
  let firstResult;
  let secondResult;
  try {
    firstResult = Promise.resolve().then(first);
    firstResult.catch(() => {});
    await bounded(locked.promise, "Parent lock");
    secondResult = Promise.resolve().then(second);
    secondResult.catch(() => {});
    await bounded(conflict.promise, "MongoDB write conflict");
  } finally {
    release.resolve();
    await Promise.allSettled([firstResult, secondResult].filter(Boolean));
    mocks.forEach((mock) => mock.mock.restore());
  }
  return Promise.allSettled([firstResult, secondResult]);
};

test("isolated replica-set parent coordination and cleanup", { skip: !uri }, async (t) => {
  const parsed = new URL(uri);
  assert.equal(parsed.protocol, "mongodb:");
  assert.ok(["localhost", "127.0.0.1"].includes(parsed.hostname));
  assert.equal(parsed.username, "");
  assert.equal(parsed.password, "");
  const { default: mongoose } = await import("mongoose");
  await import("../src/app.js");
  const { default: workspaces } = await import("../src/services/workspace.service.js");
  const { default: projects } = await import("../src/services/project.service.js");
  const { default: tasks } = await import("../src/services/task.service.js");
  const { default: comments } = await import("../src/services/comment.service.js");
  const { default: workspaceRepo } = await import("../src/repositories/workspace.repository.js");
  const { default: projectRepo } = await import("../src/repositories/project.repository.js");
  const { default: activity } = await import("../src/services/activity.service.js");
  const { default: cleanup } = await import("../src/services/media-cleanup.service.js");
  const { default: cloudinary } = await import("../src/services/cloudinary.service.js");

  const dbName = "taskflow_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  t.after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  assert.ok((await mongoose.connection.db.admin().command({ hello: 1 })).setName);
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  const user = await mongoose.models.User.create({ name: "Race Owner", email: "race@example.test", password: "ExamplePassword123!" });
  const outsider = await mongoose.models.User.create({ name: "Outsider", email: "other@example.test", password: "ExamplePassword123!" });
  const ownerId = user._id;
  const createWorkspace = () => workspaces.createWorkspace(ownerId, { name: "Race " + randomUUID() });

  for (const level of ["workspace", "project", "task"]) {
    for (const winner of ["delete", "create"]) {
      for (let repeat = 0; repeat < 2; repeat++) {
        await t.test(level + ": " + winner + " wins, run " + (repeat + 1), async (sub) => {
          const workspace = await createWorkspace();
          let project;
          let task;
          if (level !== "workspace") project = await projects.createProject(ownerId, workspace._id, { name: "Race Project" });
          if (level === "task") task = await tasks.createTask(ownerId, project._id, { title: "Race Task" });
          const repo = level === "workspace" ? workspaceRepo : projectRepo;
          const methods = level === "project" ? ["lockForMutation", "lockTaskOrder"] : ["lockForMutation"];
          const remove = () => level === "workspace" ? workspaces.deleteWorkspace(ownerId, workspace._id)
            : level === "project" ? projects.deleteProject(ownerId, project._id) : tasks.deleteTask(ownerId, task._id);
          const create = () => level === "workspace" ? projects.createProject(ownerId, workspace._id, { name: "New Project" })
            : level === "project" ? tasks.createTask(ownerId, project._id, { title: "New Task" })
              : comments.createComment(ownerId, task._id, "New comment");
          const results = await raceWithConflict(sub, repo, methods, winner === "delete" ? remove : create, winner === "delete" ? create : remove);
          assert.equal(results[0].status, "fulfilled");
          if (winner === "delete") {
            assert.equal(results[1].status, "rejected");
            assert.ok([403, 404].includes(results[1].reason.statusCode));
          } else {
            assert.equal(results[1].status, "fulfilled");
          }
          if (level === "workspace") {
            for (const model of ["Workspace", "WorkspaceMember", "WorkspaceInvitation", "Project", "Activity", "Notification"]) {
              const filter = model === "Workspace" ? { _id: workspace._id } : { workspace: workspace._id };
              assert.equal(await mongoose.models[model].countDocuments(filter), 0, model);
            }
          } else if (level === "project") {
            assert.equal(await mongoose.models.Project.countDocuments({ _id: project._id }), 0);
            assert.equal(await mongoose.models.Task.countDocuments({ project: project._id }), 0);
          } else {
            assert.equal(await mongoose.models.Task.countDocuments({ _id: task._id }), 0);
            assert.equal(await mongoose.models.Comment.countDocuments({ task: task._id }), 0);
          }
        });
      }
    }
  }

  for (const child of ["task", "comment"]) {
    for (const winner of ["delete", "create"]) {
      await t.test("workspace vs " + child + ": " + winner + " wins", async (sub) => {
        const workspace = await createWorkspace();
        const project = await projects.createProject(ownerId, workspace._id, { name: "Nested Project" });
        const task = child === "comment" ? await tasks.createTask(ownerId, project._id, { title: "Nested Task" }) : null;
        const remove = () => workspaces.deleteWorkspace(ownerId, workspace._id);
        const create = () => child === "task"
          ? tasks.createTask(ownerId, project._id, { title: "New Task" })
          : comments.createComment(ownerId, task._id, "New comment");
        const results = await raceWithConflict(sub, projectRepo,
          ["deleteByWorkspace", child === "task" ? "lockTaskOrder" : "lockForMutation"],
          winner === "delete" ? remove : create, winner === "delete" ? create : remove);
        assert.equal(results[0].status, "fulfilled");
        if (winner === "delete") {
          assert.equal(results[1].status, "rejected");
          assert.ok([403, 404].includes(results[1].reason.statusCode));
        } else {
          assert.equal(results[1].status, "fulfilled");
        }
        assert.equal(await mongoose.models.Workspace.countDocuments({ _id: workspace._id }), 0);
        assert.equal(await mongoose.models.Project.countDocuments({ _id: project._id }), 0);
        assert.equal(await mongoose.models.Task.countDocuments({ project: project._id }), 0);
        if (task) assert.equal(await mongoose.models.Comment.countDocuments({ task: task._id }), 0);
        for (const model of ["WorkspaceMember", "WorkspaceInvitation", "Activity", "Notification"]) {
          assert.equal(await mongoose.models[model].countDocuments({ workspace: workspace._id }), 0, model);
        }
      });
    }
  }

  for (const winner of ["delete", "accept"]) {
    await t.test("workspace invitation: " + winner + " wins", async (sub) => {
      const workspace = await createWorkspace();
      const invitation = await workspaces.inviteMember(ownerId, workspace._id, {
        email: outsider.email, role: "member",
      });
      const remove = () => workspaces.deleteWorkspace(ownerId, workspace._id);
      const accept = () => workspaces.acceptInvitation(outsider._id, invitation._id);
      const results = await raceWithConflict(sub, workspaceRepo, ["lockForMutation"],
        winner === "delete" ? remove : accept, winner === "delete" ? accept : remove);
      assert.equal(results[0].status, "fulfilled");
      if (winner === "delete") {
        assert.equal(results[1].status, "rejected");
        assert.equal(results[1].reason.statusCode, 404);
      } else {
        assert.equal(results[1].status, "fulfilled");
      }
      for (const model of ["Workspace", "WorkspaceMember", "WorkspaceInvitation", "Activity", "Notification"]) {
        const filter = model === "Workspace" ? { _id: workspace._id } : { workspace: workspace._id };
        assert.equal(await mongoose.models[model].countDocuments(filter), 0, model);
      }
    });
  }

  await t.test("membership changes preserve role restrictions", async () => {
    const workspace = await createWorkspace();
    const invitation = await workspaces.inviteMember(ownerId, workspace._id, {
      email: outsider.email, role: "member",
    });
    const member = await workspaces.acceptInvitation(outsider._id, invitation._id);
    await assert.rejects(workspaces.updateMemberRole(outsider._id, workspace._id, member._id, "admin"), { statusCode: 403 });
    await workspaces.updateMemberRole(ownerId, workspace._id, member._id, "admin");
    await assert.rejects(workspaces.inviteMember(outsider._id, workspace._id, { email: user.email, role: "member" }), { statusCode: 403 });
    const owner = await mongoose.models.WorkspaceMember.findOne({ workspace: workspace._id, user: ownerId });
    await assert.rejects(workspaces.removeMember(outsider._id, workspace._id, owner._id), { statusCode: 409 });
    await workspaces.leaveWorkspace(outsider._id, workspace._id);
    assert.equal(await mongoose.models.WorkspaceMember.countDocuments({ workspace: workspace._id, user: outsider._id }), 0);
    await workspaces.deleteWorkspace(ownerId, workspace._id);
  });

  await t.test("authorization and failed creation roll back", async (sub) => {
    const workspace = await createWorkspace();
    await assert.rejects(projects.createProject(outsider._id, workspace._id, { name: "Forbidden" }), { statusCode: 403 });
    await assert.rejects(workspaces.deleteWorkspace(outsider._id, workspace._id), { statusCode: 403 });
    const before = await mongoose.models.Workspace.findById(workspace._id).select("+mutationRevision").lean();
    const failure = sub.mock.method(activity, "createActivity", async () => { throw new Error("Injected failure"); });
    await assert.rejects(projects.createProject(ownerId, workspace._id, { name: "Rollback Project" }), /Injected failure/);
    failure.mock.restore();
    const after = await mongoose.models.Workspace.findById(workspace._id).select("+mutationRevision").lean();
    assert.equal(after.mutationRevision, before.mutationRevision);
    assert.equal(await mongoose.models.Project.countDocuments({ workspace: workspace._id }), 0);
    await workspaces.deleteWorkspace(ownerId, workspace._id);
  });

  await t.test("media cleanup retries a failed provider", async (sub) => {
    const publicId = "test-cleanup-" + randomUUID();
    await cleanup.enqueue(publicId);
    let attempts = 0;
    const provider = sub.mock.method(cloudinary, "deleteImage", async () => {
      if (++attempts === 1) throw new Error("Provider unavailable");
      return { result: "ok" };
    });
    assert.equal(await cleanup.processOne(), true);
    const job = await mongoose.models.MediaCleanup.findOne({ publicId });
    assert.equal(job.attempts, 1);
    assert.ok(job.nextAttemptAt > new Date());
    await mongoose.models.MediaCleanup.updateOne({ _id: job._id }, { $set: { nextAttemptAt: new Date(0) } });
    assert.equal(await cleanup.processOne(), true);
    assert.equal(await mongoose.models.MediaCleanup.countDocuments({ publicId }), 0);
    assert.equal(attempts, 2);
    provider.mock.restore();
  });
});
