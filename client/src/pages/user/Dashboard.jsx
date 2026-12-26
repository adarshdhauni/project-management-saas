import { ArrowRight, Building2, Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetWorkspacesQuery } from "@/features/workspace/workspaceApi";
import WorkspaceIcon from "@/features/workspace/components/WorkspaceIcon";

const CreateWorkspaceDialog = lazy(
  () => import("@/features/workspace/components/CreateWorkspaceDialog"),
);

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const [isRetryingDashboard, setIsRetryingDashboard] = useState(false);

  const { data, isLoading, isError, error, refetch } = useGetWorkspacesQuery();

  const workspaces = (data?.data ?? []).filter(
    (workspace) =>
      workspace?._id &&
      typeof workspace.name === "string" &&
      workspace.name.trim().length > 0,
  );

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const handleRetryDashboard = async () => {
    setIsRetryingDashboard(true);

    try {
      await refetch().unwrap();
    } catch {
    } finally {
      setIsRetryingDashboard(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-6 lg:px-8">
        <header>
          <p className="text-sm text-muted-foreground">Dashboard</p>

          <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Good evening, {firstName}.
            </h1>
          </div>
        </header>

        {isLoading && !isRetryingDashboard && <DashboardSkeleton />}

        {(isError || isRetryingDashboard) && (
          <section className="mt-8">
            <ErrorState
              title="Couldn't load your workspaces"
              description={
                error?.data?.message ||
                "We couldn't fetch your workspaces. Please try again."
              }
              onRetry={handleRetryDashboard}
              isRetrying={isRetryingDashboard}
            />
          </section>
        )}

        {!isLoading &&
          !isError &&
          !isRetryingDashboard &&
          workspaces.length === 0 && (
            <section className="mt-8">
              <div className="flex min-h-100 flex-col items-center justify-center rounded-xl border border-border bg-card px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>

                <h2 className="mt-5 text-lg font-semibold tracking-tight">
                  Create your workspace
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Workspaces keep your projects, tasks, and team members
                  organized in one place.
                </p>

                <Button
                  type="button"
                  onClick={() => setIsCreateWorkspaceOpen(true)}
                  className="mt-6 cursor-pointer"
                >
                  <Plus data-icon="inline-start" />
                  Create workspace
                </Button>
              </div>
            </section>
          )}

        {!isLoading &&
          !isError &&
          !isRetryingDashboard &&
          workspaces.length > 0 && (
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold tracking-tight">
                    Your workspaces
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Select a workspace to continue.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateWorkspaceOpen(true)}
                  className="cursor-pointer"
                >
                  <Plus data-icon="inline-start" />
                  <span className="hidden sm:inline">Create workspace</span>
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {workspaces.map((workspace) => {
                  return (
                    <Link
                      key={workspace._id}
                      to={`/dashboard/workspaces/${workspace._id}`}
                      className="group flex min-h-55 cursor-pointer flex-col rounded-xl border border-border bg-card p-5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-start justify-between">
                        <WorkspaceIcon
                          workspace={workspace}
                          className="h-11 w-11 rounded-xl text-sm font-semibold"
                        />
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </div>

                      <div className="mt-5">
                        <h3 className="truncate text-base font-semibold tracking-tight">
                          {workspace.name}
                        </h3>

                        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
                          {workspace.description || "No description provided."}
                        </p>
                      </div>

                      <div className="mt-auto pt-6">
                        <p className="text-xs text-muted-foreground">
                          Open workspace
                        </p>

                        <span className="mt-1 inline-flex items-center text-sm font-medium text-foreground">
                          View workspace
                          <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsCreateWorkspaceOpen(true)}
                  className="group flex min-h-55 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-5 text-center transition-colors hover:border-foreground/20 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted transition-colors group-hover:bg-muted/80">
                    <Plus className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <h3 className="mt-4 text-sm font-semibold">
                    Create workspace
                  </h3>

                  <p className="mt-1 max-w-50 text-xs leading-5 text-muted-foreground">
                    Start a new workspace for your projects and team.
                  </p>
                </button>
              </div>
            </section>
          )}
      </div>
      {isCreateWorkspaceOpen && (
        <Suspense fallback={null}>
          <CreateWorkspaceDialog
            open={isCreateWorkspaceOpen}
            onOpenChange={setIsCreateWorkspaceOpen}
          />
        </Suspense>
      )}
    </div>
  );
};

const DashboardSkeleton = () => {
  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-4 w-48 rounded-md" />
        </div>

        <Skeleton className="h-9 w-10 rounded-md sm:h-9 sm:w-40" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex min-h-55 flex-col rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-11 w-11 rounded-xl" />
              <Skeleton className="h-4 w-4 rounded-md" />
            </div>

            <div className="mt-5 space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3.5 w-20 rounded-md" />
            </div>

            <div className="mt-auto space-y-2 pt-6">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </div>
          </div>
        ))}

        <div className="flex min-h-55 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-5">
          <Skeleton className="h-11 w-11 rounded-xl" />

          <Skeleton className="mt-4 h-4 w-28 rounded-md" />

          <Skeleton className="mt-2 h-3 w-48 rounded-md" />
          <Skeleton className="mt-1 h-3 w-40 rounded-md" />
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
