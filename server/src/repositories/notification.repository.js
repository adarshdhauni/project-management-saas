import Notification from "../models/notification.model.js";

const deleteByWorkspace = (workspace, options) => Notification.deleteMany({ workspace }, options);
const deleteByProject = (workspace, projectId, options) => Notification.deleteMany({
  workspace, "metadata.projectId": projectId,
}, options);
const deleteByTask = (workspace, taskId, options) => Notification.deleteMany({
  workspace, entityType: "Task", entityId: taskId,
}, options);

const create = async (notificationData, options = {}) => {
  const [notification] = await Notification.create([notificationData], options);

  return notification;
};

const findById = (notificationId, options = {}) => {
  return Notification.findById(notificationId, null, options)
    .populate("actor", "name")
    .populate("workspace", "name");
};

const findAllByRecipient = async (recipientId, filters = {}, options = {}) => {
  const { read, page = 1, limit = 20 } = filters;

  const query = {
    recipient: recipientId,
  };

  if (read !== undefined) {
    query.read = read;
  }

  const skip = (page - 1) * limit;

  const unreadQuery = {
    recipient: recipientId,
    read: false,
  };

  const allQuery = {
    recipient: recipientId,
  };

  const [notifications, total, unreadCount, allCount] = await Promise.all([
    Notification.find(query, null, options)
      .populate("actor", "name")
      .populate("workspace", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Notification.countDocuments(query),

    Notification.countDocuments(unreadQuery),

    Notification.countDocuments(allQuery),
  ]);

  return {
    notifications,
    unreadCount,
    allCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const updateById = (notificationId, updateData, options = {}) => {
  return Notification.findByIdAndUpdate(notificationId, updateData, {
    returnDocument: "after",
    ...options,
  });
};

const markAllAsRead = (recipientId, options = {}) => {
  return Notification.updateMany(
    {
      recipient: recipientId,
      read: false,
    },
    {
      read: true,
    },
    options,
  );
};

const deleteById = (notificationId, options = {}) => {
  return Notification.findByIdAndDelete(notificationId, options);
};

const notificationRepository = {
  deleteByWorkspace,
  deleteByProject,
  deleteByTask,
  create,
  findById,
  findAllByRecipient,
  updateById,
  markAllAsRead,
  deleteById,
};

export default notificationRepository;
