import {
  Activity,
  Archive,
  ArrowRight,
  CheckSquare,
  Clock3,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";

import WorkspaceNotFound from "@/components/feedback/empty/WorkspaceNotFound";
import ErrorState from "@/components/feedback/error/ErrorState";
import WorkspaceSkeleton from "@/components/feedback/loading/WorkspaceSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import WorkspaceHeader from "@/features/workspace/components/WorkspaceHeader";
import WorkspaceStats from "@/features/workspace/components/WorkspaceStats";
import { useGetWorkspaceOverviewQuery } from "@/features/workspace/workspaceApi";
import { getActivityContent } from "@/utils/activity.utils";
import { formatRelativeTime } from "@/utils/date.utils";

const ArchiveDialog = lazy(
  () => import("@/features/project/components/ArchiveProjectDialog"),
);

const DeleteDialog = lazy(
  () => import("@/features/project/components/DeleteDialog"),
);

const ProjectDialog = lazy(
  () => import("@/features/project/components/ProjectDialog"),
);

const Workspace = () => {
  const { workspaceId } = useParams();

  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
  const [isRetryingOverview, setIsRetryingOverview] = useState(false);

  const { data, isLoading, isError, error, refetch } =
    useGetWorkspaceOverviewQuery(workspaceId);

  const workspace = data?.data?.workspace;
  const overviewStats = data?.data?.stats || [];

  const stats = [
    {
      label: "Projects",
      value: overviewStats?.projects ?? 0,
      description: "Projects in this workspace",
      icon: FolderKanban,
      to: `/dashboard/workspaces/${workspaceId}/projects`,
    },
    {
      label: "Tasks",
      value: overviewStats?.tasks ?? 0,
      description: "Tasks across all projects",
      icon: CheckSquare,
      to: `/dashboard/workspaces/${workspaceId}/tasks`,
    },
    {
      label: "Members",
      value: overviewStats?.members ?? 0,
      description: "Members in this workspace",
      icon: Users,
      to: `/dashboard/workspaces/${workspaceId}/members`,
    },
  ];

  const recentProjects = data?.data?.recentProjects ?? [];
  const recentActivity = data?.data?.recentActivity ?? [];

  const activities = recentActivity.map((activity) => {
    const content = getActivityContent(activity);

    return {
      id: activity._id,
      user: activity.user?.name ?? "Someone",
      action: content.action,
      target: content.target,
      suffix: content.suffix,
      to: content.to,
      time: formatRelativeTime(activity.createdAt),
      icon: content.icon,
    };
  });

  const handleRetryOverview = async () => {
    setIsRetryingOverview(true);

    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetryingOverview(false);
    }
  };

  const handleCreateProject = () => {
    setSelectedProject(null);
    setIsProjectDialogOpen(true);
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
    setIsProjectDialogOpen(true);
  };

  const handleDeleteProject = (project) => {
    setSelectedProject(project);
    setIsDeleteDialogOpen(true);
  };

  const handleArchiveProject = (project) => {
    setSelectedProject(project);
    setIsArchiveDialogOpen(true);
  };

  if (isLoading && !isRetryingOverview) {
    return <WorkspaceSkeleton />;
  }

  if (
    (isError && error?.status === 404) ||
    (!isError && !isLoading && !workspace)
  ) {
    return <WorkspaceNotFound />;
  }

  if (isError || isRetryingOverview) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center justify-center px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <ErrorState
          title="Couldn't load workspace"
          description={
            error?.data?.message ||
            "We couldn't load this workspace. Please try again."
          }
          onRetry={handleRetryOverview}
          isRetrying={isRetryingOverview}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkspaceHeader
        workspace={workspace}
        handleCreateProject={handleCreateProject}
      />

      <section className="mt-8 grid gap-4 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return <WorkspaceStats key={stat.label} stat={stat} Icon={Icon} />;
        })}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <section className="min-w-0">
          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4 sm:px-6">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Recent projects
                </CardTitle>

                <p className="mt-1 text-xs text-muted-foreground">
                  Projects updated recently in this workspace.
                </p>
              </div>

              {recentProjects.length > 0 && (
                <Link
                  to={`/dashboard/workspaces/${workspaceId}/projects`}
                  className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="hidden sm:inline">View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </CardHeader>

            <CardContent className="p-0">
              {recentProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-12 text-center sm:px-6">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <FolderKanban className="size-5 text-muted-foreground" />
                  </div>

                  <h3 className="mt-3 text-sm font-medium">No projects yet</h3>

                  <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                    This workspace doesn't have any projects yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {recentProjects.map((project) => {
                    const Icon = getProjectIcon(project.icon);

                    return (
                      <div
                        key={project._id}
                        className="group px-5 py-4 transition-colors hover:bg-muted/40 sm:px-6"
                      >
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
                                <Icon className="size-4" />
                              </div>

                              <div className="min-w-0">
                                <h3 className="truncate text-sm font-medium">
                                  {project.name}
                                </h3>

                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                  {project.description || "No description"}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                              <Clock3 className="h-3.5 w-3.5" />
                              Updated {formatRelativeTime(project.updatedAt)}
                            </div>
                          </Link>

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

                            <DropdownMenuContent
                              align="end"
                              className="w-44 rounded-xl p-1.5"
                            >
                              <DropdownMenuItem
                                onClick={() => handleEditProject(project)}
                                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                              >
                                <Pencil className="size-4" />
                                <span>Edit project</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => handleArchiveProject(project)}
                                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                              >
                                <Archive className="size-4" />
                                <span>Archive project</span>
                              </DropdownMenuItem>

                              <DropdownMenuSeparator className="my-1.5" />

                              <DropdownMenuItem
                                onClick={() => handleDeleteProject(project)}
                                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
                              >
                                <Trash2 className="size-4" />
                                <span>Delete project</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="min-w-0">
          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <CardTitle className="text-sm font-semibold">
                    Recent activity
                  </CardTitle>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Latest workspace activity.
                  </p>
                </div>
              </div>

              {activities.length > 0 && (
                <Link
                  to={`/dashboard/workspaces/${workspaceId}/activity`}
                  className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="hidden sm:inline">View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </CardHeader>

            <CardContent className="px-5 py-1 sm:px-6">
              {activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-2 py-10 text-center">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <Activity className="size-5 text-muted-foreground" />
                  </div>

                  <h3 className="mt-3 text-sm font-medium">No activity yet</h3>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Workspace activity will appear here as work happens.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {activities.map((activity) => {
                    const Icon = activity.icon;

                    const content = (
                      <div className="flex gap-3 py-4 first:pt-4 last:pb-4">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs leading-5">
                            <span className="font-medium">{activity.user}</span>{" "}
                            <span className="text-muted-foreground">
                              {activity.action}
                            </span>{" "}
                            {activity.target && (
                              <span className="font-medium">
                                {activity.target}
                              </span>
                            )}
                            {activity.suffix && (
                              <>
                                {" "}
                                <span className="text-muted-foreground">
                                  {activity.suffix}
                                </span>
                              </>
                            )}
                          </p>

                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    );

                    return activity.to ? (
                      <Link
                        key={activity.id}
                        to={activity.to}
                        className="block transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div key={activity.id}>{content}</div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
      {isProjectDialogOpen && (
        <Suspense fallback={null}>
          <ProjectDialog
            open={isProjectDialogOpen}
            onOpenChange={setIsProjectDialogOpen}
            workspaceId={workspaceId}
            project={selectedProject}
          />
        </Suspense>
      )}

      {isArchiveDialogOpen && (
        <Suspense fallback={null}>
          <ArchiveDialog
            open={isArchiveDialogOpen}
            onOpenChange={setIsArchiveDialogOpen}
          />
        </Suspense>
      )}

      {isDeleteDialogOpen && (
        <Suspense fallback={null}>
          <DeleteDialog
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            selectedProject={selectedProject}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Workspace;
