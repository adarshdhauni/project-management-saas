import { Suspense, useState } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";

import AccessDeniedPage from "@/components/feedback/error/AccessDeniedPage";
import ErrorState from "@/components/feedback/error/ErrorState";
import WorkspaceLayoutSkeleton from "@/components/feedback/loading/WorkspaceLayoutSkeleton";
import WorkspaceSkeleton from "@/components/feedback/loading/WorkspaceSkeleton";
import PageTransition from "@/components/shared/PageTransition";
import { useGetMyWorkspaceMembershipQuery } from "@/features/workspace/workspaceApi";

import MobileWorkspaceSidebar from "./MobileWorkspaceSidebar";
import WorkspaceSidebar from "./WorkspaceSidebar";

export const WorkspaceLayout = () => {
  const { workspaceId } = useParams();

  const [isRetrying, setIsRetrying] = useState(false);

  const {
    data: membershipData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMyWorkspaceMembershipQuery(workspaceId, {
    skip: !workspaceId,
  });

  const membership = membershipData?.data;

  const handleRetry = async () => {
    if (!workspaceId) return;

    setIsRetrying(true);

    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetrying(false);
    }
  };

  if (isLoading && !isRetrying) {
    return <WorkspaceLayoutSkeleton />;
  }

  if (isError && error?.status === 404 && !isRetrying) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isError && error?.status === 403 && !isRetrying) {
    return <AccessDeniedPage />;
  }

  if (isError || isRetrying || !membership) {
    return (
      <ErrorState
        title="Unable to load workspace"
        description={
          error?.data?.message ||
          "We couldn't load this workspace. Please try again."
        }
        onRetry={handleRetry}
        isRetrying={isRetrying}
      />
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <WorkspaceSidebar />

      <div className="min-w-0 flex-1">
        <MobileWorkspaceSidebar />

        <main>
          <Suspense fallback={<WorkspaceSkeleton />}>
            <PageTransition>
              <Outlet />
            </PageTransition>
          </Suspense>
        </main>
      </div>
    </div>
  );
};
