import { Search, UserPlus, Users } from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useParams, useSearchParams } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import MemberListItem from "@/features/workspace/components/MemberListItem";
import MembersPagination from "@/features/workspace/components/MembersPagination";
import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";

const InviteMemberDialog = lazy(
  () => import("@/features/workspace/components/InviteMemberDialog"),
);

const RemoveMemberDialog = lazy(
  () => import("@/features/workspace/components/RemoveMemberDialog"),
);

const UpdateMemberRoleDialog = lazy(
  () => import("@/features/workspace/components/UpdateMemberRoleDialog"),
);

const MembersPage = () => {
  const { workspaceId } = useParams();

  const [searchParams, setSearchParams] = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const pageParam = Number(searchParams.get("page"));

  const isValidPage =
    pageParam !== null &&
    Number.isSafeInteger(Number(pageParam)) &&
    Number(pageParam) > 0;
  const page = isValidPage ? Number(pageParam) : 1;

  const [searchDraft, setSearchDraft] = useState({ source: searchParam, value: searchParam });
  const search = searchDraft.source === searchParam ? searchDraft.value : searchParam;
  const setSearch = (value) => setSearchDraft({ source: searchParam, value });
  const [selectedMember, setSelectedMember] = useState(null);

  const [isRetrying, setIsRetrying] = useState(false);

  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isUpdateMemberRoleDialogOpen, setIsUpdateMemberRoleDialogOpen] =
    useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);

  const membersRef = useRef(null);
  const previousFilters = useRef({
    page,
    searchParam,
  });

  const { data, isLoading, isError, error, isFetching, refetch } =
    useGetWorkspaceMembersQuery({
      workspaceId,
      page,
      limit: 20,
      search: searchParam,
    });

  const members = data?.data?.members ?? [];
  const pagination = data?.data?.pagination;
  const currentUserRole = data?.data?.currentUserRole;


  useEffect(() => {
    if (pageParam === null || isValidPage) return;

    setSearchParams(
      (params) => {
        params.delete("page");
        return params;
      },
      { replace: true },
    );
  }, [pageParam, isValidPage, setSearchParams]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmedSearch = search.trim();

      if (trimmedSearch === searchParam) return;

      setSearchParams(
        (params) => {
          if (trimmedSearch) {
            params.set("search", trimmedSearch);
          } else {
            params.delete("search");
          }
          params.delete("page");
          return params;
        },
        { replace: true },
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, searchParam, setSearchParams]);

  useEffect(() => {
    const previous = previousFilters.current;
    const filtersChanged =
      previous.page !== page || previous.searchParam !== searchParam;

    previousFilters.current = {
      page,
      searchParam,
    };
    if (!filtersChanged) return;
    membersRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [page, searchParam]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handlePageChange = (event, pageNumber) => {
    event.preventDefault();

    if (
      page === pageNumber ||
      isFetching ||
      pageNumber < 1 ||
      pageNumber > (pagination?.totalPages ?? 0)
    ) {
      return;
    }

    setSearchParams((params) => {
      if (pageNumber === 1) {
        params.delete("page");
      } else {
        params.set("page", String(pageNumber));
      }

      return params;
    });
  };

  const handlePreviousPage = (event) => {
    if (!pagination?.hasPreviousPage) {
      event.preventDefault();
      return;
    }

    handlePageChange(event, page - 1);
  };

  const handleNextPage = (event) => {
    if (!pagination?.hasNextPage) {
      event.preventDefault();
      return;
    }

    handlePageChange(event, page + 1);
  };

  const handleRetry = async () => {
    setIsRetrying(true);

    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetrying(false);
    }
  };

  const handleClearSearch = () => {
    setSearch("");

    setSearchParams(
      (params) => {
        params.delete("search");
        params.delete("page");
        return params;
      },
      { replace: true },
    );
  };

  const handleChangeMemberRole = useCallback((member) => {
    setSelectedMember(member);
    setIsUpdateMemberRoleDialogOpen(true);
  }, []);

  const handleRemoveMember = useCallback((member) => {
    setSelectedMember(member);
    setIsRemoveDialogOpen(true);
  }, []);

  return (
    <div
      ref={membersRef}
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage the people who have access to this workspace.
          </p>
        </div>
        <Button
          className="cursor-pointer"
          onClick={() => setIsInviteDialogOpen(true)}
        >
          <UserPlus data-icon="inline-start" />
          Invite member
        </Button>
      </div>
      <div className="mt-8">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            type="search"
            placeholder="Search members..."
            value={search}
            onChange={handleSearchChange}
            className="pl-9"
            disabled={isLoading}
          />
        </div>
      </div>

      <section className="mt-6">
        {isLoading && !isRetrying ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 px-3 py-4 sm:px-4"
              >
                <Skeleton className="size-9 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton
                    className={`h-4 ${index % 2 === 0 ? "w-28" : "w-36"}`}
                  />
                  <Skeleton className="h-3 w-40 max-w-full" />
                </div>

                <div className="hidden sm:block">
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>

                <div className="hidden w-24 justify-end md:flex">
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="size-8 shrink-0 rounded-lg" />
              </div>
            ))}
          </div>
        ) : isError || isRetrying ? (
          <ErrorState
            title="Couldn't load members"
            description={
              error?.data?.message ||
              "We couldn't load the workspace members. Please try again."
            }
            onRetry={handleRetry}
            isRetrying={isRetrying}
          />
        ) : members.length === 0 && !isLoading && !isRetrying && !isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted">
              <Users className="size-5 text-muted-foreground" />
            </div>

            <p className="mt-4 text-sm font-medium">
              {searchParam ? "No members found" : "No members yet"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {searchParam
                ? `No members match "${searchParam}". Try adjusting your search or clear it.`
                : "Invite people to collaborate in this workspace."}
            </p>
            {searchParam ? (
              <Button
                type="button"
                variant="outline"
                className="mt-4 cursor-pointer"
                onClick={handleClearSearch}
              >
                Clear search
              </Button>
            ) : (
              <Button
                type="button"
                className="mt-4 cursor-pointer"
                onClick={() => setIsInviteDialogOpen(true)}
              >
                <UserPlus data-icon="inline-start" />
                Invite member
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="divide-y divide-border">
              {members.map((member) => (
                <MemberListItem
                  key={member._id}
                  member={member}
                  currentUserRole={currentUserRole}
                  onChangeRole={handleChangeMemberRole}
                  onRemove={handleRemoveMember}
                />
              ))}
            </div>
            {pagination?.totalPages > 1 && (
              <MembersPagination
                page={page}
                pagination={pagination}
                handlePageChange={handlePageChange}
                handleNextPage={handleNextPage}
                handlePreviousPage={handlePreviousPage}
                isFetching={isFetching}
              />
            )}
          </>
        )}
      </section>

      {isInviteDialogOpen && (
        <Suspense fallback={null}>
          <InviteMemberDialog
            open={isInviteDialogOpen}
            onOpenChange={setIsInviteDialogOpen}
            workspaceId={workspaceId}
          />
        </Suspense>
      )}

      {isUpdateMemberRoleDialogOpen && (
        <Suspense fallback={null}>
          <UpdateMemberRoleDialog
            open={isUpdateMemberRoleDialogOpen}
            onOpenChange={setIsUpdateMemberRoleDialogOpen}
            workspaceId={workspaceId}
            member={selectedMember}
          />
        </Suspense>
      )}

      {isRemoveDialogOpen && (
        <Suspense fallback={null}>
          <RemoveMemberDialog
            isRemoveDialogOpen={isRemoveDialogOpen}
            setIsRemoveDialogOpen={setIsRemoveDialogOpen}
            selectedMember={selectedMember}
            workspaceId={workspaceId}
          />
        </Suspense>
      )}
    </div>
  );
};

export default MembersPage;
