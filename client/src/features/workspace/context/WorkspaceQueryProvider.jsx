import { createContext, useCallback, useContext, useState } from "react";

import { useGetWorkspacesQuery } from "@/features/workspace/workspaceApi";

const WorkspaceQueryContext = createContext(null);

export const WorkspaceQueryProvider = ({ children }) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetWorkspacesQuery();

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);

    try {
      await refetch().unwrap();
    } catch {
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

export const useWorkspaceQuery = () => {
  const context = useContext(WorkspaceQueryContext);

  if (!context) {
    throw new Error(
      "useWorkspaceQuery must be used within WorkspaceQueryProvider",
    );
  }

  return context;
};
