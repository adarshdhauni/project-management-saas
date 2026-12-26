import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CalendarDays,
  CircleDashed,
  GripVertical,
  UserRound,
  UserRoundX,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { taskStatuses } from "@/constants/task.constants";
import {
  formatDueDate,
  getPriorityBadgeClass,
  getPriorityLabel,
  getStatusBadgeClass,
  getStatusLabel,
} from "@/utils/task.utils";
import { memo } from "react";

const SortableTaskRow = ({
  task,
  workspaceId,
  projectId,
  isDraggingDisabled,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled: isDraggingDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };

  const assignee = task.assignee?.user ?? task.assignee;
  const status = taskStatuses.find((item) => item.value === task.status);

  const StatusIcon = status?.icon ?? CircleDashed;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 px-4 py-3.5 sm:px-5 ${
        isDragging
          ? "relative rounded-lg bg-card shadow-lg ring-1 ring-border"
          : "transition-colors hover:bg-muted/40"
      }`}
    >
      <button
        type="button"
        aria-label={`Drag ${task.title}`}
        title="Drag to reorder"
        {...attributes}
        {...listeners}
        disabled={isDraggingDisabled}
        className={`shrink-0 touch-none rounded-md p-1.5 text-muted-foreground transition-colors ${
          isDraggingDisabled
            ? "cursor-default opacity-30"
            : "cursor-grab hover:bg-muted hover:text-foreground active:cursor-grabbing"
        }`}
      >
        <GripVertical className="size-4" />
      </button>

      <Link
        to={`/dashboard/workspaces/${workspaceId}/projects/${projectId}/tasks/${task._id}`}
        className="min-w-0 flex-1"
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
              task.status === "done" ? "bg-green-500/10" : "bg-muted"
            }`}
          >
            <StatusIcon
              className={`size-4 ${status?.className ?? "text-muted-foreground"}`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-medium">{task.title}</h3>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                {assignee ? (
                  <UserRound className="size-3.5" />
                ) : (
                  <UserRoundX className="size-3.5" />
                )}

                {assignee?.name ?? assignee?.email ?? "Unassigned"}
              </span>

              {task.dueDate && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  {formatDueDate(task.dueDate)}
                </span>
              )}

              <Badge
                variant="secondary"
                className={`inline-flex sm:hidden ${getPriorityBadgeClass(task.priority)}`}
              >
                {getPriorityLabel(task.priority)}
              </Badge>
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
      </Link>
    </div>
  );
};

export default memo(SortableTaskRow);
