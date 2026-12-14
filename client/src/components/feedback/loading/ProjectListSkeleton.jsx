import React from "react";

import { Skeleton } from "@/components/ui/skeleton";

const ProjectListSkeleton = () => {
  return (
    <div className="px-5 py-4 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-3">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
          </div>
          <Skeleton className="mt-3 h-3 w-28" />
        </div>
        <Skeleton className="size-8 shrink-0 rounded-lg" />
      </div>
    </div>
  );
};

export default ProjectListSkeleton;
