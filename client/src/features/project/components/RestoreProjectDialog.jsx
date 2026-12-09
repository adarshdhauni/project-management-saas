import { ArchiveRestore } from "lucide-react";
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

import { useRestoreProjectMutation } from "@/features/project/projectApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const RestoreProjectDialog = ({
  isRestoreDialogOpen,
  setIsRestoreDialogOpen,
  selectedProject,
  setSelectedProject,
}) => {
  const [restoreProject, { isLoading: isRestoring }] =
    useRestoreProjectMutation();

  const handleRestoreProject = async () => {
    if (!selectedProject?._id || isRestoring) return;

    try {
      await restoreProject(selectedProject._id).unwrap();

      toast.add({
        type: "success",
        title: "Project restored",
        description: `"${selectedProject.name}" was restored successfully.`,
      });

      setIsRestoreDialogOpen(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to restore project",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={isRestoreDialogOpen}
      onOpenChange={(nextOpen) => {
        if (isRestoring) {
          return;
        }

        if (!nextOpen) {
          setSelectedProject(null);
        }

        setIsRestoreDialogOpen(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Restore project?</DialogTitle>

          <DialogDescription>
            This will restore{" "}
            <span className="font-medium text-foreground">
              {selectedProject?.name}
            </span>
            . This project will be moved back to your active projects. Its
            tasks, comments, and activity history will remain intact, and you
            can continue working on it.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsRestoreDialogOpen(false)}
            disabled={isRestoring}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleRestoreProject}
            disabled={isRestoring || !selectedProject}
            className="cursor-pointer"
          >
            {isRestoring ? (
              <>
                <Spinner data-icon="inline-start" />
                Restoring...
              </>
            ) : (
              <>
                <ArchiveRestore data-icon="inline-start" />
                Restore project
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RestoreProjectDialog;
