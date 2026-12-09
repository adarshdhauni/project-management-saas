import {
  CheckCircle2,
  CircleDot,
  Eye,
  ListTodo,
  GripVertical,
  CalendarPlus,
  CalendarClock,
  Flag,
  ArrowDownAZ,
} from "lucide-react";

export const taskStatuses = [
  {
    value: "todo",
    label: "To do",
    icon: ListTodo,
    className: "text-muted-foreground",
  },
  {
    value: "in_progress",
    label: "In progress",
    icon: CircleDot,
    className: "text-blue-500",
  },
  {
    value: "in_review",
    label: "In review",
    icon: Eye,
    className: "text-yellow-500",
  },
  {
    value: "done",
    label: "Done",
    icon: CheckCircle2,
    className: "text-green-500",
  },
];

export const taskPriorities = [
  {
    value: "low",
    label: "Low",
    className: "text-muted-foreground",
  },
  {
    value: "medium",
    label: "Medium",
    className: "text-yellow-500",
  },
  {
    value: "high",
    label: "High",
    className: "text-orange-500",
  },
  {
    value: "urgent",
    label: "Urgent",
    className: "text-red-500",
  },
];

export const taskSortOptions = [
  {
    value: "position",
    label: "Position",
    icon: GripVertical,
    className: "text-muted-foreground",
  },
  {
    value: "createdAt",
    label: "Created",
    icon: CalendarPlus,
    className: "text-muted-foreground",
  },
  {
    value: "dueDate",
    label: "Due date",
    icon: CalendarClock,
    className: "text-muted-foreground",
  },
  {
    value: "priority",
    label: "Priority",
    icon: Flag,
    className: "text-muted-foreground",
  },
  {
    value: "title",
    label: "Title",
    icon: ArrowDownAZ,
    className: "text-muted-foreground",
  },
];

export const workspaceTaskSortOptions = [
  {
    value: "createdAt",
    label: "Created",
    icon: CalendarPlus,
    className: "text-muted-foreground",
  },
  {
    value: "dueDate",
    label: "Due date",
    icon: CalendarClock,
    className: "text-muted-foreground",
  },
  {
    value: "priority",
    label: "Priority",
    icon: Flag,
    className: "text-muted-foreground",
  },
  {
    value: "title",
    label: "Title",
    icon: ArrowDownAZ,
    className: "text-muted-foreground",
  },
];
