import React from "react";
import { Trash2 } from "lucide-react";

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

import { useDeleteTaskMutation } from "../taskApi";

const DeleteTaskDialog = ({ open, onOpenChange, task, taskId }) => {
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  const handleDelete = async () => {
    if (!taskId || isDeleting) return;

    try {
      await deleteTask(taskId).unwrap();

      toast.add({
        type: "success",
        title: "Task deleted successfully",
        description: `"${task?.title ?? "Task"}" has been deleted.`,
      });

      onOpenChange(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to delete task",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isDeleting) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete task?</DialogTitle>

          <DialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">
              {task?.title ?? "this task"}
            </span>
            . This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting || !taskId}
            className="cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Spinner data-icon="inline-start" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 data-icon="inline-start" />
                Delete task
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteTaskDialog;
