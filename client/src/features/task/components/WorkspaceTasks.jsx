import { useState } from "react";
import { ListTodo, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/feedback/error/ErrorState";

import WorkspaceTaskFilters from "@/features/task/components/WorkspaceTaskFilters";
import WorkspaceTaskRow from "@/features/task/components/WorkspaceTaskRow";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const WorkspaceTasks = ({
  workspaceId,

  search,
  setSearch,
  setSearchParams,

  searchParam,
  statusParam,
  priorityParam,
  assigneeParam,
  projectParam,
  sortByParam,
  sortOrderParam,

  tasks,
  loadedPages,
  hasMore,

  isRefreshingTasks,
  tasksLoadError,
  isRetryingTasks,

  loadTasks,
  handleTasksRetry,
}) => {
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const hasActiveFilters = Boolean(
    searchParam ||
    statusParam ||
    priorityParam ||
    assigneeParam ||
    projectParam ||
    sortByParam !== "createdAt" ||
    sortOrderParam !== "desc",
  );

  const handleLoadMore = async () => {
    if (isLoadingMore || isRefreshingTasks || !hasMore || loadedPages === 0)
      return;

    setIsLoadingMore(true);

    try {
      await loadTasks(loadedPages + 1);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to load more tasks.",
        description: getErrorMessage(error),
        priority: "high",
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-border bg-card">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-base font-semibold">All tasks</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Tasks across all projects in this workspace.
            </p>
          </div>

          <WorkspaceTaskFilters
            workspaceId={workspaceId}
            search={search}
            setSearch={setSearch}
            setSearchParams={setSearchParams}
            statusParam={statusParam}
            priorityParam={priorityParam}
            assigneeParam={assigneeParam}
            projectParam={projectParam}
            sortByParam={sortByParam}
          />
        </div>
      </div>

      {isRefreshingTasks && tasks.length === 0 && !tasksLoadError ? (
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-3 px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>

                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-md" />
                  <Skeleton className="hidden h-6 w-16 rounded-md sm:block" />
                </div>
              </div>

              <div className="flex gap-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : tasksLoadError && tasks.length === 0 ? (
        <div className="p-6">
          <ErrorState
            title="Unable to load workspace tasks"
            description={
              tasksLoadError?.data?.message ||
              "Something went wrong while loading workspace tasks."
            }
            onRetry={handleTasksRetry}
            isRetrying={isRetryingTasks}
          />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted">
            <ListTodo className="size-5 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-sm font-semibold">No tasks found</h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {hasActiveFilters
              ? "No tasks match your current filters. Try adjusting your search or filters."
              : "There are no tasks in this workspace yet."}
          </p>

          {hasActiveFilters && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearch("");

                setSearchParams({}, { replace: true });
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="divide-y divide-border">
            {tasks.map((task) => (
              <WorkspaceTaskRow
                key={task._id}
                task={task}
                workspaceId={workspaceId}
              />
            ))}
          </div>

          {hasMore ? (
            <div className="flex justify-center border-t border-border px-5 py-5">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={isLoadingMore || isRefreshingTasks}
                className="cursor-pointer"
              >
                {isLoadingMore && <Loader2 className="size-4 animate-spin" />}

                {isLoadingMore ? "Loading..." : "Load more tasks"}
              </Button>
            </div>
          ) : (
            <div className="border-t border-border px-5 py-4 text-center text-xs text-muted-foreground">
              You've reached the end of the task list.
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default WorkspaceTasks;
