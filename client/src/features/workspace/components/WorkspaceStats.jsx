import React from "react";
import { Link } from "react-router-dom";

const WorkspaceStats = ({ stat, Icon }) => {
  return (
    <Link
      to={stat.to}
      className="group rounded-xl border border-border bg-card transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {stat.label}
          </p>

          <p className="mt-1 text-2xl font-semibold tracking-tight">
            {stat.value}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {stat.description}
          </p>
        </div>

        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4.5 text-muted-foreground" />
        </div>
      </div>
    </Link>
  );
};

export default WorkspaceStats;
