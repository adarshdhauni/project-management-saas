import {
  Activity,
  CheckSquare,
  CircleUserRound,
  FolderKanban,
  Image,
  MessageSquare,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";

import { getRoleLabel, getStatusLabel } from "./task.utils";

export const getActivityContent = (activity) => {
  const metadata = activity.metadata ?? {};

  switch (activity.action) {
    case "workspace.created":
      return {
        action: "created the workspace",
        target: metadata.name,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}`
          : null,
        icon: Settings,
      };

    case "workspace.updated": {
      const changes = metadata.changes ?? {};

      const fieldLabels = {
        name: "workspace name",
        description: "description",
      };

      const changeText = Object.entries(changes)
        .filter(([field]) => fieldLabels[field])
        .map(([field, { from, to }]) => {
          return `${fieldLabels[field]} from "${from ?? "none"}" to "${to ?? "none"}"`;
        })
        .join(", ");

      return {
        action: "updated the workspace",
        target: changeText || null,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}`
          : null,
        icon: Settings,
      };
    }

    case "workspace.logo_updated":
    case "workspace.logo_removed":
      return {
        action:
          activity.action === "workspace.logo_updated"
            ? "updated the workspace logo for"
            : "removed the workspace logo for",
        target: metadata.workspaceName,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}`
          : null,
        icon: Image,
      };

    case "workspace.ownership_transferred":
      return {
        action: "transferred workspace ownership",
        target: `from "${metadata.previousOwnerName ?? "Unknown"}" to "${
          metadata.newOwnerName ?? "Unknown"
        }"`,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}`
          : null,
        icon: Users,
      };

    case "project.created":
      return {
        action: "created the project",
        target: metadata.name,
        to: metadata.projectId
          ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}`
          : null,
        icon: FolderKanban,
      };

    case "project.updated": {
      const changes = metadata.changes ?? {};

      const fieldLabels = {
        name: "project name",
        description: "description",
        color: "color",
        icon: "icon",
      };

      const changeText = Object.entries(changes)
        .filter(([field]) => fieldLabels[field])
        .map(([field, { from, to }]) => {
          return `${fieldLabels[field]} from "${from ?? "none"}" to "${to ?? "none"}"`;
        })
        .join(", ");

      return {
        action: "updated the project",
        target: changeText || null,
        to: metadata.projectId
          ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}`
          : null,
        icon: FolderKanban,
      };
    }

    case "project.deleted":
      return {
        action: "deleted the project",
        target: metadata.name,
        to: null,
        icon: FolderKanban,
      };

    case "project.archived":
      return {
        action: "archived the project",
        target: metadata.name,
        to: metadata.projectId
          ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}`
          : null,
        icon: FolderKanban,
      };

    case "project.restored":
      return {
        action: "restored the project",
        target: metadata.name,
        to: metadata.projectId
          ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}`
          : null,
        icon: FolderKanban,
      };

    case "task.created":
      return {
        action: "created the task",
        target: metadata.title,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: CheckSquare,
      };

    case "task.updated": {
      const changes = metadata.changes ?? {};

      const fieldLabels = {
        title: "task title",
        description: "description",
        status: "status",
        priority: "priority",
        assignee: "assignee",
        dueDate: "due date",
      };

      const changeText = Object.entries(changes)
        .filter(([field]) => fieldLabels[field])
        .map(([field, { from, to }]) => {
          return `${fieldLabels[field]} from "${from ?? "none"}" to "${to ?? "none"}"`;
        })
        .join(", ");

      return {
        action: "updated the task",
        target: changeText || null,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: CheckSquare,
      };
    }

    case "task.deleted":
      return {
        action: "deleted the task",
        target: metadata.title,
        to: null,
        icon: CheckSquare,
      };

    case "task.assigned":
      return {
        action: "changed the task assignee",
        target: `from "${metadata.from ?? "Unassigned"}" to "${metadata.to ?? "Unassigned"}"`,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: CircleUserRound,
      };

    case "task.status_changed":
      return {
        action: "changed the task status",
        target: `"${getStatusLabel(metadata.from) ?? "none"}" → "${getStatusLabel(metadata.to) ?? "none"}"`,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: CheckSquare,
      };

    case "task.reordered":
      return {
        action: "reordered the task",
        target: metadata.title,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: CheckSquare,
      };

    case "comment.created":
      return {
        action: "commented on",
        target: `${metadata.taskTitle}: "${metadata.preview}"`,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: MessageSquare,
      };

    case "comment.updated":
      return {
        action: "updated a comment on",
        target: `${metadata.taskTitle}: "${metadata.from}" → "${metadata.to}"`,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: MessageSquare,
      };

    case "comment.deleted":
      return {
        action: "deleted a comment on",
        target: `${metadata.taskTitle}: "${metadata.preview}"`,
        to:
          metadata.projectId && metadata.taskId
            ? `/dashboard/workspaces/${activity.workspace}/projects/${metadata.projectId}/tasks/${metadata.taskId}`
            : null,
        icon: MessageSquare,
      };

    case "member.invited":
      return {
        action: "invited a member",
        target: metadata.email,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: UserPlus,
      };

    case "member.joined":
      return {
        action: "joined the workspace",
        target: metadata.workspaceName,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: Users,
      };

    case "member.invitation_rejected":
      return {
        action: "rejected the invitation to",
        target: metadata.workspaceName,
        suffix: metadata.email ? `(${metadata.email})` : null,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: Users,
      };

    case "member.role_changed":
      return {
        action: "changed",
        target: metadata.memberName
          ? `${metadata.memberName}'s role`
          : "a member's role",
        suffix: `from ${getRoleLabel(metadata.previousRole)} to ${getRoleLabel(metadata.newRole)}${
          metadata.workspaceName ? ` in ${metadata.workspaceName}` : ""
        }`,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: Users,
      };

    case "member.removed":
      return {
        action: "removed",
        target: metadata.memberName,
        suffix: metadata.workspaceName
          ? `from ${metadata.workspaceName}`
          : null,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: Users,
      };

    case "member.left":
      return {
        action: "left",
        target: metadata.workspaceName,
        to: metadata.workspaceId
          ? `/dashboard/workspaces/${metadata.workspaceId}/members`
          : null,
        icon: Users,
      };

    default:
      return {
        action: "performed an activity",
        target: null,
        to: null,
        icon: Activity,
      };
  }
};
