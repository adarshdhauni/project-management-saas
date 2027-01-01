import projectService from "../services/project.service.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(
    req.user._id,
    req.params.workspaceId,
    req.body,
  );

  return res
    .status(201)
    .json(new ApiResponse(project, "Project created successfully."));
});

const getWorkspaceProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.getWorkspaceProjects(
    req.user._id,
    req.params.workspaceId,
    req.validatedQuery,
  );

  return res
    .status(200)
    .json(new ApiResponse(projects, "Projects retrieved successfully."));
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(
    req.user._id,
    req.params.projectId,
  );

  return res
    .status(200)
    .json(new ApiResponse(project, "Project retrieved successfully."));
});

const updateProject = asyncHandler(async (req, res) => {
  const updatedProject = await projectService.updateProject(
    req.user._id,
    req.params.projectId,
    req.body,
  );

  return res
    .status(200)
    .json(new ApiResponse(updatedProject, "Project updated successfully."));
});

const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.user._id, req.params.projectId);

  return res
    .status(200)
    .json(new ApiResponse(null, "Project deleted successfully."));
});

const archiveProject = asyncHandler(async (req, res) => {
  const archivedProject = await projectService.archiveProject(
    req.user._id,
    req.params.projectId,
  );

  return res
    .status(200)
    .json(new ApiResponse(archivedProject, "Project archived successfully."));
});

const restoreProject = asyncHandler(async (req, res) => {
  const restoredProject = await projectService.restoreProject(
    req.user._id,
    req.params.projectId,
  );

  return res
    .status(200)
    .json(new ApiResponse(restoredProject, "Project restored successfully."));
});

const projectController = {
  createProject,
  getWorkspaceProjects,
  getProjectById,
  updateProject,
  deleteProject,
  archiveProject,
  restoreProject,
};

export default projectController;
