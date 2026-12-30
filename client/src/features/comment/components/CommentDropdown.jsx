import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import React from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const CommentDropdown = ({
  comment,
  handleStartEditing,
  isAuthor,
  canDelete,
  setDeletingCommentId,
  setIsDeleteDialogOpen,
}) => {
  return (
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

      <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
        {isAuthor && (
          <DropdownMenuItem
            onClick={() => handleStartEditing(comment)}
            className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
          >
            <Pencil className="size-4" />
            <span>Edit comment</span>
          </DropdownMenuItem>
        )}

        {isAuthor && canDelete && <DropdownMenuSeparator className="my-1.5" />}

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
  );
};

export default CommentDropdown;
