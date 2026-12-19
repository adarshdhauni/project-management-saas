import { useMarkNotificationAsReadMutation } from "@/features/notification/notificationApi";
import {
  useAcceptInvitationMutation,
  useDeclineInvitationMutation,
} from "@/features/workspace/workspaceApi";
import { getNotificationPath } from "@/utils/notification.utils";
import { useNavigate } from "react-router-dom";

const WORKSPACE_DEPENDENT_NOTIFICATION_TYPES = new Set([
  "workspace.invited",
  "workspace.logo_updated",
  "workspace.logo_removed",
  "member.role_changed",
  "task.assigned",
]);

export const useNotificationActions = ({
  toast,
  refetch,
  setIsRetryingNotifications,
  setAcceptingNotificationId,
  setDecliningNotificationId,
}) => {
  const [markNotificationAsRead] = useMarkNotificationAsReadMutation();
  const [acceptInvitation] = useAcceptInvitationMutation();
  const [declineInvitation] = useDeclineInvitationMutation();

  const navigate = useNavigate();

  const handleRetryNotifications = async () => {
    setIsRetryingNotifications(true);

    try {
      await refetch().unwrap();
    } catch {
      toast.add({
        type: "error",
        title: "Failed to load notifications.",
        priority: "high",
      });
    } finally {
      setIsRetryingNotifications(false);
    }
  };

  const markAsReadSafely = async (notification) => {
    if (notification.read) return true;

    try {
      await markNotificationAsRead(notification._id).unwrap();
      return true;
    } catch {
      toast.add({
        type: "error",
        title:
          "Action completed, but notification could not be marked as read.",
        priority: "high",
      });

      return false;
    }
  };

  const handleNotificationClick = async (notification) => {
    await markAsReadSafely(notification);

    const requiresWorkspace = WORKSPACE_DEPENDENT_NOTIFICATION_TYPES.has(
      notification.type,
    );

    if (requiresWorkspace && !notification.workspace?._id) {
      toast.add({
        type: "info",
        title: "Workspace unavailable",
        description: `The workspace "${notification.metadata?.workspaceName ?? "this workspace"}" no longer exists.`,
      });

      return;
    }

    if (notification.type === "workspace.invited") {
      switch (notification.invitationStatus) {
        case "pending":
          toast.add({
            type: "info",
            title: "Workspace invitation",
            description: "Use Accept or Decline to respond to this invitation.",
          });
          return;

        case "accepted":
          break;

        case "rejected":
          toast.add({
            type: "info",
            title: "Invitation declined",
            description: `You declined this workspace invitation.`,
          });
          return;

        case "expired":
          toast.add({
            type: "info",
            title: "Invitation expired",
            description: "This workspace invitation has expired.",
          });
          return;

        default:
          toast.add({
            type: "info",
            title: "Invitation unavailable",
            description: "This invitation is no longer available.",
          });
          return;
      }
    }

    const path = getNotificationPath(notification);

    if (path) {
      navigate(path);
    } else {
      toast.add({
        type: "info",
        title: "No destination available",
        description: "There is no page to open for this notification.",
      });
    }
  };

  const handleAcceptInvitation = async (notification) => {
    const notificationId = notification._id;
    const invitationId = notification.metadata?.invitationId;

    if (!invitationId) {
      toast.add({
        type: "error",
        title: "Invitation information is missing.",
        priority: "high",
      });
      return;
    }

    setAcceptingNotificationId(notificationId);

    try {
      await acceptInvitation(invitationId).unwrap();

      toast.add({
        type: "success",
        title: "Invitation accepted.",
        priority: "high",
      });

      await markAsReadSafely(notification);

      const workspaceId = notification.workspace?._id;

      if (!workspaceId) {
        toast.add({
          type: "info",
          title: "Workspace unavailable",
          description: `The workspace "${notification.metadata?.workspaceName ?? "this workspace"}" is no longer available.`,
        });

        return;
      }

      navigate(`/dashboard/workspaces/${workspaceId}`);
    } catch (error) {
      toast.add({
        type: "error",
        title: error?.data?.message || "Failed to accept invitation.",
        priority: "high",
      });
    } finally {
      setAcceptingNotificationId(null);
    }
  };

  const handleDeclineInvitation = async (notification) => {
    const notificationId = notification._id;
    const invitationId = notification.metadata?.invitationId;

    if (!invitationId) {
      toast.add({
        type: "error",
        title: "Invitation information is missing.",
        priority: "high",
      });
      return;
    }

    setDecliningNotificationId(notificationId);

    try {
      await declineInvitation(invitationId).unwrap();

      toast.add({
        type: "success",
        title: "Invitation declined.",
        priority: "high",
      });

      await markAsReadSafely(notification);
    } catch (error) {
      toast.add({
        type: "error",
        title: error?.data?.message || "Failed to decline invitation.",
        priority: "high",
      });
    } finally {
      setDecliningNotificationId(null);
    }
  };

  return {
    handleAcceptInvitation,
    handleDeclineInvitation,
    handleNotificationClick,
    handleRetryNotifications,
    markAsReadSafely,
  };
};
