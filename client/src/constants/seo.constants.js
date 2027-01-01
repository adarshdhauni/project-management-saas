export const DEFAULT_TITLE = "Taskflow - Project Management Made Simple";

export const DEFAULT_DESCRIPTION =
  "Taskflow helps teams manage projects, organize tasks, collaborate efficiently, and track project progress in one place.";

export const ROUTE_METADATA = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },

  "/auth/login": {
    title: "Login - Taskflow",
    description:
      "Log in to your Taskflow account to manage your projects and tasks.",
  },

  "/auth/register": {
    title: "Create Account - Taskflow",
    description:
      "Create your Taskflow account and start organizing your projects and tasks.",
  },

  "/auth/forgot-password": {
    title: "Forgot Password - Taskflow",
    description: "Reset your Taskflow account password.",
  },

  "/dashboard": {
    title: "Dashboard - Taskflow",
    description: "View and manage your workspaces and projects in Taskflow.",
  },

  "/dashboard/notifications": {
    title: "Notifications - Taskflow",
    description: "View your latest Taskflow notifications and updates.",
  },

  "/dashboard/profile": {
    title: "My Profile - Taskflow",
    description: "View and manage your Taskflow profile.",
  },

  "/dashboard/settings": {
    title: "Account Settings - Taskflow",
    description: "Manage your Taskflow account settings.",
  },
};

export const getRouteMetadata = (pathname) => {
  if (/^\/auth\/verify-email\/[^/]+$/.test(pathname)) {
    return {
      title: "Verify Email - Taskflow",
      description: "Confirm the email address for your Taskflow account.",
    };
  }

  if (/^\/auth\/reset-password\/[^/]+$/.test(pathname)) {
    return {
      title: "Reset Password - Taskflow",
      description: "Set a new password for your Taskflow account.",
    };
  }

  if (
    /^\/dashboard\/workspaces\/[^/]+\/projects\/[^/]+\/tasks\/[^/]+$/.test(
      pathname,
    )
  ) {
    return {
      title: "Task Details - Taskflow",
      description: "View and manage task details in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/projects\/[^/]+$/.test(pathname)) {
    return {
      title: "Project Details - Taskflow",
      description: "View and manage project details in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+$/.test(pathname)) {
    return {
      title: "Workspace - Taskflow",
      description: "Manage your workspace in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/projects$/.test(pathname)) {
    return {
      title: "Projects - Taskflow",
      description: "View and manage workspace projects in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/tasks$/.test(pathname)) {
    return {
      title: "Tasks - Taskflow",
      description: "View and manage workspace tasks in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/activity$/.test(pathname)) {
    return {
      title: "Workspace Activity - Taskflow",
      description: "View recent workspace activity in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/members$/.test(pathname)) {
    return {
      title: "Workspace Members - Taskflow",
      description: "View and manage workspace members in Taskflow.",
    };
  }

  if (/^\/dashboard\/workspaces\/[^/]+\/settings$/.test(pathname)) {
    return {
      title: "Workspace Settings - Taskflow",
      description: "Manage your workspace settings in Taskflow.",
    };
  }

  return (
    ROUTE_METADATA[pathname] || {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
    }
  );
};
