import { Crown, Save, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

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
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import LeaveWorkspaceDialog from "@/features/workspace/components/LeaveWorkspaceDialog";
import TransferOwnership from "@/features/workspace/components/TransferOwnership";
import {
  useDeleteWorkspaceMutation,
  useGetMyWorkspaceMembershipQuery,
  useGetWorkspaceByIdQuery,
  useUpdateWorkspaceMutation,
  useUploadLogoMutation,
} from "@/features/workspace/workspaceApi";
import createCroppedImage from "@/utils/crop-image.utils";
import LogoCropDialog from "@/features/workspace/components/LogoCropDialog";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const WorkspaceSettings = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [sourceImage, setSourceImage] = useState("");

  const [isCropOpen, setIsCropOpen] = useState(false);
  const [isRemoveLogoDialogOpen, setIsRemoveLogoDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);

  const fileInputRef = useRef(null);

  const { data, isLoading, isFetching, isError } = useGetWorkspaceByIdQuery(
    workspaceId,
    {
      skip: !workspaceId,
    },
  );

  const [uploadLogo, { isLoading: isUploadingLogo, error }] =
    useUploadLogoMutation();
  console.log(error);

  const [updateWorkspace, { isLoading: isUpdating }] =
    useUpdateWorkspaceMutation();

  const [deleteWorkspace, { isLoading: isDeleting }] =
    useDeleteWorkspaceMutation();

  const { data: membershipData } =
    useGetMyWorkspaceMembershipQuery(workspaceId);

  const currentUserRole = membershipData?.data?.role;

  const isOwner = currentUserRole === "owner";

  const workspace = data?.data;

  const hasChanges =
    name.trim() !== (workspace?.name ?? "") ||
    description.trim() !== (workspace?.description ?? "");

  useEffect(() => {
    if (!workspace) return;

    setName(workspace.name ?? "");
    setDescription(workspace.description ?? "");
    setLogo(workspace.logo ?? "");
  }, [workspace]);

  useEffect(() => {
    return () => {
      if (sourceImage) {
        URL.revokeObjectURL(sourceImage);
      }
    };
  }, [sourceImage]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.add({
        type: "error",
        description: "Choose a JPEG, PNG, or WebP image.",
        priority: "high",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.add({
        type: "error",
        description: "The image must not exceed 2 MB.",
        priority: "high",
      });
      return;
    }

    setSourceImage(URL.createObjectURL(file));
    setIsCropOpen(true);
  };

  const handleCropDialogChange = (open) => {
    setIsCropOpen(open);

    if (!open) {
      setSourceImage("");
    }
  };

  const handleLogoSave = async (pixels) => {
    if (!sourceImage || !pixels) return;

    const croppedBlob = await createCroppedImage(sourceImage, pixels);

    const formData = new FormData();
    formData.append("logo", croppedBlob, "workspace-logo.jpg");

    const response = await uploadLogo({ workspaceId, formData }).unwrap();
    const updatedLogo = response.data?.logo;

    if (!updatedLogo) {
      throw new Error("The server did not return the updated workspace logo.");
    }

    setLogo(updatedLogo);
    setIsCropOpen(false);
    setSourceImage("");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      toast.add({
        type: "error",
        description: "Workspace name is required.",
        priority: "high",
      });
      return;
    }

    try {
      await updateWorkspace({
        id: workspaceId,
        data: {
          name: trimmedName,
          description: trimmedDescription,
        },
      }).unwrap();

      toast.add({
        type: "success",
        title: "Workspace updated",
        description: "Workspace settings were updated successfully.",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title:
          error?.data?.message || "Something went wrong. Please try again.",
        priority: "high",
      });
    }
  };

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
        title:
          error?.data?.message || "Something went wrong. Please try again.",
        priority: "high",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header skeleton */}
        <div>
          <div className="h-5 w-36 animate-pulse rounded-md bg-muted" />
          <div className="mt-2 h-4 w-72 animate-pulse rounded-md bg-muted" />
        </div>

        {/* General skeleton */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-4 sm:px-5">
            <div className="h-4 w-16 animate-pulse rounded-md bg-muted" />
            <div className="mt-2 h-3 w-64 animate-pulse rounded-md bg-muted" />
          </div>

          <div className="space-y-5 px-4 py-5 sm:px-5">
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded-md bg-muted" />
              <div className="h-10 animate-pulse rounded-md bg-muted" />
              <div className="h-3 w-80 animate-pulse rounded-md bg-muted" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 animate-pulse rounded-md bg-muted" />
              <div className="h-24 animate-pulse rounded-md bg-muted" />
              <div className="h-3 w-72 animate-pulse rounded-md bg-muted" />
            </div>
          </div>

          <div className="flex justify-end border-t border-border px-4 py-3 sm:px-5">
            <div className="h-9 w-32 animate-pulse rounded-md bg-muted" />
          </div>
        </div>

        {/* Secondary card skeleton */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-4 sm:px-5">
            <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
            <div className="mt-2 h-3 w-64 animate-pulse rounded-md bg-muted" />
          </div>

          <div className="px-4 py-5 sm:px-5">
            <div className="h-9 w-36 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !workspace) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <h2 className="text-sm font-semibold text-foreground">
          Unable to load workspace settings
        </h2>

        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We couldn't load this workspace. Please try again.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <div>
          <h1 className="text-lg font-semibold">Workspace settings</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your workspace information and configuration.
          </p>
        </div>

        {/* General */}
        <form onSubmit={handleUpdate}>
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold">General</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {isOwner
                  ? "Update the basic information for this workspace."
                  : "View the basic information for this workspace."}
              </p>
            </div>

            <div className="space-y-5 px-4 py-5 sm:px-5">
              <Field
                htmlFor="image-upload"
                data-disabled={!isOwner || isUpdating || isUploadingLogo}
              >
                <FieldLabel>Workspace logo</FieldLabel>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Avatar className="size-12 rounded-xl">
                    <AvatarImage
                      src={logo || undefined}
                      alt={`${name || "Workspace"} logo`}
                    />
                    <AvatarFallback className="rounded-xl">
                      {name?.charAt(0).toUpperCase() || "W"}
                    </AvatarFallback>
                  </Avatar>

                  {isOwner && (
                    <div>
                      <input
                        id="image-upload"
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                        aria-label="Choose workspace logo"
                      />
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isUploadingLogo || isUpdating}
                          onClick={() => fileInputRef.current?.click()}
                          className="cursor-pointer"
                        >
                          {isUploadingLogo ? (
                            <>
                              <Spinner className="mr-2 size-4" />
                              Uploading...
                            </>
                          ) : (
                            "Upload logo"
                          )}
                        </Button>

                        {logo && (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isUpdating}
                            onClick={() => setIsRemoveLogoDialogOpen(true)}
                            className="cursor-pointer text-destructive hover:text-destructive"
                          >
                            <Trash2 className="mr-2 size-4" />
                            Remove logo
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </Field>

              <Field data-disabled={!isOwner || isUpdating}>
                <FieldLabel htmlFor="workspace-name">Workspace name</FieldLabel>

                <Input
                  id="workspace-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={!isOwner || isUpdating}
                  maxLength={100}
                />

                <FieldDescription>
                  Choose a name that helps your team identify this workspace.
                </FieldDescription>
              </Field>

              <Field data-disabled={!isOwner || isUpdating}>
                <FieldLabel htmlFor="workspace-description">
                  Description
                </FieldLabel>

                <Textarea
                  id="workspace-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  disabled={!isOwner || isUpdating}
                  maxLength={500}
                  className="min-h-24 resize-none"
                />

                <FieldDescription>
                  A short description of what this workspace is used for.
                </FieldDescription>
              </Field>
            </div>

            {isOwner && (
              <div className="flex justify-end border-t border-border px-4 py-3 sm:px-5">
                <Button
                  type="submit"
                  disabled={
                    isUpdating || isFetching || !hasChanges || !name.trim()
                  }
                  className="cursor-pointer"
                >
                  {isUpdating ? (
                    <>
                      <Spinner data-icon="inline-start" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save data-icon="inline-start" />
                      Save changes
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </form>

        {/* Transfer Ownership — Owner Only */}
        {currentUserRole === "owner" && (
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold">Transfer ownership</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Transfer ownership of this workspace to another member.
              </p>
            </div>

            <div className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <p className="text-sm font-medium">Change workspace owner</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  You will become an admin after transferring ownership.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsTransferDialogOpen(true);
                }}
                className="w-full cursor-pointer sm:w-auto"
              >
                <Crown data-icon="inline-start" />
                Transfer ownership
              </Button>
            </div>
          </div>
        )}

        {/* Leave Workspace — Admin / Member */}
        {currentUserRole !== "owner" && (
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold">Leave workspace</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Leave this workspace and lose access to its projects, tasks, and
                other data.
              </p>
            </div>

            <div className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <p className="text-sm font-medium">Leave workspace</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  You can only rejoin if another member invites you.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setIsLeaveDialogOpen(true)}
                className="w-full cursor-pointer sm:w-auto"
              >
                Leave workspace
              </Button>
            </div>
          </div>
        )}

        {/* Danger Zone — Owner Only */}
        {currentUserRole === "owner" && (
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold text-destructive">
                Danger zone
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Permanently delete this workspace and all associated data.
              </p>
            </div>

            <div className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <p className="text-sm font-medium">Delete workspace</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  This action cannot be undone.
                </p>
              </div>

              <Button
                type="button"
                variant="destructive"
                onClick={() => setIsDeleteDialogOpen(true)}
                className="w-full cursor-pointer sm:w-auto"
              >
                <Trash2 data-icon="inline-start" />
                Delete workspace
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Workspace Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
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

      <LogoCropDialog
        open={isCropOpen}
        onOpenChange={handleCropDialogChange}
        image={sourceImage}
        onConfirm={handleLogoSave}
      />
      <LeaveWorkspaceDialog
        isLeaveDialogOpen={isLeaveDialogOpen}
        setIsLeaveDialogOpen={setIsLeaveDialogOpen}
        workspace={workspace}
      />

      <TransferOwnership
        open={isTransferDialogOpen}
        onOpenChange={setIsTransferDialogOpen}
        workspace={workspace}
      />
    </>
  );
};

export default WorkspaceSettings;
