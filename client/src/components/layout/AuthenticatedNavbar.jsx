import {
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Settings,
  User,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogoutMutation } from "@/features/auth/authApi";
import { clearCredentials } from "@/features/auth/authSlice";
import { useGetWorkspacesQuery } from "@/features/workspace/workspaceApi";
import getUserInitials from "@/utils/user-initials.utils";

import ThemeToggle from "../common/ThemeToggle";
import { Skeleton } from "../ui/skeleton";
import { Spinner } from "../ui/spinner";
import { toast } from "../ui/toast";
import NotificationMenu from "./NotificationMenu";
import WorkspaceIcon from "@/features/workspace/components/WorkspaceIcon";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { apiSlice } from "@/redux/api/apiSlice";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const CreateWorkspaceDialog = lazy(
  () => import("@/features/workspace/components/CreateWorkspaceDialog"),
);

const GlobalSearchDialog = lazy(() => import("./GlobalSearchDialog"));

const AuthenticatedNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [isRetryingWorkspaces, setIsRetryingWorkspaces] = useState(false);

  const { data, isLoading, isError, refetch } = useGetWorkspacesQuery();

  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const workspaces = (data?.data ?? []).filter(
    (workspace) =>
      workspace?._id &&
      typeof workspace.name === "string" &&
      workspace.name.trim().length > 0,
  );

  const workspaceId = location.pathname.match(
    /^\/dashboard\/workspaces\/([^/]+)/,
  )?.[1];

  const currentWorkspace = workspaces?.find(
    (workspace) => workspace._id === workspaceId,
  );

  const isDashboardHome = location.pathname === "/dashboard";

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !e.repeat
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleRetryWorkspaces = async () => {
    setIsRetryingWorkspaces(true);

    try {
      await refetch().unwrap();
    } catch {
    } finally {
      setIsRetryingWorkspaces(false);
    }
  };

  const handleSearchResult = (type, item, membership) => {
    switch (type) {
      case "workspace": {
        navigate(`/dashboard/workspaces/${item._id}`);
        break;
      }

      case "project": {
        navigate(
          `/dashboard/workspaces/${item.workspace._id}/projects/${item._id}`,
        );
        break;
      }

      case "task": {
        navigate(
          `/dashboard/workspaces/${item.project.workspace._id}/projects/${item.project._id}/tasks/${item._id}`,
        );
        break;
      }

      case "member": {
        navigate(`/dashboard/workspaces/${membership.workspaceId}/members`);
        break;
      }

      case "comment": {
        navigate(
          `/dashboard/workspaces/${item.workspace._id}/projects/${item.project._id}/tasks/${item.task._id}?commentId=${item._id}`,
        );
        break;
      }

      default:
        break;
    }
  };

  const handleWorkspaceSelect = (id) => {
    navigate(`/dashboard/workspaces/${id}`);
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();

      dispatch(clearCredentials());
      dispatch(apiSlice.util.resetApiState());

      navigate("/auth/login", { replace: true });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to log out. Please try again",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-background/85 text-foreground backdrop-blur-xl">
      <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-sm font-semibold">T</span>
            </div>

            <span className="hidden text-[15px] font-semibold tracking-tight sm:inline">
              TaskFlow
            </span>
          </Link>

          <div className="mx-0.5 hidden h-6 w-px bg-border sm:block" />
          {!isDashboardHome && (
            <Link
              to="/dashboard"
              aria-label="Dashboard"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-10 sm:w-auto sm:gap-2 sm:px-2.5"
            >
              <LayoutDashboard className="h-4 w-4" />

              <span className="hidden text-sm sm:inline">Dashboard</span>
            </Link>
          )}

          {isLoading && !isRetryingWorkspaces ? (
            <div
              aria-label="Loading workspace"
              role="status"
              className="flex h-9 min-w-0 max-w-36 shrink items-center gap-2 rounded-lg px-2 sm:h-10 sm:max-w-56 sm:px-2.5"
            >
              <Skeleton className="h-6 w-6 shrink-0 rounded-md" />

              <Skeleton className="hidden h-3.5 w-24 max-w-full sm:block" />

              <Skeleton className="ml-auto h-3.5 w-3.5 shrink-0 rounded-sm" />

              <span className="sr-only">Loading workspaces...</span>
            </div>
          ) : isError || isRetryingWorkspaces ? (
            <button
              type="button"
              onClick={handleRetryWorkspaces}
              disabled={isRetryingWorkspaces}
              aria-label={isRetryingWorkspaces ? "Retrying" : "Retry"}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-destructive transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 sm:h-10 sm:w-auto sm:gap-2 sm:px-2.5"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
                {isRetryingWorkspaces ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
              </div>

              <span className="hidden text-sm sm:inline">
                {isRetryingWorkspaces ? "Retrying..." : "Retry"}
              </span>
            </button>
          ) : workspaces.length === 0 ? (
            <button
              type="button"
              onClick={() => setIsCreateWorkspaceOpen(true)}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-10 sm:w-auto sm:gap-2 sm:px-2.5"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
                <Plus className="h-3.5 w-3.5" />
              </div>

              <span className="hidden text-sm sm:inline">Create workspace</span>
            </button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Current workspace: ${
                      currentWorkspace?.name ?? "Workspace"
                    }`}
                    className="flex h-9 min-w-0 max-w-36 shrink cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-10 sm:max-w-56 sm:px-2.5"
                  />
                }
              >
                <WorkspaceIcon
                  workspace={currentWorkspace}
                  className="h-6 w-6 rounded-md text-[10px] font-semibold"
                />

                <span className="hidden truncate sm:block">
                  {currentWorkspace?.name ?? "Select workspace"}
                </span>

                <ChevronDown className="ml-auto h-3.5 w-3.5 shrink-0" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                sideOffset={8}
                collisionpadding={8}
                className="flex max-h-[min(32rem,calc(100dvh-1rem))] w-[min(20rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl p-1.5"
              >
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                  {workspaces.map((workspace) => {
                    const isActive = workspace._id === currentWorkspace?._id;

                    return (
                      <DropdownMenuItem
                        key={workspace._id}
                        onClick={() => handleWorkspaceSelect(workspace._id)}
                        className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                      >
                        <WorkspaceIcon
                          workspace={workspace}
                          className="h-7 w-7 rounded-md text-[11px] font-semibold"
                        />

                        <span className="min-w-0 flex-1 truncate">
                          {workspace.name}
                        </span>

                        {isActive && (
                          <Check className="h-4 w-4 shrink-0 text-foreground" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </div>

                <div className="shrink-0 pt-1.5">
                  <DropdownMenuSeparator className="my-0 mb-1.5" />

                  <DropdownMenuItem
                    onClick={() => setIsCreateWorkspaceOpen(true)}
                    className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Plus className="h-3.5 w-3.5" />
                    </div>

                    <span>Create workspace</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            aria-label="Search"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={() => setIsSearchOpen(true)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-auto sm:gap-2 sm:border sm:border-border sm:bg-muted/40 sm:px-3"
          >
            <Search className="h-4 w-4" />

            <span className="hidden text-sm sm:inline">Search</span>

            <kbd className="ml-2 hidden rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:inline">
              Ctrl K
            </kbd>
          </button>

          <ThemeToggle />

          <NotificationMenu />
          <div className="mx-1 h-6 w-px bg-border sm:mx-2" />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-1 rounded-lg p-1 transition-colors hover:bg-muted sm:gap-2 sm:p-1.5 sm:pr-2"
                />
              }
            >
              <Avatar className="size-8 shrink-0">
                <AvatarImage
                  src={user?.avatar ?? undefined}
                  alt={`${user?.name || "User"}'s profile`}
                  className="object-cover"
                />

                <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
                  {getUserInitials(user?.name)}
                </AvatarFallback>
              </Avatar>

              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              collisionpadding={8}
              className="w-[min(14rem,calc(100vw-1rem))] rounded-xl p-1.5"
            >
              <div className="px-2.5 py-2">
                <p className="truncate text-sm font-medium">{user?.name}</p>

                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => navigate("/dashboard/profile")}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
              >
                <User className="h-4 w-4" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => navigate("/dashboard/settings")}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
              >
                <Settings className="h-4 w-4" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isCreateWorkspaceOpen && (
        <Suspense fallback={null}>
          <CreateWorkspaceDialog
            open={isCreateWorkspaceOpen}
            onOpenChange={setIsCreateWorkspaceOpen}
          />
        </Suspense>
      )}

      {isSearchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchDialog
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
            onSelectResult={handleSearchResult}
          />
        </Suspense>
      )}
    </header>
  );
};

export default AuthenticatedNavbar;
