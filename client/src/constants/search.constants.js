import {
  Building2,
  CheckSquare,
  FolderKanban,
  MessageSquare,
  Users,
} from "lucide-react";

export const EMPTY_RESULTS = {
  workspaces: [],
  projects: [],
  tasks: [],
  members: [],
  comments: [],
};

export const MIN_SEARCH_LENGTH = 2;
export const MAX_SEARCH_LENGTH = 100;

export const SEARCH_GROUPS = [
  {
    key: "workspaces",
    label: "Workspaces",
    icon: Building2,
  },
  {
    key: "projects",
    label: "Projects",
    icon: FolderKanban,
  },
  {
    key: "tasks",
    label: "Tasks",
    icon: CheckSquare,
  },
  {
    key: "members",
    label: "Members",
    icon: Users,
  },
  {
    key: "comments",
    label: "Comments",
    icon: MessageSquare,
  },
];
