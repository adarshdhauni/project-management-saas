import commentRepository from "../repositories/comment.repository.js";
import projectRepository from "../repositories/project.repository.js";
import taskRepository from "../repositories/task.repository.js";
import workspaceMemberRepository from "../repositories/workspace-member.repository.js";
import workspaceRepository from "../repositories/workspace.repository.js";

const getAccessibleWorkspaces = async (userId) => {
  const memberships = await workspaceMemberRepository.findAllByUser(userId);

  return memberships.map((membership) => membership.workspace).filter(Boolean);
};

const searchWorkspaces = (query, workspaceIds) => {
  return workspaceRepository.searchByName(query, workspaceIds, 5);
};

const searchProjects = (query, workspaceIds) => {
  return projectRepository.searchByNameOrDescription(query, workspaceIds, 5);
};

const searchTasks = (query, workspaceIds) => {
  return taskRepository.searchByTitleOrDescription(query, workspaceIds, 5);
};

const searchMembers = (query, workspaceIds) => {
  return workspaceMemberRepository.searchMembers(query, workspaceIds, 5);
};

const searchComments = (query, workspaceIds) => {
  return commentRepository.searchByContent(query, workspaceIds, 5);
};

const globalSearch = async (userId, query) => {
  const workspaces = await getAccessibleWorkspaces(userId);

  if (!workspaces.length) {
    return {
      workspaces: [],
      projects: [],
      tasks: [],
      members: [],
      comments: [],
    };
  }

  const workspaceIds = workspaces.map((workspace) => workspace._id);

  const [
    workspaceResults,
    projectResults,
    taskResults,
    memberResults,
    commentResults,
  ] = await Promise.all([
    searchWorkspaces(query, workspaceIds),
    searchProjects(query, workspaceIds),
    searchTasks(query, workspaceIds),
    searchMembers(query, workspaceIds),
    searchComments(query, workspaceIds),
  ]);

  return {
    workspaces: workspaceResults,
    projects: projectResults,
    tasks: taskResults,
    members: memberResults,
    comments: commentResults,
  };
};

const searchService = { globalSearch };

export default searchService;
