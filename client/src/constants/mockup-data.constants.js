import {
  CheckSquare,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  Smartphone,
  Users,
} from "lucide-react";

export const stats = [
  {
    label: "Projects",
    value: "3",
    description: "Active projects",
    icon: FolderKanban,
  },
  {
    label: "Tasks",
    value: "9",
    description: "Tasks across projects",
    icon: CheckSquare,
  },
  {
    label: "Members",
    value: "3",
    description: "Workspace members",
    icon: Users,
  },
];

export const recentProjects = [
  {
    name: "Mobile App Redesign",
    description: "Mobile experience and UI improvements",
    updated: "Updated 40m ago",
    icon: Smartphone,
    color: "bg-yellow-500",
  },
  {
    name: "SaaS Dashboard",
    description: "Analytics and dashboard development",
    updated: "Updated 40m ago",
    icon: LayoutDashboard,
    color: "bg-green-500",
  },
  {
    name: "E-Commerce Platform",
    description: "Online store development",
    updated: "Updated 41m ago",
    icon: ShoppingBag,
    color: "bg-purple-500",
  },
];

export const recentActivities = [
  {
    user: "Deepraj Singh",
    action: "reordered the task",
    target: "Integrate chart components",
    time: "23m ago",
    icon: CheckSquare,
  },
  {
    user: "Adarsh Dhauni",
    action: "created the task",
    target: "Improve responsive navigation",
    time: "25m ago",
    icon: CheckSquare,
  },
  {
    user: "Adarsh Dhauni",
    action: "created the task",
    target: "Redesign onboarding screens",
    time: "26m ago",
    icon: CheckSquare,
  },
  {
    user: "Adarsh Dhauni",
    action: "created the task",
    target: "Create mobile design system",
    time: "27m ago",
    icon: CheckSquare,
  },
  {
    user: "Adarsh Dhauni",
    action: "created the task",
    target: "Integrate chart components",
    time: "28m ago",
    icon: CheckSquare,
  },
];
