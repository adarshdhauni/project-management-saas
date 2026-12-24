import {
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

import ErrorState from "@/components/feedback/error/ErrorState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useCreateCommentMutation,
  useGetTaskCommentsQuery,
  useUpdateCommentMutation,
} from "@/features/comment/commentApi";
import { useGetMyWorkspaceMembershipQuery } from "@/features/workspace/workspaceApi";
import { formatRelativeTime } from "@/utils/date.utils";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import getUserInitials from "@/utils/user-initials.utils";

import CommentPagination from "./CommentPagination";
import DeleteCommentDialog from "./DeleteCommentDialog";

const CommentSection = ({
  taskId,
  workspaceId,
  commentPage,
  setCommentPage,
  targetCommentId,
  onTargetCommentResolved,
}) => {
  const currentUser = useSelector((state) => state.auth.user);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [commentContent, setCommentContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState("");
  const [isRetryingComments, setIsRetryingComments] = useState(false);

  const targetCommentRef = useRef(null);
  const handledTargetCommentRef = useRef(null);

  const [highlightedCommentId, setHighlightedCommentId] = useState(null);

  const { data: membershipData } = useGetMyWorkspaceMembershipQuery(
    workspaceId,
    {
      skip: !workspaceId,
    },
  );

  const {
    data: commentsData,
    isLoading: isCommentsLoading,
    isFetching: isCommentsFetching,
    isError: isCommentsError,
    error: commentsError,
    refetch: refetchComments,
  } = useGetTaskCommentsQuery(
    {
      taskId,
      page: commentPage,
      limit: 20,
      commentId: targetCommentId || undefined,
    },
    { skip: !taskId },
  );

  const [createComment, { isLoading: isCreatingComment }] =
    useCreateCommentMutation();

  const [updateComment, { isLoading: isUpdatingComment }] =
    useUpdateCommentMutation();

  const currentUserId = currentUser?._id;
  const currentUserRole = membershipData?.data?.role;
  const comments = commentsData?.data?.comments ?? [];
  const commentPagination = commentsData?.data?.pagination;

  useEffect(() => {
    if (!targetCommentId) return;

    if (
      isCommentsLoading ||
      isCommentsFetching ||
      isCommentsError ||
      !commentPagination
    ) {
      return;
    }

    const targetComment = comments.find(
      (comment) => comment._id === targetCommentId,
    );

    if (!targetComment) return;

    if (handledTargetCommentRef.current === targetCommentId) return;

    handledTargetCommentRef.current = targetCommentId;

    setHighlightedCommentId(targetCommentId);

    targetCommentRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    onTargetCommentResolved?.(commentPagination.page);
  }, [
    targetCommentId,
    comments,
    commentPagination,
    isCommentsLoading,
    isCommentsFetching,
    isCommentsError,
    onTargetCommentResolved,
  ]);

  useEffect(() => {
    if (!highlightedCommentId) return;

    const timeout = setTimeout(() => {
      setHighlightedCommentId(null);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [highlightedCommentId]);

  const handleCommentsRetry = async () => {
    if (!taskId) return;
    setIsRetryingComments(true);
    try {
      await refetchComments().unwrap();
    } catch {
    } finally {
      setIsRetryingComments(false);
    }
  };

  const handleCreateComment = async (event) => {
    event.preventDefault();
    const content = commentContent.trim();
    if (!content) return;

    try {
      await createComment({
        taskId,
        data: { content },
      }).unwrap();
      setCommentContent("");
      toast.add({
        type: "success",
        title: "Comment added successfully",
      });

      if (commentPage !== 1) {
        setCommentPage(1);
      } else {
        refetchComments();
      }
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to add comment",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  const handleStartEditing = (comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
  };

  const handleCancelEditing = () => {
    setEditingCommentId(null);
    setEditingContent("");
  };

  const handleUpdateComment = async (commentId) => {
    const content = editingContent.trim();
    if (!content) return;
    try {
      await updateComment({
        commentId,
        data: { content },
      }).unwrap();
      handleCancelEditing();
      toast.add({
        type: "success",
        title: "Comment updated successfully",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to update comment",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  const canDeleteComment = (comment) => {
    const isAuthor = comment.user?._id === currentUserId;
    const isAdminOrOwner =
      currentUserRole === "admin" || currentUserRole === "owner";
    return isAuthor || isAdminOrOwner;
  };
  return (
    <section className="mt-5 scroll-mt-20 rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="size-4 text-muted-foreground" />

          <h2 className="text-sm font-semibold">Comments</h2>

          {commentPagination?.total > 0 && (
            <span className="text-xs text-muted-foreground">
              ({commentPagination.total})
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <form onSubmit={handleCreateComment}>
          <Textarea
            value={commentContent}
            onChange={(event) => setCommentContent(event.target.value)}
            placeholder="Write a comment..."
            maxLength={2000}
            disabled={isCreatingComment}
            className="min-h-24 resize-none"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {commentContent.length}/2000
            </p>

            <Button
              type="submit"
              size="sm"
              disabled={isCreatingComment || !commentContent.trim()}
              className="cursor-pointer"
            >
              {isCreatingComment && <Loader2 className="size-4 animate-spin" />}
              Comment
            </Button>
          </div>
        </form>

        <div className="mt-6">
          {isCommentsLoading && !isRetryingComments ? (
            <div className="space-y-6" aria-label="Loading comments">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-full" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <Skeleton className="h-4 w-28 max-w-full" />

                        <Skeleton className="mt-1.5 h-3 w-20 max-w-full" />
                      </div>

                      <Skeleton className="size-8 shrink-0 rounded-lg" />
                    </div>

                    <div className="mt-3 space-y-2">
                      <Skeleton
                        className={`h-4 max-w-full ${
                          index % 3 === 0
                            ? "w-full"
                            : index % 3 === 1
                              ? "w-11/12"
                              : "w-4/5"
                        }`}
                      />

                      {index % 3 !== 2 && (
                        <Skeleton
                          className={`h-4 max-w-full ${
                            index % 3 === 0 ? "w-3/4" : "w-2/5"
                          }`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : isCommentsError || isRetryingComments ? (
            <ErrorState
              title="Unable to load comments"
              description={
                commentsError?.data?.message ||
                "Something went wrong while loading the comments."
              }
              onRetry={handleCommentsRetry}
              isRetrying={isRetryingComments}
            />
          ) : comments.length === 0 ? (
            <div className="py-8 text-center">
              <MessageCircle className="mx-auto size-8 text-muted-foreground/60" />

              <p className="mt-3 text-sm font-medium">No comments yet</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Start the conversation about this task.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map((comment) => {
                const isAuthor = comment.user?._id === currentUserId;
                const canDelete = canDeleteComment(comment);
                const isEditing = editingCommentId === comment._id;

                return (
                  <div
                    key={comment._id}
                    ref={
                      comment._id === targetCommentId ? targetCommentRef : null
                    }
                    className={`flex gap-3 rounded-xl border transition-all duration-300 ${
                      highlightedCommentId === comment._id
                        ? "border-primary/30 bg-primary/6 shadow-sm ring-2 ring-primary/15"
                        : "border-transparent"
                    }`}
                  >
                    <Avatar className="size-9 shrink-0">
                      <AvatarImage
                        src={comment.user?.avatar ?? undefined}
                        alt={comment.user?.name ?? "User"}
                      />

                      <AvatarFallback>
                        {getUserInitials(comment.user?.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">
                            {comment.user?.name ?? "Unknown user"}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {formatRelativeTime(comment.createdAt)}

                            {comment.updatedAt !== comment.createdAt && (
                              <span> · edited</span>
                            )}
                          </p>
                        </div>

                        {(isAuthor || canDelete) && !isEditing && (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <button
                                  type="button"
                                  aria-label={`Actions for ${comment.user?.name ?? "user"}'s comment`}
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
                              {isAuthor && (
                                <DropdownMenuItem
                                  onClick={() => handleStartEditing(comment)}
                                  className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
                                >
                                  <Pencil className="size-4" />
                                  <span>Edit comment</span>
                                </DropdownMenuItem>
                              )}

                              {isAuthor && canDelete && (
                                <DropdownMenuSeparator className="my-1.5" />
                              )}

                              {canDelete && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setDeletingCommentId(comment._id);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                  className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="size-4" />
                                  <span>Delete comment</span>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-3">
                          <Textarea
                            value={editingContent}
                            onChange={(event) =>
                              setEditingContent(event.target.value)
                            }
                            maxLength={2000}
                            disabled={isUpdatingComment}
                            className="min-h-24 resize-none"
                          />

                          <div className="mt-2 flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={handleCancelEditing}
                              disabled={isUpdatingComment}
                              className="cursor-pointer"
                            >
                              Cancel
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleUpdateComment(comment._id)}
                              disabled={
                                isUpdatingComment || !editingContent.trim()
                              }
                              className="cursor-pointer gap-2"
                            >
                              {isUpdatingComment && (
                                <Loader2 className="size-4 animate-spin" />
                              )}
                              Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-foreground/90">
                          {comment.content}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!isCommentsLoading &&
            !isCommentsError &&
            commentPagination?.totalPages > 1 && (
              <CommentPagination
                commentPagination={commentPagination}
                setCommentPage={setCommentPage}
                isCommentsFetching={isCommentsFetching}
              />
            )}
        </div>
      </div>

      <DeleteCommentDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        comments={comments}
        deletingCommentId={deletingCommentId}
        setDeletingCommentId={setDeletingCommentId}
        commentPage={commentPage}
        setCommentPage={setCommentPage}
      />
    </section>
  );
};

export default CommentSection;
