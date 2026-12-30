import { Outlet } from "react-router-dom";

import AuthenticatedNavbar from "@/components/layout/AuthenticatedNavbar";
import { WorkspaceQueryProvider } from "@/features/workspace/context/WorkspaceQueryProvider";

export const RootLayout = () => {
  return (
    <WorkspaceQueryProvider>
      <div className="min-h-screen bg-background text-foreground">
        <AuthenticatedNavbar />

        <main>
          <Outlet />
        </main>
      </div>
    </WorkspaceQueryProvider>
  );
};
