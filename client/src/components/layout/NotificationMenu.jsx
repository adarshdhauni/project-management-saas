import { Bell, Check } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import NotificationItem from "@/features/notification/components/NotificationItem";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
} from "@/features/notification/notificationApi";
import { useNotificationActions } from "@/hooks/useNotificationActions";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { toast } from "@/utils/toast";

import NotificationItemSkeleton from "../feedback/loading/NotificationItemSkeleton";

const NotificationMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isRetryingNotifications, setIsRetryingNotifications] = useState(false);

  const [acceptingNotificationId, setAcceptingNotificationId] = useState(null);

  const [decliningNotificationId, setDecliningNotificationId] = useState(null);

  const [open, setOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useGetNotificationsQuery({
    page: 1,
    limit: 5,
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

  const notifications = data?.data?.notifications ?? [];
  const unreadCount = data?.data?.unreadCount ?? 0;

  const isNotificationsPage = location.pathname === "/dashboard/notifications";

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

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          />
        }
      >
        <Bell className="h-4 w-4" />

        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        collisionpadding={8}
        className="flex max-h-[min(32rem,calc(100dvh-1rem))] w-[min(20rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl p-1.5"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <p className="text-sm font-semibold">Notifications</p>

            {unreadCount > 0 && (
              <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {unreadCount} unread
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={isMarkingAllRead}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isMarkingAllRead ? (
                <>
                  <Spinner className="h-3 w-3" />
                  Marking...
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Mark all as read
                </>
              )}
            </button>
          )}
        </div>

        <DropdownMenuSeparator className="my-1.5 shrink-0" />

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {isLoading && !isRetryingNotifications ? (
            <div className="space-y-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <NotificationItemSkeleton
                  key={index}
                  variant="compact"
                  isUnread={index < 3}
                  isInvitation={index === 0 || index === 3}
                  showActions={index === 0}
                />
              ))}
            </div>
          ) : isError || isRetryingNotifications ? (
            <ErrorState
              title="Couldn't load notifications"
              description="We couldn't load your notifications. Please try again."
              onRetry={handleRetryNotifications}
              isRetrying={isRetryingNotifications}
              className="px-4 py-8"
            />
          ) : notifications.length === 0 ? (
            <div className="px-2.5 py-8 text-center">
              <Bell className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">No notifications</p>
              <p className="mt-1 text-xs text-muted-foreground">
                You're all caught up.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  onClick={handleNotificationClick}
                  onAccept={handleAcceptInvitation}
                  onDecline={handleDeclineInvitation}
                  isAccepting={acceptingNotificationId === notification._id}
                  isDeclining={decliningNotificationId === notification._id}
                  variant="compact"
                />
              ))}
            </div>
          )}
        </div>

        {!isLoading &&
          !isError &&
          !isNotificationsPage &&
          !isRetryingNotifications && (
            <div className="shrink-0 pt-1.5">
              <DropdownMenuSeparator className="my-0 mb-1.5" />

              <DropdownMenuItem
                onClick={() => navigate("/dashboard/notifications")}
                className="cursor-pointer justify-center rounded-lg text-sm font-medium"
              >
                View all notifications
              </DropdownMenuItem>
            </div>
          )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationMenu;
