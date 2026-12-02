import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import SortableTaskRow from "@/features/task/components/SortableTaskRow";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CheckCircle2, Loader2, Plus, Search } from "lucide-react";
import { useMoveTaskMutation } from "@/features/task/taskApi";

const ProjectTasks = ({
  workspaceId,
  projectId,
  search,
  searchParam,
  setSearchParams,
  statusParam,
  priorityParam,
  assigneeParam,
  sortByParam,
  sortOrderParam,
  tasks,
  setTasks,
  isTasksFetching,
  isTasksError,
  loadedPages,
  hasMore,
  isRefreshingTasks,
  openCreateTask,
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

  const handleFilterChange = (key, value) => {
    setSearchParams((params) => {
      if (value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }

      return params;
    });
  };

  const handleSortChange = (value) => {
    setSearchParams((params) => {
      if (value === "position") {
        params.delete("sortBy");
        params.delete("sortOrder");
      } else {
        params.set("sortBy", value);
        params.set("sortOrder", "asc");
      }

      return params;
    });
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || isRefreshingTasks || !hasMore || loadedPages === 0) {
      return;
    }

    setIsLoadingMore(true);

    try {
      await loadTasks(loadedPages + 1);
    } catch {
      toast.add({
        type: "error",
        title: "Failed to load more tasks.",
        priority: "high",
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleDragStart = ({ active }) => {
    if (!canReorder || isReordering) return;

    setActiveTaskId(active.id);
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveTaskId(null);

    if (!canReorder || isReordering || !over || active.id === over.id) {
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
    } catch {
      if (generation === requestGeneration.current) {
        setTasks(tasks);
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

            <Button onClick={openCreateTask} className="w-full sm:w-auto cursor-pointer">
              <Plus className="size-4" />
              Create task
            </Button>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                disabled={isRefreshingTasks}
                className="pl-9"
              />
            </div>

            <Select
              value={statusParam || "all"}
              onValueChange={(value) => handleFilterChange("status", value)}
            >
              <SelectTrigger className="w-full cursor-pointer sm:w-40">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="todo">To do</SelectItem>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="in_review">In review</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={priorityParam || "all"}
              onValueChange={(value) => handleFilterChange("priority", value)}
            >
              <SelectTrigger className="w-full cursor-pointer sm:w-40">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortByParam} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full cursor-pointer sm:w-40">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="position">Position</SelectItem>
                <SelectItem value="createdAt">Created</SelectItem>
                <SelectItem value="dueDate">Due date</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!canReorder && tasks.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Drag-and-drop is available when viewing all tasks in position
              order.
            </p>
          )}
        </div>
      </div>

      {isTasksError && tasks.length === 0 ? (
        <div className="p-6">
          <ErrorState
            title="Unable to load tasks"
            description="Something went wrong while loading the tasks."
            onRetry={handleRetry}
          />
        </div>
      ) : isRefreshingTasks && tasks.length === 0 ? (
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="size-5 rounded" />

              <Skeleton className="size-8 rounded-full" />

              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-32" />
              </div>

              <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
              <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted">
            <CheckCircle2 className="size-5 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-sm font-semibold">No tasks found</h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {searchParam || statusParam || priorityParam || assigneeParam
              ? "Try adjusting your filters."
              : "There are no tasks in this project yet."}
          </p>

          {!searchParam && !statusParam && !priorityParam && !assigneeParam && (
            <Button variant="outline" className="mt-4" onClick={openCreateTask}>
              <Plus className="size-4" />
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
                disabled={isLoadingMore || isReordering}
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

export default ProjectTasks;
