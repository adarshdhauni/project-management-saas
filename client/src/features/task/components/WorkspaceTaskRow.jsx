import {
  CalendarDays,
  CircleDashed,
  UserRound,
  UserRoundX,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getProjectColorClass,
  getProjectIcon,
} from "@/constants/project-options.constants";
import { taskPriorities, taskStatuses } from "@/constants/task.constants";
import {
  formatDueDate,
  getPriorityBadgeClass,
  getPriorityLabel,
  getStatusBadgeClass,
  getStatusLabel,
} from "@/utils/task.utils";
import { Badge } from "@/components/ui/badge";
import { memo } from "react";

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
          <div className="flex items-center gap-1 min-w-0">
            <div
              className={`flex size-4 shrink-0 items-center justify-center rounded-full ${
                task.status === "done" ? "bg-green-500/10" : "bg-muted"
              }`}
            >
              <StatusIcon
                className={`size-3.5 ${status?.className ?? "text-muted-foreground"}`}
              />
            </div>
            <h3 className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
              {task.title}
            </h3>
          </div>
          <div className="mt-1 flex min-w-0 items-center gap-1">
            {project &&
              (() => {
                const ProjectIcon = getProjectIcon(project.icon);

                return (
                  <div
                    className={`flex size-4 shrink-0 items-center justify-center rounded-sm ${getProjectColorClass(project.color)}`}
                  >
                    <ProjectIcon className="size-3.5" />
                  </div>
                );
              })()}

            <p className="truncate text-xs text-muted-foreground">
              {project?.name ?? "Unknown project"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge
            variant="secondary"
            className={`hidden sm:inline-flex ${getStatusBadgeClass(
              task.status,
            )}`}
          >
            {getStatusLabel(task.status)}
          </Badge>

          <Badge
            variant="secondary"
            className={`hidden sm:inline-flex ${getPriorityBadgeClass(
              task.priority,
            )}`}
          >
            {getPriorityLabel(task.priority)}
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          {assignee ? (
            <UserRound className="size-3.5" />
          ) : (
            <UserRoundX className="size-3.5" />
          )}

          {assignee?.name ?? assignee?.email ?? "Unassigned"}
        </span>

        {dueDate && (
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {dueDate}
          </span>
        )}

        {priority && (
          <Badge
            variant="secondary"
            className={`sm:hidden ${getPriorityBadgeClass(task.priority)}`}
          >
            {getPriorityLabel(task.priority)}
          </Badge>
        )}
      </div>
    </Link>
  );
};

export default memo(WorkspaceTaskRow);
