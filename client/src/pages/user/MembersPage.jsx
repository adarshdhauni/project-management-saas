import {
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import InviteMemberDialog from "@/features/workspace/components/InviteMemberDialog";
import MembersPagination from "@/features/workspace/components/MembersPagination";
import RemoveMemberDialog from "@/features/workspace/components/RemoveMemberDialog";
import UpdateMemberRoleDialog from "@/features/workspace/components/UpdateMemberRoleDialog";
import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";
import { formatRelativeTime } from "@/utils/date.utils";
import getUserInitials from "@/utils/user-initials.utils";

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

  const [search, setSearch] = useState(searchParam);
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
    setSearch(searchParam);
  }, [searchParam]);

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
        ) : isError && isRetrying ? (
          <ErrorState
            title="Couldn't load members"
            description={
              error?.data?.message ||
              "We couldn't load the workspace members. Please try again."
            }
            onRetry={handleRetry}
            isRetrying={isRetrying}
          />
        ) : members.length === 0 && !isLoading && !isError && !isRetrying ? (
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
              {members.map((member) => {
                const canChangeRole =
                  currentUserRole === "owner" && member.role !== "owner";

                const canRemoveMember =
                  currentUserRole === "owner"
                    ? member.role !== "owner"
                    : currentUserRole === "admin"
                      ? member.role === "member"
                      : false;

                const canManageMember = canChangeRole || canRemoveMember;
                const user = member.user;
                const initials = getUserInitials(user?.name);

                return (
                  <div
                    key={member._id}
                    className="flex items-center gap-3 px-3 py-4 sm:px-4"
                  >
                    <Avatar className="size-9  shrink-0">
                      <AvatarImage
                        src={user?.avatar ?? undefined}
                        alt={user?.name ?? "Member"}
                      />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {user?.name ?? "Unknown user"}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {user?.email ?? "No email"}
                      </p>
                    </div>

                    <div className="hidden sm:block">
                      <Badge variant="secondary" className="capitalize">
                        {member.role}
                      </Badge>
                    </div>

                    <p className="hidden w-24 text-right text-xs text-muted-foreground md:block">
                      {formatRelativeTime(member.createdAt)}
                    </p>

                    {canManageMember && (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <button
                              type="button"
                              aria-label={`Actions for ${user?.name ?? "member"}`}
                              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            />
                          }
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="end"
                          className="w-44 rounded-xl p-1.5"
                        >
                          {canChangeRole && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedMember(member);
                                setIsUpdateMemberRoleDialogOpen(true);
                              }}
                              className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                            >
                              <Pencil className="size-4" />
                              <span>Change role</span>
                            </DropdownMenuItem>
                          )}

                          {canChangeRole && canRemoveMember && (
                            <DropdownMenuSeparator className="my-1.5" />
                          )}

                          {canRemoveMember && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedMember(member);
                                setIsRemoveDialogOpen(true);
                              }}
                              className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
                            >
                              <Trash2 className="size-4" />
                              <span>Remove member</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                );
              })}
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

      <InviteMemberDialog
        open={isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        workspaceId={workspaceId}
      />

      <UpdateMemberRoleDialog
        open={isUpdateMemberRoleDialogOpen}
        onOpenChange={setIsUpdateMemberRoleDialogOpen}
        workspaceId={workspaceId}
        member={selectedMember}
      />

      <RemoveMemberDialog
        isRemoveDialogOpen={isRemoveDialogOpen}
        setIsRemoveDialogOpen={setIsRemoveDialogOpen}
        selectedMember={selectedMember}
        workspaceId={workspaceId}
      />
    </div>
  );
};

export default MembersPage;
