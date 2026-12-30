import { Building2 } from "lucide-react";

import getWorkspaceInitials from "@/utils/workspace-initials.utils";

const WorkspaceIcon = ({ workspace, className = "", imageClassName = "" }) => {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-muted text-foreground/70 ${className}`}
    >
      {workspace?.logo ? (
        <img
          src={workspace.logo}
          alt=""
          aria-hidden="true"
          className={`size-full object-cover ${imageClassName}`}
        />
      ) : workspace ? (
        <span>{getWorkspaceInitials(workspace.name ?? "")}</span>
      ) : (
        <Building2 className="h-3.5 w-3.5" />
      )}
    </div>
  );
};

export default WorkspaceIcon;
