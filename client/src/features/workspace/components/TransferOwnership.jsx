import { Crown, Search, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { toast } from "@/utils/toast";
import getUserInitials from "@/utils/user-initials.utils";

import {
  useGetWorkspaceMembersQuery,
  useTransferOwnershipMutation,
} from "../workspaceApi";
import DialogMembersPagination from "./DialogMembersPagination";

const TransferOwnershipContent = ({ open, onOpenChange, workspace }) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [isRetryingMembers, setIsRetryingMembers] = useState(false);

  const memberListRef = useRef(null);

  const { data, isLoading, isError, error, isFetching, refetch } =
    useGetWorkspaceMembersQuery(
      {
        workspaceId: workspace?._id,
        page,
        limit: 20,
        search: debouncedSearch,
      },
      {
        skip: !open || !workspace?._id,
      },
    );

  const [transferOwnership, { isLoading: isTransferring }] =
    useTransferOwnershipMutation();

  const members = data?.data?.members ?? [];
  const pagination = data?.data?.pagination;

  const isSearchPending = search.trim() !== debouncedSearch;

  const transferableMembers = members.filter(
    (member) => member.role !== "owner",
  );

  const selectedMember = transferableMembers.find(
    (member) => member._id === selectedMemberId,
  );


  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    memberListRef.current?.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page, debouncedSearch]);

  const handleRetryMembers = async () => {
    setIsRetryingMembers(true);
    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetryingMembers(false);
    }
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
    setSelectedMemberId(null);
  };

  const handlePreviousPage = (event) => {
    event.preventDefault();

    if (!pagination?.hasPreviousPage || isFetching) return;

    setPage((currentPage) => currentPage - 1);
    setSelectedMemberId(null);
  };

  const handleNextPage = (event) => {
    event.preventDefault();

    if (!pagination?.hasNextPage || isFetching) return;

    setPage((currentPage) => currentPage + 1);
    setSelectedMemberId(null);
  };

  const handleTransferOwnership = async () => {
    if (isTransferring || !workspace?._id || !selectedMember?._id) {
      return;
    }

    try {
      await transferOwnership({
        workspaceId: workspace._id,
        data: {
          memberId: selectedMember._id,
        },
      }).unwrap();

      toast.add({
        type: "success",
        title: "Ownership transferred",
        description: `"${selectedMember.user?.name ?? "The selected member"}" is now the workspace owner`,
      });

      onOpenChange(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to transfer ownership",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isTransferring) {
          return;
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Transfer ownership?</DialogTitle>

          <DialogDescription>
            Transfer ownership of{" "}
            <span className="font-medium text-foreground">
              {workspace?.name}
            </span>{" "}
            to another member. You will become an admin after the transfer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <Field data-disabled={isTransferring}>
            <FieldLabel htmlFor="search-members">New owner</FieldLabel>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="search-members"
                placeholder="Search members..."
                value={search}
                onChange={handleSearchChange}
                disabled={isTransferring}
                className="pl-9"
              />
            </div>

            <FieldDescription>
              Select the member who should become the new workspace owner.
            </FieldDescription>
          </Field>

          <div className="overflow-hidden rounded-xl border border-border">
            {isLoading && !isRetryingMembers ? (
              <div className="divide-y divide-border">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-3 py-3 sm:px-4"
                  >
                    <Skeleton className="size-9 shrink-0 rounded-full" />

                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-32 max-w-full rounded-md" />
                      <Skeleton className="h-3 w-40 max-w-full rounded-md" />
                    </div>

                    <Skeleton className="size-5 shrink-0 rounded-full" />
                  </div>
                ))}
              </div>
            ) : isError || isRetryingMembers ? (
              <ErrorState
                title="Unable to load members"
                description={
                  error?.data?.message ||
                  "We couldn't load workspace members. Please try again."
                }
                onRetry={handleRetryMembers}
                isRetrying={isRetryingMembers}
              />
            ) : isSearchPending || isFetching ? (
              <div className="flex items-center justify-center gap-2 px-3 py-12">
                <Spinner className="size-4" />
                <span className="text-xs text-muted-foreground">
                  Updating members...
                </span>
              </div>
            ) : transferableMembers.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                  <Users className="size-5 text-muted-foreground" />
                </div>

                {debouncedSearch ? (
                  <>
                    <p className="mt-4 text-sm font-medium">No members found</p>

                    <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                      No members match "{debouncedSearch}". Try a different
                      search.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-4 text-sm font-medium">No other members</p>

                    <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                      Invite another member before transferring ownership.
                    </p>
                  </>
                )}

                {search.trim() && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                      setSelectedMemberId(null);
                    }}
                    disabled={isTransferring}
                    className="mt-4 cursor-pointer"
                  >
                    Clear search
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div
                  ref={memberListRef}
                  className="max-h-[min(55vh,28rem)] overflow-y-auto divide-y divide-border"
                >
                  {transferableMembers.map((member) => {
                    const user = member.user;

                    const initials = getUserInitials(user?.name);

                    const isSelected = selectedMember?._id === member._id;

                    return (
                      <button
                        key={member._id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedMemberId((currentId) =>
                            currentId === member._id ? null : member._id,
                          )
                        }
                        disabled={isTransferring || isFetching}
                        className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4 ${
                          isSelected ? "bg-muted" : "hover:bg-muted/60"
                        } ${
                          isTransferring || isFetching
                            ? "cursor-default"
                            : "cursor-pointer"
                        }`}
                      >
                        <Avatar className="h-9 w-9 shrink-0">
                          <AvatarImage src={user?.avatar ?? undefined} alt="" />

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

                        <div
                          className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}
                        >
                          {isSelected && (
                            <div className="size-2 rounded-full bg-primary-foreground" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {pagination?.totalPages > 1 && (
                  <DialogMembersPagination
                    page={page}
                    pagination={pagination}
                    handlePreviousPage={handlePreviousPage}
                    handleNextPage={handleNextPage}
                    handlePageChange={(event, nextPage) => {
                      event.preventDefault();
                      if (!isFetching) {
                        setPage(nextPage);
                        setSelectedMemberId(null);
                      }
                    }}
                    isFetching={isFetching}
                  />
                )}
              </>
            )}
          </div>

          {selectedMember && (
            <div className="rounded-xl border border-border bg-muted/40 px-3 py-3">
              <div className="flex items-start gap-3">
                <Crown className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Transfer ownership to{" "}
                    {selectedMember.user?.name ?? "this member"}?
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    You will become an admin and they will become the workspace
                    owner.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isTransferring}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleTransferOwnership}
            disabled={
              isTransferring ||
              isLoading ||
              isFetching ||
              isError ||
              !selectedMember
            }
            className="cursor-pointer"
          >
            {isTransferring ? (
              <>
                <Spinner data-icon="inline-start" />
                Transferring...
              </>
            ) : (
              <>
                <Crown data-icon="inline-start" />
                Transfer ownership
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const TransferOwnership = (props) => <TransferOwnershipContent key={String(props.open)} {...props} />;

export default TransferOwnership;
