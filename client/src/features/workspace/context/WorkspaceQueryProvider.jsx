import { useCallback, useState } from "react";

import { useGetWorkspacesQuery } from "@/features/workspace/workspaceApi";

import { WorkspaceQueryContext } from "./workspaceQueryContext";

export const WorkspaceQueryProvider = ({ children }) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetWorkspacesQuery();

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);

    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetrying(false);
    }
  }, [refetch]);

  return (
    <WorkspaceQueryContext.Provider
      value={{
        data,
        isLoading,
        isFetching,
        isError,
        error,
        isRetrying,
        handleRetry,
      }}
    >
      {children}
    </WorkspaceQueryContext.Provider>
  );
};
