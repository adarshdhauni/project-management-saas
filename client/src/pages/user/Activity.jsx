import { Activity as ActivityIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetActivitiesQuery } from "@/features/workspace/workspaceApi";
import { getActivityContent } from "@/utils/activity.utils";
import { formatRelativeTime } from "@/utils/date.utils";

const Activity = () => {
  const { workspaceId } = useParams();

  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get("page"));

  const isValidPage =
    pageParam !== null &&
    Number.isSafeInteger(Number(pageParam)) &&
    Number(pageParam) > 0;

  const page = isValidPage ? Number(pageParam) : 1;

  const [isRetryingActivities, setIsRetryingActivities] = useState(false);

  const activityRef = useRef(null);
  const previousPage = useRef(page);

  const { data, isLoading, isError, isFetching, refetch } =
    useGetActivitiesQuery({
      workspaceId,
      page,
      limit: 20,
    });

  const rawActivities = data?.data?.activities ?? [];
  const pagination = data?.data?.pagination;

  const activities = rawActivities.map((activity) => {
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

  useEffect(() => {
    if (pageParam === null || isValidPage) return;

    setSearchParams(
      (params) => {
        params.delete("page");
        return params;
      },
      { replace: true },
    );
  }, [pageParam, isValidPage, setSearchParams]);

  useEffect(() => {
    if (previousPage.current === page) return;

    previousPage.current = page;

    activityRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [page]);

  const handleRetryActivities = async () => {
    setIsRetryingActivities(true);

    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetryingActivities(false);
    }
  };

  const handlePageChange = (event, pageNumber) => {
    event.preventDefault();

    if (page === pageNumber || isFetching) return;

    setSearchParams((params) => {
      if (pageNumber === 1) {
        params.delete("page");
      } else {
        params.set("page", String(pageNumber));
      }

      return params;
    });
  };

  const handlePreviousPage = (event) => {
    event.preventDefault();

    if (!pagination?.hasPreviousPage || isFetching) return;

    setSearchParams((params) => {
      if (page - 1 === 1) {
        params.delete("page");
      } else {
        params.set("page", String(page - 1));
      }

      return params;
    });
  };

  const handleNextPage = (event) => {
    event.preventDefault();

    if (!pagination?.hasNextPage || isFetching) return;

    setSearchParams((params) => {
      params.set("page", String(page + 1));
      return params;
    });
  };

  return (
    <div
      ref={activityRef}
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 scroll-mt-20"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>

        <p className="mt-1 text-sm text-muted-foreground">
          See what’s happening across this workspace.
        </p>
      </div>

      <section className="mt-8">
        {isLoading && !isRetryingActivities ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex gap-3 px-3 py-4 sm:px-4">
                <Skeleton className="size-8 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />

                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : isError || isRetryingActivities ? (
          <ErrorState
            title="Couldn't load activity"
            description="We couldn't load workspace activity. Please try again."
            onRetry={handleRetryActivities}
            isRetrying={isRetryingActivities}
            className="py-16"
          />
        ) : activities.length === 0 &&
          !isRetryingActivities &&
          !isLoading &&
          !isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <ActivityIcon className="h-5 w-5 text-muted-foreground" />
            </div>

            <p className="mt-4 text-sm font-medium">No activity yet</p>

            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Workspace activity will appear here as your team creates and
              updates projects, tasks, and members.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-border">
              {activities.map((activity) => {
                const Icon = activity.icon;

                const content = (
                  <div className="flex gap-3 px-3 py-4 sm:px-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-5">
                        <span className="font-medium">{activity.user}</span>{" "}
                        <span className="text-muted-foreground">
                          {activity.action}
                        </span>{" "}
                        {activity.target && (
                          <span className="font-medium">{activity.target}</span>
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

                      <p className="mt-1 text-xs text-muted-foreground">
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

            {pagination?.totalPages > 1 && (
              <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <Pagination className="mx-0 w-auto sm:justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={handlePreviousPage}
                        className={
                          !pagination.hasPreviousPage || isFetching
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>

                    {Array.from(
                      { length: pagination.totalPages },
                      (_, index) => index + 1,
                    ).map((pageNumber) => (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          href="#"
                          isActive={page === pageNumber}
                          onClick={(event) =>
                            handlePageChange(event, pageNumber)
                          }
                          className={
                            isFetching
                              ? "pointer-events-none cursor-default opacity-60"
                              : "cursor-pointer"
                          }
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={handleNextPage}
                        className={
                          !pagination.hasNextPage || isFetching
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Activity;
