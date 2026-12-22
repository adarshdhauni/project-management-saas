import { Plus } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import getWorkspaceInitials from "@/utils/workspace-initials.utils";
import WorkspaceIcon from "./WorkspaceIcon";

const WorkspaceHeader = ({ workspace, handleCreateProject }) => {
  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <WorkspaceIcon
          workspace={workspace}
          className="size-12 rounded-xl text-base font-semibold bg-primary text-primary-foreground"
        />

        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>

          <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight">
            {workspace.name}
          </h1>

          <p className="mt-1 truncate text-sm text-muted-foreground">
            {workspace.description || "No description provided."}
          </p>
        </div>
      </div>

      <Button
        onClick={handleCreateProject}
        type="button"
        className="w-full cursor-pointer sm:w-auto"
      >
        <Plus data-icon="inline-start" />
        New project
      </Button>
    </section>
  );
};

export default WorkspaceHeader;
