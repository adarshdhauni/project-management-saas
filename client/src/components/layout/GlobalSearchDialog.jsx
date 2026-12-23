import {
  Building2,
  CheckSquare,
  FolderKanban,
  MessageSquare,
  Search,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/Input";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import getUserInitials from "@/utils/user-initials.utils";
import { Skeleton } from "../ui/skeleton";
import ErrorState from "../feedback/error/ErrorState";
import { Button } from "../ui/button";
import { useGlobalSearchQuery } from "@/features/search/searchApi";

const EMPTY_RESULTS = {
  workspaces: [],
  projects: [],
  tasks: [],
  members: [],
  comments: [],
};

const MIN_SEARCH_LENGTH = 2;
const MAX_SEARCH_LENGTH = 100;

const SEARCH_GROUPS = [
  {
    key: "workspaces",
    label: "Workspaces",
    icon: Building2,
  },
  {
    key: "projects",
    label: "Projects",
    icon: FolderKanban,
  },
  {
    key: "tasks",
    label: "Tasks",
    icon: CheckSquare,
  },
  {
    key: "members",
    label: "Members",
    icon: Users,
  },
  {
    key: "comments",
    label: "Comments",
    icon: MessageSquare,
  },
];

function SearchSection({ label, count, children }) {
  if (!count) return null;

  return (
    <section className="space-y-1">
      <div className="flex items-center justify-between px-3 pb-1 pt-3 sm:px-4">
        <h3 className="text-xs font-semibold text-muted-foreground">{label}</h3>

        <span className="text-[11px] tabular-nums text-muted-foreground">
          {count}
        </span>
      </div>

      <div className="space-y-0.5">{children}</div>
    </section>
  );
}

function SearchLoadingState() {
  return (
    <div className="max-h-[min(55vh,28rem)] overflow-y-auto divide-y divide-border">
      {Array.from({ length: 3 }).map((_, sectionIndex) => (
        <section key={sectionIndex} className="space-y-1">
          <div className="flex items-center justify-between px-3 pb-1 pt-3 sm:px-4">
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-3 w-5 rounded-md" />
          </div>

          <div className="space-y-0.5">
            {Array.from({ length: 2 }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="flex items-center gap-3 px-3 py-3 sm:px-4"
              >
                <Skeleton className="size-9 shrink-0 rounded-lg" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full rounded-md" />
                  <Skeleton className="h-3 w-56 max-w-full rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <span className="sr-only">Searching...</span>
    </div>
  );
}

function SearchEmptyState({ icon: Icon, title, description, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-10 items-center justify-center rounded-full bg-muted">
        <Icon className="size-5 text-muted-foreground" />
      </div>

      <p className="mt-4 text-sm font-medium text-foreground">{title}</p>

      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        {description}
      </p>

      {children}
    </div>
  );
}

 function GlobalSearchDialog({ open, onOpenChange, onSelectResult }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isRetrying, setIsRetrying] = useState(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGlobalSearchQuery(debouncedQuery, {
      skip:
        !open ||
        debouncedQuery.trim().length < MIN_SEARCH_LENGTH ||
        debouncedQuery.trim().length > MAX_SEARCH_LENGTH,
    });

  const normalizedResults = {
    ...EMPTY_RESULTS,
    ...data?.data,
  };

  const hasResults = SEARCH_GROUPS.some(
    ({ key }) => normalizedResults[key]?.length > 0,
  );
  const trimmedQuery = query.trim();
  const normalizedDebouncedQuery = debouncedQuery.trim();

  const isQueryValid =
    trimmedQuery.length >= MIN_SEARCH_LENGTH &&
    trimmedQuery.length <= MAX_SEARCH_LENGTH;

  const isDebouncing = trimmedQuery !== normalizedDebouncedQuery;
  const isSearching = isDebouncing || isLoading || isFetching;

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(trimmedQuery);
    }, 400);

    return () => clearTimeout(timeout);
  }, [trimmedQuery]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
    }
  }, [open]);

  const handleRetry = async () => {
    setIsRetrying(true);

    try {
      await refetch();
    } finally {
      setIsRetrying(false);
    }
  };

  const handleQueryChange = (value) => {
    setQuery(value);
  };

  const handleSelect = (type, item, membership) => {
    onSelectResult?.(type, item, membership);
    onOpenChange(false);
  };

  const handleClearSearch = () => {
    setQuery("");
    setDebouncedQuery("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Search</DialogTitle>
          <DialogDescription>
            Search workspaces, projects, tasks, members, and comments.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search anything..."
              aria-label="Search workspaces, projects, tasks, members, and comments"
              value={query}
              maxLength={MAX_SEARCH_LENGTH}
              onChange={(event) => handleQueryChange(event.target.value)}
              className="pl-9"
            />
          </div>

          <div
            className="overflow-hidden rounded-xl border border-border"
            aria-live="polite"
            aria-busy={isSearching}
          >
            {!trimmedQuery || !isQueryValid ? (
              <SearchEmptyState
                icon={Search}
                title="Search your workspace"
                description="Enter at least 2 characters to search."
              />
            ) : isSearching && !isRetrying ? (
              <SearchLoadingState />
            ) : isError || isRetrying ? (
              <ErrorState
                title="Search couldn't be completed"
                description={
                  error?.data?.message ||
                  "We couldn't load the result. Please try again."
                }
                onRetry={handleRetry}
                isRetrying={isRetrying}
              />
            ) : !hasResults ? (
              <SearchEmptyState
                icon={Search}
                title="No results found"
                description={`No results match "${debouncedQuery}". Try a different search.`}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearSearch}
                  className="mt-4"
                >
                  Clear search
                </Button>
              </SearchEmptyState>
            ) : (
              <div className="max-h-[min(55vh,28rem)] overflow-y-auto divide-y divide-border">
                {normalizedResults.workspaces.length > 0 && (
                  <SearchSection
                    label="Workspaces"
                    count={normalizedResults.workspaces.length}
                  >
                    {normalizedResults.workspaces.map((workspace) => (
                      <button
                        key={workspace._id}
                        type="button"
                        onClick={() => handleSelect("workspace", workspace)}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <Building2 className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {workspace.name}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Workspace
                          </p>
                        </div>
                      </button>
                    ))}
                  </SearchSection>
                )}

                {normalizedResults.projects.length > 0 && (
                  <SearchSection
                    label="Projects"
                    count={normalizedResults.projects.length}
                  >
                    {normalizedResults.projects.map((project) => (
                      <button
                        key={project._id}
                        type="button"
                        onClick={() => handleSelect("project", project)}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <FolderKanban className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {project.name}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {project.workspace?.name}
                          </p>
                        </div>
                      </button>
                    ))}
                  </SearchSection>
                )}

                {normalizedResults.tasks.length > 0 && (
                  <SearchSection
                    label="Tasks"
                    count={normalizedResults.tasks.length}
                  >
                    {normalizedResults.tasks.map((task) => (
                      <button
                        key={task._id}
                        type="button"
                        onClick={() => handleSelect("task", task)}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <CheckSquare className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {task.title}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {[task.project?.name, task.project?.workspace?.name]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </SearchSection>
                )}

                {normalizedResults.members.length > 0 && (
                  <SearchSection
                    label="Members"
                    count={normalizedResults.members.length}
                  >
                    {normalizedResults.members.map((member) => (
                      <div key={member._id} className="px-3 py-3 sm:px-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-9 shrink-0">
                            <AvatarImage
                              src={member.avatar ?? undefined}
                              alt=""
                            />
                            <AvatarFallback>
                              {getUserInitials(member.name)}
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                              {member.name ?? "Unknown user"}
                            </p>

                            <p className="truncate text-xs text-muted-foreground">
                              {member.email ?? "No email"}
                            </p>
                          </div>
                        </div>

                        <div className="ml-10 mt-1 space-y-0.5">
                          {member.memberships?.map((membership) => (
                            <button
                              key={membership.workspaceId}
                              type="button"
                              aria-label={`Open ${membership.workspaceName} members, where ${member.name} is a ${membership.role}`}
                              onClick={() =>
                                handleSelect("member", member, membership)
                              }
                              className="flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                            >
                              <span className="min-w-0 flex-1 truncate">
                                {membership.workspaceName}
                              </span>

                              <span className="shrink-0 capitalize">
                                {membership.role}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </SearchSection>
                )}

                {normalizedResults.comments.length > 0 && (
                  <SearchSection
                    label="Comments"
                    count={normalizedResults.comments.length}
                  >
                    {normalizedResults.comments.map((comment) => (
                      <button
                        key={comment._id}
                        type="button"
                        onClick={() => handleSelect("comment", comment)}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <MessageSquare className="size-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-medium text-foreground">
                            {comment.content}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {[comment.task?.title, comment.workspace?.name]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </SearchSection>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-3.5 py-2.5 sm:px-4">
          <p className="truncate text-[11px] text-muted-foreground">
            Search across your accessible workspaces
          </p>

          <span className="shrink-0 text-[11px] text-muted-foreground">
            {trimmedQuery ? "Press Esc to close" : "Start typing to search"}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default GlobalSearchDialog
