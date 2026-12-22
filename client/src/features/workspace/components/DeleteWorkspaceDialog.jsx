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

import { useDeleteWorkspaceMutation } from "../workspaceApi";
import { useNavigate } from "react-router-dom";

const DeleteWorkspaceDialog = ({
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  workspace,
}) => {
  const navigate = useNavigate();

  const [deleteWorkspace, { isLoading: isDeleting }] =
    useDeleteWorkspaceMutation();

  const handleDelete = async () => {
    if (!workspace?._id) return;

    try {
      await deleteWorkspace(workspace._id).unwrap();

      toast.add({
        type: "success",
        title: "Workspace deleted",
        description: `"${workspace.name}" was deleted successfully.`,
      });

      setIsDeleteDialogOpen(false);

      navigate("/dashboard");
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to delete workspace",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={isDeleteDialogOpen}
      onOpenChange={(nextOpen) => {
        if (isDeleting) return;
        setIsDeleteDialogOpen(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete workspace?</DialogTitle>

          <DialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">
              {workspace.name}
            </span>{" "}
            and all of its projects, tasks, members, comments, and other
            associated data. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsDeleteDialogOpen(false)}
            disabled={isDeleting}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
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
                Delete workspace
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteWorkspaceDialog;
