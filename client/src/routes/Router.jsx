import { createBrowserRouter } from "react-router-dom";

import NotFoundPage from "@/components/feedback/error/NotFoundPage";
import RouteErrorPage from "@/components/feedback/error/RouteErrorPage";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RootLayout } from "@/components/layout/RootLayout";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";

import ProtectedRoute from "./ProtectedRoute";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "/",
        lazy: async () => ({ Component: (await import("@/pages/public/Home")).default }),
      },

      {
        path: "/auth",
        element: <AuthLayout />,
        children: [
          {
            path: "verify-email/:token",
            lazy: async () => ({ Component: (await import("@/pages/auth/VerifyEmail")).default }),
          },
          {
            path: "register",
            lazy: async () => ({ Component: (await import("@/pages/auth/Register")).default }),
          },
          {
            path: "login",
            lazy: async () => ({ Component: (await import("@/pages/auth/Login")).default }),
          },
          {
            path: "forgot-password",
            lazy: async () => ({ Component: (await import("@/pages/auth/ForgotPassword")).default }),
          },
          {
            path: "reset-password/:token",
            lazy: async () => ({ Component: (await import("@/pages/auth/ResetPassword")).default }),
          },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <RootLayout />,
            children: [
              {
                path: "/dashboard",
                children: [
                  {
                    element: <DashboardLayout />,
                    children: [
                      { index: true, lazy: async () => ({ Component: (await import("@/pages/user/Dashboard")).default }) },
                      { path: "notifications", lazy: async () => ({ Component: (await import("@/pages/user/Notification")).default }) },
                      { path: "profile", lazy: async () => ({ Component: (await import("@/pages/user/Profile")).default }) },
                      { path: "settings", lazy: async () => ({ Component: (await import("@/pages/user/Settings")).default }) },
                    ],
                  },
                  {
                    path: "workspaces/:workspaceId",
                    element: <WorkspaceLayout />,
                    children: [
                      { index: true, lazy: async () => ({ Component: (await import("@/pages/user/Workspace")).default }) },
                      { path: "projects", lazy: async () => ({ Component: (await import("@/pages/user/Projects")).default }) },
                      {
                        path: "projects/:projectId",
                        lazy: async () => ({ Component: (await import("@/pages/user/ProjectDetailPage")).default }),
                      },
                      {
                        path: "projects/:projectId/tasks/:taskId",
                        lazy: async () => ({ Component: (await import("@/pages/user/TaskDetailPage")).default }),
                      },
                      { path: "tasks", lazy: async () => ({ Component: (await import("@/pages/user/WorkspaceTasksPage")).default }) },
                      { path: "activity", lazy: async () => ({ Component: (await import("@/pages/user/Activity")).default }) },
                      { path: "members", lazy: async () => ({ Component: (await import("@/pages/user/MembersPage")).default }) },
                      { path: "settings", lazy: async () => ({ Component: (await import("@/pages/user/WorkspaceSettings")).default }) },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);

export default router;
