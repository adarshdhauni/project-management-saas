import {
  Archive,
  ArchiveRestore,
  Clock3,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { createElement } from "react";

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

const ProjectDetailHeader = ({
  project,
  setIsProjectDialogOpen,
  setIsArchiveDialogOpen,
  setIsRestoreDialogOpen,
  setIsDeleteDialogOpen,
}) => {
  const ProjectIcon = getProjectIcon(project?.icon);

  const handleArchiveProject = (project) => {
    if (project.archivedAt) {
      setIsRestoreDialogOpen(true);
    } else {
      setIsArchiveDialogOpen(true);
    }
  };

  return (
    <section className="mt-5 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${getProjectColorClass(
              project?.color,
            )}`}
          >
            {createElement(ProjectIcon, { className: "size-6" })}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
                {project?.name}
              </h1>

              {project?.archivedAt && (
                <Badge variant="secondary">Archived</Badge>
              )}
            </div>

            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              {project?.description || "No description provided."}
            </p>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock3 className="size-3.5" />
              Updated {formatRelativeTime(project?.updatedAt)}
            </div>
          </div>
        </div>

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
              onClick={() => setIsProjectDialogOpen(true)}
              className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
            >
              <Pencil className="size-4" />
              <span>Edit project</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => handleArchiveProject(project)}
              className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
            >
              {project.archivedAt ? (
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
              onClick={() => setIsDeleteDialogOpen(true)}
              className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4" />
              <span>Delete project</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  );
};

export default ProjectDetailHeader;
