import { Link } from "react-router-dom";
import { CalendarDays, CircleDashed, Folder, UserRound } from "lucide-react";

import { taskPriorities, taskStatuses } from "@/constants/task.constants";
import {
  getProjectColorClass,
  getProjectIcon,
  projectIcons,
} from "@/constants/project-options.constants";

const formatDueDate = (date) => {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const WorkspaceTaskRow = ({ task, workspaceId }) => {
  const project = task.project;
  const projectId = project?._id ?? project;

  const assignee = task.assignee?.user ?? task.assignee;

  const status = taskStatuses.find((item) => item.value === task.status);

  const priority = taskPriorities.find((item) => item.value === task.priority);

  const StatusIcon = status?.icon ?? CircleDashed;

  const dueDate = formatDueDate(task.dueDate);

  return (
    <Link
      to={`/dashboard/workspaces/${workspaceId}/projects/${projectId}/tasks/${task._id}`}
      className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/40 sm:px-5"
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
            {task.title}
          </h3>

          <div className="mt-1 flex min-w-0 items-center gap-1.5">
            {project &&
              (() => {
                const ProjectIcon = getProjectIcon(project.icon);
                console.log(project)

                return (
                  <div
                    className={`flex size-4 shrink-0 items-center justify-center rounded-sm ${getProjectColorClass(project.color)}`}
                  >
                    <ProjectIcon className="size-3" />
                  </div>
                );
              })()}

            <p className="truncate text-xs text-muted-foreground">
              {project?.name ?? "Unknown project"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {status && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              <StatusIcon className={`size-3.5 ${status.className}`} />
              <span className="hidden sm:inline">{status.label}</span>
            </span>
          )}

          {priority && (
            <span
              className={`hidden rounded-md bg-muted px-2 py-1 text-xs font-medium sm:inline-flex ${priority.className}`}
            >
              {priority.label}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3.5" />
          {assignee?.name ?? assignee?.email ?? "Unassigned"}
        </span>

        {dueDate && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" />
            {dueDate}
          </span>
        )}

        {priority && (
          <span className={`sm:hidden ${priority.className}`}>
            {priority.label}
          </span>
        )}
      </div>
    </Link>
  );
};

export default WorkspaceTaskRow;
