import { LogOut } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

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

import { useLeaveWorkspaceMutation } from "../workspaceApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const LeaveWorkspaceDialog = ({
  isLeaveDialogOpen,
  setIsLeaveDialogOpen,
  workspace,
}) => {
  const navigate = useNavigate();

  const [leaveWorkspace, { isLoading: isLeaving }] =
    useLeaveWorkspaceMutation();

  const handleLeaveWorkspace = async () => {
    if (!workspace?._id) return;

    try {
      await leaveWorkspace(workspace._id).unwrap();

      toast.add({
        type: "success",
        title: "Workspace left",
        description: `You left "${workspace.name}" successfully.`,
      });

      setIsLeaveDialogOpen(false);

      navigate("/dashboard");
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to leave workspace",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={isLeaveDialogOpen}
      onOpenChange={(nextOpen) => {
        if (isLeaving) {
          return;
        }

        setIsLeaveDialogOpen(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Leave workspace?</DialogTitle>

          <DialogDescription>
            You will lose access to{" "}
            <span className="font-medium text-foreground">
              {workspace?.name}
            </span>{" "}
            and all of its projects, tasks, members, comments, and other
            workspace data. You can only rejoin if another member invites you
            again.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsLeaveDialogOpen(false)}
            disabled={isLeaving}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleLeaveWorkspace}
            disabled={isLeaving || !workspace}
            className="cursor-pointer"
          >
            {isLeaving ? (
              <>
                <Spinner data-icon="inline-start" />
                Leaving...
              </>
            ) : (
              <>
                <LogOut data-icon="inline-start" />
                Leave workspace
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveWorkspaceDialog;
