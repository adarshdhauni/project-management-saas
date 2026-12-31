import { Skeleton } from "@/components/ui/skeleton";

const SettingsCardSkeleton = ({ children }) => (
  <div className="rounded-xl border border-border bg-card">{children}</div>
);

const SettingsCardHeaderSkeleton = () => (
  <div className="border-b border-border px-4 py-4 sm:px-5">
    <Skeleton className="h-4 w-28 rounded-md" />
    <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-md" />
  </div>
);

const SettingsActionSkeleton = ({ destructive = false }) => (
  <SettingsCardSkeleton>
    <SettingsCardHeaderSkeleton />

    <div className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-40 max-w-full rounded-md" />
        <Skeleton className="h-3 w-64 max-w-full rounded-md" />
      </div>

      <Skeleton
        className={`h-9 w-full rounded-md sm:w-40 ${
          destructive ? "sm:w-36" : ""
        }`}
      />
    </div>
  </SettingsCardSkeleton>
);

const WorkspaceSettingsSkeleton = ({ isOwner }) => {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Skeleton className="h-9 w-full rounded-md sm:w-32" />
        <Skeleton className="h-9 w-full rounded-md sm:w-32" />
      </div>

      <SettingsCardSkeleton>
        <SettingsCardHeaderSkeleton />

        <div className="space-y-5 px-4 py-5 sm:px-5">
          <div>
            <Skeleton className="h-3.5 w-28 rounded-md" />

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Skeleton className="size-12 shrink-0 rounded-xl" />

              {isOwner && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Skeleton className="h-9 w-32 rounded-md" />
                  <Skeleton className="h-9 w-32 rounded-md" />
                </div>
              )}
            </div>

            <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-md" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-3.5 w-28 rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-3 w-64 max-w-full rounded-md" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-3 w-72 max-w-full rounded-md" />
          </div>
        </div>

        {isOwner && (
          <div className="flex justify-end border-t border-border px-4 py-3 sm:px-5">
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>
        )}
      </SettingsCardSkeleton>

      {isOwner ? <SettingsActionSkeleton /> : <SettingsActionSkeleton />}

      {isOwner && <SettingsActionSkeleton destructive />}
    </div>
  );
};

export default WorkspaceSettingsSkeleton;
