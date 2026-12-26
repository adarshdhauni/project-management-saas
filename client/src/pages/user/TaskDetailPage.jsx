import {
  ArrowLeft,
  CalendarDays,
  CircleDashed,
  Clock3,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { taskStatuses } from "@/constants/task.constants";
import { useGetTaskByIdQuery } from "@/features/task/taskApi";
import { formatRelativeTime } from "@/utils/date.utils";
import {
  formatDueDate,
  getPriorityBadgeClass,
  getPriorityLabel,
  getStatusBadgeClass,
  getStatusLabel,
} from "@/utils/task.utils";
import AccessDeniedPage from "@/components/feedback/error/AccessDeniedPage";

const CommentSection = lazy(
  () => import("@/features/comment/components/CommentSection"),
);
const DeleteTaskDialog = lazy(
  () => import("@/features/task/components/DeleteTaskDialog"),
);
const TaskDialog = lazy(() => import("@/features/task/components/TaskDialog"));

const TaskDetailPage = () => {
  const { workspaceId, projectId, taskId } = useParams();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const targetCommentId = searchParams.get("commentId");

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRetryingTask, setIsRetryingTask] = useState(false);
  const [commentPage, setCommentPage] = useState(1);

  const commentsRef = useRef(null);
  const previousCommentPage = useRef(commentPage);

  const isTargetCommentNavigation = useRef(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetTaskByIdQuery(taskId, {
      skip: !taskId,
    });

  useEffect(() => {
    if (previousCommentPage.current === commentPage) return;

    previousCommentPage.current = commentPage;

    if (isTargetCommentNavigation.current) {
      isTargetCommentNavigation.current = false;
      return;
    }

    commentsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [commentPage]);

  useEffect(() => {
    if (!isLoading && !isFetching && isError && error?.status === 404) {
      navigate(`/dashboard/workspaces/${workspaceId}/projects/${projectId}`, {
        replace: true,
      });
    }
  }, [
    isLoading,
    isFetching,
    isError,
    error,
    workspaceId,
    projectId,
    taskId,
    navigate,
  ]);

  const task = data?.data;
  const status = taskStatuses.find((item) => item.value === task?.status);

  const StatusIcon = status?.icon ?? CircleDashed;

  const handleTaskRetry = async () => {
    if (!taskId) return;

    setIsRetryingTask(true);

    try {
      await refetch().unwrap();
    } catch {
    } finally {
      setIsRetryingTask(false);
    }
  };

  const handleTargetCommentResolved = useCallback(
    (page) => {
      if (page !== commentPage) {
        isTargetCommentNavigation.current = true;
      }

      setCommentPage(page);

      const nextSearchParams = new URLSearchParams(searchParams);
      nextSearchParams.delete("commentId");

      setSearchParams(nextSearchParams, { replace: true });
    },
    [commentPage, searchParams, setSearchParams],
  );

  if (isLoading && !task && !isRetryingTask) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-32" />

        <section className="mt-5 rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-5 border-b border-border p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <Skeleton className="h-7 w-48 max-w-full sm:h-8 sm:w-72" />
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <Skeleton className="h-9 w-16" />
                <Skeleton className="h-9 w-20" />
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <Skeleton className="h-4 w-24" />

            <div className="mt-3 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4 sm:px-6">
            <Skeleton className="size-4 rounded" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-8" />
          </div>

          <div className="p-5 sm:p-6">
            <Skeleton className="h-24 w-full rounded-md" />

            <div className="mt-3 flex items-center justify-between gap-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>

            <div className="mt-6 space-y-6" aria-label="Loading comments">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-full" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <Skeleton className="h-4 w-28 max-w-full" />
                        <Skeleton className="mt-1.5 h-3 w-20 max-w-full" />
                      </div>

                      <Skeleton className="size-8 shrink-0 rounded-lg" />
                    </div>

                    <div className="mt-3 space-y-2">
                      <Skeleton
                        className={`h-4 max-w-full ${
                          index % 3 === 0
                            ? "w-full"
                            : index % 3 === 1
                              ? "w-11/12"
                              : "w-4/5"
                        }`}
                      />

                      {index % 3 !== 2 && (
                        <Skeleton
                          className={`h-4 max-w-full ${
                            index % 3 === 0 ? "w-3/4" : "w-2/5"
                          }`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (isError && error?.status === 403) {
    return <AccessDeniedPage />;
  }

  if ((isError || isRetryingTask) && !task) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load task"
          description={
            error?.data?.message ||
            "Something went wrong while loading this project."
          }
          onRetry={handleTaskRetry}
          isRetrying={isRetryingTask}
        />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={`/dashboard/workspaces/${workspaceId}/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to project
        </Link>
        <section className="mt-5 rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-5 border-b border-border p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                      task.status === "done" ? "bg-green-500/10" : "bg-muted"
                    }`}
                  >
                    <StatusIcon
                      className={`size-4 ${status?.className ?? "text-muted-foreground"}`}
                    />
                  </div>

                  <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    {task.title}
                  </h1>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge
                    variant="secondary"
                    className={`${getStatusBadgeClass(task.status)}`}
                  >
                    {getStatusLabel(task.status)}
                  </Badge>

                  <Badge
                    variant="secondary"
                    className={`${getPriorityBadgeClass(task.priority)}`}
                  >
                    {getPriorityLabel(task.priority)}
                  </Badge>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditOpen(true)}
                  className="cursor-pointer"
                >
                  <Pencil className="size-4" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDeleteOpen(true)}
                  className="text-destructive hover:text-destructive cursor-pointer"
                >
                  <Trash2 className="size-4" />
                  <span className="hidden sm:inline">Delete</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3.5" />
                {task.assignee?.name ?? "Unassigned"}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                {formatDueDate(task.dueDate)}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" />
                Updated {formatRelativeTime(task.updatedAt)}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold">Description</h2>

            <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {task.description || "No description provided."}
            </div>
          </div>
        </section>

        <div ref={commentsRef} className="scroll-mt-20">
          <Suspense fallback={<Skeleton className="h-40 w-full" />}>
            <CommentSection
              taskId={taskId}
              workspaceId={workspaceId}
              commentPage={commentPage}
              setCommentPage={setCommentPage}
              targetCommentId={targetCommentId}
              onTargetCommentResolved={handleTargetCommentResolved}
            />
          </Suspense>
        </div>
      </div>

      {isEditOpen && (
        <Suspense fallback={null}>
          <TaskDialog
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            projectId={projectId}
            workspaceId={workspaceId}
            task={task}
          />
        </Suspense>
      )}

      {isDeleteOpen && (
        <Suspense fallback={null}>
          <DeleteTaskDialog
            open={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            task={task}
            taskId={taskId}
          />
        </Suspense>
      )}
    </>
  );
};

export default TaskDetailPage;
