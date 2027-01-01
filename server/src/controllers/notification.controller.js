import notificationService from "../services/notification.services.js";
import ApiResponse from "../utils/api-response.utils.js";
import asyncHandler from "../utils/async-handler.utils.js";

const getNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.getNotifications(
    req.user._id,
    req.validatedQuery,
  );

  return res
    .status(200)
    .json(new ApiResponse(result, "Notifications fetched successfully."));
});

const getNotificationById = asyncHandler(async (req, res) => {
  const notification = await notificationService.getNotificationById(
    req.user._id,
    req.params.notificationId,
  );

  return res
    .status(200)
    .json(new ApiResponse(notification, "Notification fetched successfully."));
});

const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationAsRead(
    req.user._id,
    req.params.notificationId,
  );

  return res
    .status(200)
    .json(new ApiResponse(notification, "Notification marked as read."));
});

const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllNotificationsAsRead(
    req.user._id,
  );

  return res
    .status(200)
    .json(new ApiResponse(result, "All notifications marked as read."));
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(
    req.user._id,
    req.params.notificationId,
  );

  return res
    .status(200)
    .json(new ApiResponse(null, "Notification deleted successfully."));
});

const notificationController = {
  getNotifications,
  getNotificationById,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};

export default notificationController;
