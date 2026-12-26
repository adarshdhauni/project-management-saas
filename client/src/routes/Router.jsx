import React, { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";

const Register = lazy(() => import("@/pages/auth/Register"));
const Login = lazy(() => import("@/pages/auth/Login"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));
const Home = lazy(() => import("@/pages/public/Home"));
const Dashboard = lazy(() => import("@/pages/user/Dashboard"));
const Notification = lazy(() => import("@/pages/user/Notification"));
const Profile = lazy(() => import("@/pages/user/Profile"));
const Settings = lazy(() => import("@/pages/user/Settings"));
const Workspace = lazy(() => import("@/pages/user/Workspace"));
const Projects = lazy(() => import("@/pages/user/Projects"));
const Activity = lazy(() => import("@/pages/user/Activity"));
const MembersPage = lazy(() => import("@/pages/user/MembersPage"));
const WorkspaceSettings = lazy(() => import("@/pages/user/WorkspaceSettings"));
const ProjectDetailPage = lazy(() => import("@/pages/user/ProjectDetailPage"));
const TaskDetailPage = lazy(() => import("@/pages/user/TaskDetailPage"));
const WorkspaceTasksPage = lazy(
  () => import("@/pages/user/WorkspaceTasksPage"),
);
import RouteErrorPage from "@/components/feedback/error/RouteErrorPage";

import { AppLayout } from "@/components/layout/AppLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RootLayout } from "@/components/layout/RootLayout";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";

import ProtectedRoute from "./ProtectedRoute";
import NotFoundPage from "@/components/feedback/error/NotFoundPage";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "/",
        element: <Home />,
      },

      {
        path: "/auth",
        element: <AuthLayout />,
        children: [
          {
            path: "register",
            element: <Register />,
          },
          {
            path: "login",
            element: <Login />,
          },
          {
            path: "forgot-password",
            element: <ForgotPassword />,
          },
          {
            path: "reset-password/:token",
            element: <ResetPassword />,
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
                      { index: true, element: <Dashboard /> },
                      { path: "notifications", element: <Notification /> },
                      { path: "profile", element: <Profile /> },
                      { path: "settings", element: <Settings /> },
                    ],
                  },
                  {
                    path: "workspaces/:workspaceId",
                    element: <WorkspaceLayout />,
                    children: [
                      { index: true, element: <Workspace /> },
                      { path: "projects", element: <Projects /> },
                      {
                        path: "projects/:projectId",
                        element: <ProjectDetailPage />,
                      },
                      {
                        path: "projects/:projectId/tasks/:taskId",
                        element: <TaskDetailPage />,
                      },
                      { path: "tasks", element: <WorkspaceTasksPage /> },
                      { path: "activity", element: <Activity /> },
                      { path: "members", element: <MembersPage /> },
                      { path: "settings", element: <WorkspaceSettings /> },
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
