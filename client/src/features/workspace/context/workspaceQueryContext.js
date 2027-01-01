import { createContext, useContext } from "react";

export const WorkspaceQueryContext = createContext(null);

export const useWorkspaceQuery = () => {
  const context = useContext(WorkspaceQueryContext);

  if (!context) {
    throw new Error(
      "useWorkspaceQuery must be used within WorkspaceQueryProvider",
    );
  }

  return context;
};
