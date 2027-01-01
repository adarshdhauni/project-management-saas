import {
  Archive,
  ArchiveRestore,
  Clock3,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { createElement } from "react";
import { memo } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getProjectColorClass,
  getProjectIcon,
} from "@/constants/project-options.constants";
import { formatRelativeTime } from "@/utils/date.utils";

const ProjectListItem = ({
  project,
  workspaceId,
  canManageProjects,
  onEdit,
  onArchive,
  onDelete,
}) => {
  const Icon = getProjectIcon(project.icon);
  const isArchived = Boolean(project.archivedAt);

  return (
    <div className="group px-5 py-4 transition-colors hover:bg-muted/40 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <Link
          to={`/dashboard/workspaces/${workspaceId}/projects/${project._id}`}
          className="min-w-0 flex-1"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${getProjectColorClass(
                project.color,
              )}`}
            >
              {createElement(Icon, { className: "size-4" })}
            </div>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h3 className="truncate text-sm font-medium">{project.name}</h3>

                {isArchived && (
                  <Badge variant="secondary" className="shrink-0">
                    Archived
                  </Badge>
                )}
              </div>

              <p className="mt-1 truncate text-xs text-muted-foreground">
                {project.description || "No description"}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock3 className="size-3.5" />
            Updated {formatRelativeTime(project.updatedAt)}
          </div>
        </Link>

        {canManageProjects && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label={`Actions for ${project.name}`}
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                />
              }
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
              <DropdownMenuItem
                onClick={() => onEdit(project)}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
              >
                <Pencil className="size-4" />
                <span>Edit project</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onArchive(project)}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
              >
                {isArchived ? (
                  <>
                    <ArchiveRestore className="size-4" />
                    <span>Restore project</span>
                  </>
                ) : (
                  <>
                    <Archive className="size-4" />
                    <span>Archive project</span>
                  </>
                )}
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1.5" />

              <DropdownMenuItem
                onClick={() => onDelete(project)}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4" />
                <span>Delete project</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
};

export default memo(ProjectListItem);
