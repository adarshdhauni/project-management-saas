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

import { useDeleteProjectMutation } from "../projectApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const DeleteDialog = ({
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  selectedProject,
  setSelectedProject,
}) => {
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const handleDeleteProject = async () => {
    if (!selectedProject?._id || isDeleting) return;

    try {
      await deleteProject(selectedProject._id).unwrap();

      toast.add({
        type: "success",
        title: "Project deleted",
        description: `"${selectedProject.name}" was deleted successfully.`,
      });

      setIsDeleteDialogOpen(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to delete project",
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

        if (!nextOpen) {
          setSelectedProject(null);
        }

        setIsDeleteDialogOpen(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete project?</DialogTitle>

          <DialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">
              {selectedProject?.name}
            </span>{" "}
            and all of its associated tasks and data. This action cannot be
            undone.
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
            onClick={handleDeleteProject}
            disabled={isDeleting || !selectedProject?._id}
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
                Delete project
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteDialog;
