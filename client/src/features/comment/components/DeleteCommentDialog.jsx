import { Trash2 } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/utils/get-error-message.utils";

import { useDeleteCommentMutation } from "../commentApi";

const DeleteCommentDialog = ({
  open,
  onOpenChange,
  comments,
  deletingCommentId,
  setDeletingCommentId,
  commentPage,
  setCommentPage,
}) => {
  const [deleteComment, { isLoading: isDeletingComment }] =
    useDeleteCommentMutation();

  const handleDeleteComment = async (commentId) => {
    if (!commentId || isDeletingComment) return;

    const shouldMoveToPreviousPage = comments.length === 1 && commentPage > 1;

    try {
      await deleteComment(commentId).unwrap();

      toast.add({
        type: "success",
        title: "Comment deleted successfully",
      });
      onOpenChange(false);

      if (shouldMoveToPreviousPage) {
        setCommentPage((page) => page - 1);
      }
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to delete comment",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isDeletingComment) return;

        if (!nextOpen) {
          setDeletingCommentId(null);
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete comment?</DialogTitle>

          <DialogDescription>
            This comment will be permanently deleted. This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeletingComment}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => handleDeleteComment(deletingCommentId)}
            disabled={isDeletingComment || !deletingCommentId}
            className="cursor-pointer"
          >
            {isDeletingComment ? (
              <>
                <Spinner data-icon="inline-start" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 data-icon="inline-start" />
                Delete comment
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteCommentDialog;
