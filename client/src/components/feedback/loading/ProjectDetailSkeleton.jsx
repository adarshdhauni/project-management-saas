import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

const ProjectDetailSkeleton = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-1.5">
        <Skeleton className="size-4 rounded-sm" />
        <Skeleton className="h-4 w-14" />
      </div>

      <section className="mt-5 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <Skeleton className="size-12 shrink-0 rounded-xl" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-7 w-40 sm:h-8 sm:w-52" />
                <Skeleton className="h-5 w-16 rounded-md" />
              </div>

              <div className="mt-1.5 space-y-2">
                <Skeleton className="h-4 w-full max-w-md" />
                <Skeleton className="h-4 w-3/4 max-w-sm" />
              </div>

              <div className="mt-3 flex items-center gap-1.5">
                <Skeleton className="size-3.5 rounded-full" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          </div>

          <Skeleton className="size-8 shrink-0 rounded-lg" />
        </div>
      </section>

      <div className="mt-6 rounded-xl border border-border bg-card">
        <div className="border-b border-border p-5">
          <Skeleton className="h-5 w-28" />
        </div>

        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="size-4 rounded" />

              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-52" />
                <Skeleton className="h-3 w-32" />
              </div>

              <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
              <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailSkeleton;
