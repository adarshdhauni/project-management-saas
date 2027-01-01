import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CheckCircle2, ListTodo, Loader2, Plus } from "lucide-react";
import { memo, useMemo, useState } from "react";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SortableTaskRow from "@/features/task/components/SortableTaskRow";
import TaskFilters from "@/features/task/components/TaskFilters";
import { useMoveTaskMutation } from "@/features/task/taskApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { toast } from "@/utils/toast";

const ProjectTasks = ({
  workspaceId,
  projectId,
  requestGeneration,

  search,
  setSearch,
  searchParam,
  statusParam,
  priorityParam,
  assigneeParam,
  sortByParam,
  sortOrderParam,
  setSearchParams,

  tasks,
  setTasks,
  loadedPages,
  hasMore,

  isTasksFetching,
  tasksLoadError,
  isRetryingTasks,
  isRefreshingTasks,

  openCreateTask,
  handleTasksRetry,
  loadTasks,
}) => {
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(null);

  const [moveTask, { isLoading: isReordering }] = useMoveTaskMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const canReorder =
    !searchParam &&
    !statusParam &&
    !priorityParam &&
    !assigneeParam &&
    sortByParam === "position" &&
    sortOrderParam === "asc";

  const activeTask = useMemo(
    () => tasks.find((task) => task._id === activeTaskId),
    [tasks, activeTaskId],
  );

  const hasActiveFilters = Boolean(
    searchParam || statusParam || priorityParam || assigneeParam,
  );

  const handleClearFilters = () => {
    setSearch("");

    setSearchParams(
      (params) => {
        params.delete("search");
        params.delete("status");
        params.delete("priority");
        params.delete("assignee");
        params.delete("page");

        return params;
      },
      { replace: true },
    );
  };

  const handleLoadMore = async () => {
    if (
      isLoadingMore ||
      isRefreshingTasks ||
      isRetryingTasks ||
      isReordering ||
      !hasMore ||
      loadedPages === 0
    ) {
      return;
    }

    setIsLoadingMore(true);

    try {
      await loadTasks(loadedPages + 1);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to load more tasks",
        description: getErrorMessage(error),
        priority: "high",
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleDragStart = ({ active }) => {
    if (!canReorder || isReordering || isTasksFetching) return;

    setActiveTaskId(active.id);
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveTaskId(null);

    if (
      !canReorder ||
      isReordering ||
      isTasksFetching ||
      !over ||
      active.id === over.id
    ) {
      return;
    }

    const oldIndex = tasks.findIndex((task) => task._id === active.id);

    const newIndex = tasks.findIndex((task) => task._id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const reorderedTasks = arrayMove(tasks, oldIndex, newIndex);

    const movedTask = reorderedTasks[newIndex];

    const beforeTask = reorderedTasks[newIndex + 1] ?? null;

    const generation = requestGeneration.current;

    setTasks(reorderedTasks);

    try {
      await moveTask({
        taskId: movedTask._id,
        beforeTaskId: beforeTask?._id ?? null,
      }).unwrap();
    } catch (error) {
      if (generation === requestGeneration.current) {
        setTasks(tasks);
        toast.add({ type: "error", title: "Could not reorder task", description: getErrorMessage(error) });
      }
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-border bg-card">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold">Tasks</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage tasks in this project.
              </p>
            </div>

            <Button
              onClick={openCreateTask}
              className="w-full sm:w-auto cursor-pointer"
            >
              <Plus className="size-4" />
              Create task
            </Button>
          </div>

          <TaskFilters
            workspaceId={workspaceId}

            search={search}
            setSearch={setSearch}
            setSearchParams={setSearchParams}
            statusParam={statusParam}
            priorityParam={priorityParam}
            assigneeParam={assigneeParam}
            sortByParam={sortByParam}
          />

          {!canReorder && tasks.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Drag-and-drop is available when viewing all tasks sorted by
              position in ascending order.
            </p>
          )}
        </div>
      </div>

      {isRefreshingTasks && tasks.length === 0 && !tasksLoadError ? (
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
            >
              <Skeleton className="size-7 shrink-0 rounded-md" />

              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-2/3 max-w-64" />

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex items-center gap-1">
                      <Skeleton className="size-3.5 rounded-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>

                    <div className="flex items-center gap-1">
                      <Skeleton className="size-3.5 rounded-sm" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-md sm:hidden" />
                  </div>
                </div>

                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                  <Skeleton className="h-6 w-16 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (tasksLoadError || isRetryingTasks) && tasks.length === 0 ? (
        <div className="p-6">
          <ErrorState
            title="Unable to load tasks"
            description={
              tasksLoadError?.data?.message ||
              "Something went wrong while loading tasks."
            }
            onRetry={handleTasksRetry}
            isRetrying={isRetryingTasks}
          />
        </div>
      ) : tasks.length === 0 &&
        !isRetryingTasks &&
        !tasksLoadError &&
        !isRefreshingTasks ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted">
            <ListTodo className="size-5 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-sm font-semibold">No tasks found</h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {hasActiveFilters
              ? "No tasks match your current filters. Try adjusting them or clear all filters."
              : "There are no tasks in this project yet."}
          </p>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 cursor-pointer"
              onClick={handleClearFilters}
            >
              Clear filters
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="mt-4 cursor-pointer"
              onClick={openCreateTask}
            >
              <Plus data-icon="inline-start" />
              Create task
            </Button>
          )}
        </div>
      ) : (
        <>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={tasks.map((task) => task._id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="divide-y divide-border">
                {tasks.map((task) => (
                  <SortableTaskRow
                    key={task._id}
                    task={task}
                    workspaceId={workspaceId}
                    projectId={projectId}
                    isDraggingDisabled={
                      !canReorder || isReordering || isTasksFetching
                    }
                  />
                ))}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeTask ? (
                <div className="rounded-lg border border-border bg-card px-5 py-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="size-4 text-muted-foreground" />

                    <span className="text-sm font-medium">
                      {activeTask.title}
                    </span>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          {isReordering && (
            <div className="flex items-center justify-center gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              Saving new task order...
            </div>
          )}

          {hasMore && (
            <div className="flex justify-center border-t border-border px-5 py-5">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={
                  isLoadingMore ||
                  isReordering ||
                  isRefreshingTasks ||
                  isRetryingTasks
                }
                className="cursor-pointer"
              >
                {isLoadingMore && <Loader2 className="size-4 animate-spin" />}

                {isLoadingMore ? "Loading..." : "Load more tasks"}
              </Button>
            </div>
          )}

          {!hasMore && tasks.length > 0 && (
            <div className="border-t border-border px-5 py-4 text-center text-xs text-muted-foreground">
              You've reached the end of the task list.
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default memo(ProjectTasks);
