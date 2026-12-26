import { Bell, Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import NotificationItemSkeleton from "@/components/feedback/loading/NotificationItemSkeleton";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import NotificationList from "@/features/notification/components/NotificationList";
import NotificationPagination from "@/features/notification/components/NotificationPagination";
import {
  useDeleteNotificationMutation,
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
} from "@/features/notification/notificationApi";
import { useNotificationActions } from "@/hooks/useNotificationActions";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const Notifications = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filterParam = searchParams.get("filter");
  const pageParam = searchParams.get("page");

  const filter = filterParam === "unread" ? "unread" : "all";

  const isValidPage =
    pageParam !== null &&
    Number.isSafeInteger(Number(pageParam)) &&
    Number(pageParam) > 0;

  const page = isValidPage ? Number(pageParam) : 1;
  const read = filter === "unread" ? false : undefined;

  const [acceptingNotificationId, setAcceptingNotificationId] = useState(null);
  const [decliningNotificationId, setDecliningNotificationId] = useState(null);
  const [deletingNotificationId, setDeletingNotificationId] = useState(null);
  const [isRetryingNotifications, setIsRetryingNotifications] = useState(false);

  const notificationsRef = useRef(null);
  const previousPage = useRef(page);

  const { data, isLoading, isError, error, isFetching, refetch } =
    useGetNotificationsQuery({
      page,
      limit: 20,
      read,
    });

  const [markAllNotificationsAsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsAsReadMutation();

  const {
    handleRetryNotifications,
    handleNotificationClick,
    handleAcceptInvitation,
    handleDeclineInvitation,
  } = useNotificationActions({
    toast,
    refetch,
    setIsRetryingNotifications,
    setAcceptingNotificationId,
    setDecliningNotificationId,
  });

  const [deleteNotification] = useDeleteNotificationMutation();

  const notifications = data?.data?.notifications ?? [];
  const unreadCount = data?.data?.unreadCount ?? 0;
  const allCount = data?.data?.allCount ?? 0;
  const pagination = data?.data?.pagination;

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

    notificationsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [page]);

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead().unwrap();

      toast.add({
        type: "success",
        title: "All notifications marked as read",
        priority: "high",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to mark notifications as read",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  const handleDeleteNotification = useCallback(
    async (notification) => {
      setDeletingNotificationId(notification._id);

      try {
        await deleteNotification(notification._id).unwrap();

        toast.add({
          type: "success",
          title: "Notification deleted",
          priority: "high",
        });

        if (notifications.length === 1 && page > 1) {
          setSearchParams((params) => {
            params.set("page", String(page - 1));
            return params;
          });
        }
      } catch (error) {
        toast.add({
          type: "error",
          title: "Failed to delete notification",
          description: getErrorMessage(error),
          priority: "high",
        });
      } finally {
        setDeletingNotificationId(null);
      }
    },
    [deleteNotification, notifications.length, page, setSearchParams],
  );

  const handleFilterChange = (value) => {
    setSearchParams(value === "all" ? {} : { filter: value });
  };

  return (
    <div
      ref={notificationsRef}
      className="mx-auto w-full max-w-4xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Stay up to date with activity across your workspaces.
          </p>
        </div>
        {!isLoading && !isError && unreadCount > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={handleMarkAllAsRead}
            disabled={isMarkingAllRead}
            className="w-full cursor-pointer sm:w-auto"
          >
            {isMarkingAllRead ? (
              <>
                <Spinner data-icon="inline-start" />
                Marking...
              </>
            ) : (
              <>
                <Check data-icon="inline-start" />
                Mark all as read
              </>
            )}
          </Button>
        )}
      </div>
      <section className="mt-8">
        <div className="flex items-center gap-1 border-b border-border">
          <button
            type="button"
            onClick={() => handleFilterChange("all")}
            className={`cursor-pointer px-3 py-2 text-sm font-medium transition-colors ${
              filter === "all"
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All
            {allCount > 0 && (
              <span className="ml-1.5 text-xs text-muted-foreground">
                ({allCount})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange("unread")}
            className={`cursor-pointer px-3 py-2 text-sm font-medium transition-colors ${
              filter === "unread"
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Unread
            {unreadCount > 0 && (
              <span className="ml-1.5 text-xs text-muted-foreground">
                ({unreadCount})
              </span>
            )}
          </button>
        </div>
        {isLoading && !isRetryingNotifications && (
          <div className="divide-y divide-border space-y-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <NotificationItemSkeleton
                key={index}
                isUnread={index < 3}
                isInvitation={index === 0 || index === 3}
                showActions={index === 0}
              />
            ))}
          </div>
        )}
        {(isError || isRetryingNotifications) && (
          <ErrorState
            title="Couldn't load notifications"
            description={
              error?.data?.message ||
              "We couldn't load your notifications. Please try again."
            }
            onRetry={handleRetryNotifications}
            isRetrying={isRetryingNotifications}
            className="py-16"
          />
        )}
        {!isLoading &&
          !isError &&
          !isRetryingNotifications &&
          notifications.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Bell className="h-5 w-5 text-muted-foreground" />
              </div>

              <p className="mt-4 text-sm font-medium">
                {filter === "unread"
                  ? "No unread notifications"
                  : "No notifications"}
              </p>

              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                {filter === "unread"
                  ? "You're all caught up."
                  : "You'll see workspace activity and updates here."}
              </p>
            </div>
          )}
        {!isLoading &&
          !isError &&
          !isRetryingNotifications &&
          notifications.length > 0 && (
            <>
              <NotificationList
                notifications={notifications}
                acceptingNotificationId={acceptingNotificationId}
                decliningNotificationId={decliningNotificationId}
                deletingNotificationId={deletingNotificationId}
                onNotificationClick={handleNotificationClick}
                onAcceptInvitation={handleAcceptInvitation}
                onDeclineInvitation={handleDeclineInvitation}
                onDeleteNotification={handleDeleteNotification}
              />

              {pagination?.totalPages > 1 && (
                <NotificationPagination
                  pagination={pagination}
                  page={page}
                  setSearchParams={setSearchParams}
                  isFetching={isFetching}
                />
              )}
            </>
          )}
      </section>
    </div>
  );
};

export default Notifications;
