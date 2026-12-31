export const getStatusLabel = (status) => {
  const labels = {
    todo: "To do",
    in_progress: "In progress",
    in_review: "In review",
    done: "Done",
  };

  return labels[status] ?? status;
};

export const getPriorityLabel = (priority) => {
  const labels = {
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
  };

  return labels[priority] ?? priority;
};

export const getStatusBadgeClass = (status) => {
  const classes = {
    todo: "bg-muted text-muted-foreground",
    in_progress: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    in_review: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    done: "bg-green-500/10 text-green-600 dark:text-green-400",
  };

  return classes[status] ?? "bg-muted text-muted-foreground";
};

export const getPriorityBadgeClass = (priority) => {
  const classes = {
    low: "bg-muted text-muted-foreground",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    high: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    urgent: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return classes[priority] ?? "bg-muted text-muted-foreground";
};

export const getRoleLabel = (role) => {
  const labels = {
    owner: "Owner",
    admin: "Admin",
    member: "Member",
  };

  return labels[role] ?? role ?? "Unknown";
};

export const formatDueDate = (date) => {
  if (!date) return "No due date";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
};
