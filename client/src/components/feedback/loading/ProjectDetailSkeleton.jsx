import React from "react";

import { Skeleton } from "@/components/ui/skeleton";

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
        <div className="border-b border-border p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <Skeleton className="h-5 w-12" />
                <Skeleton className="mt-2 h-4 w-48 max-w-full" />
              </div>

              <Skeleton className="h-10 w-full rounded-md sm:w-32" />
            </div>

            <div className="flex flex-col gap-3 lg:flex-row">
              <Skeleton className="h-10 w-full rounded-md lg:w-64" />

              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-10 w-full rounded-md lg:w-40"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
            >
              <Skeleton className="size-7 shrink-0 rounded-md" />

              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-2/3 max-w-64" />

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex items-center gap-1">
                      <Skeleton className="size-3.5 rounded-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>

                    <div className="flex items-center gap-1">
                      <Skeleton className="size-3.5 rounded-sm" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-md sm:hidden" />
                  </div>
                </div>

                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                  <Skeleton className="h-6 w-16 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailSkeleton;
