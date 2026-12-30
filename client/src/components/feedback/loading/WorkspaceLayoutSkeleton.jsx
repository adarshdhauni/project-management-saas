import WorkspaceSkeleton from "@/components/feedback/loading/WorkspaceSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { navItems } from "@/constants/workspace-sidebar.constants";

const WorkspaceLayoutSkeleton = () => {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card sm:block">
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col">
          <nav
            aria-label="Loading workspace navigation"
            aria-busy="true"
            className="flex-1 space-y-1 p-4"
          >
            {navItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5"
              >
                <Skeleton className="size-4 shrink-0 rounded-md" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex h-14.25 items-center border-b border-border px-4 sm:hidden">
          <Skeleton className="size-9 rounded-md" />
        </div>

        <main aria-busy="true" aria-label="Loading workspace">
          <WorkspaceSkeleton />
        </main>
      </div>
    </div>
  );
};

export default WorkspaceLayoutSkeleton;
