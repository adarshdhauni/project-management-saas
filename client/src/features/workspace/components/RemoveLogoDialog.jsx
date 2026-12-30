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

import { useRemoveLogoMutation } from "../workspaceApi";

const RemoveLogoDialog = ({
  workspaceId,
  isRemoveDialogOpen,
  setIsRemoveDialogOpen,
  setLogo,
}) => {
  const [removeLogo, { isLoading: isRemoving }] = useRemoveLogoMutation();

  const handleRemoveLogo = async () => {
    try {
      await removeLogo(workspaceId).unwrap();

      setLogo(null);
      setIsRemoveDialogOpen(false);

      toast.add({
        type: "success",
        title: "Workspace logo removed",
        description: "The workspace logo was removed successfully",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to remove workspace logo",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog
      open={isRemoveDialogOpen}
      onOpenChange={(open) => {
        if (!isRemoving) setIsRemoveDialogOpen(open);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Remove workspace logo?</DialogTitle>

          <DialogDescription>
            Your workspace logo will be removed and replaced with your workspace
            initials. You can upload a new logo anytime. This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsRemoveDialogOpen(false)}
            disabled={isRemoving}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleRemoveLogo}
            disabled={isRemoving}
            className="cursor-pointer"
          >
            {isRemoving ? (
              <>
                <Spinner data-icon="inline-start" />
                Removing...
              </>
            ) : (
              <>
                <Trash2 data-icon="inline-start" />
                Remove logo
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RemoveLogoDialog;
