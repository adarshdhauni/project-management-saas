import { Camera, Save, Trash2 } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import WorkspaceIcon from "@/features/workspace/components/WorkspaceIcon";
import { useUpdateWorkspaceMutation } from "@/features/workspace/workspaceApi";
import { getErrorMessage } from "@/utils/get-error-message.utils";
import { toast } from "@/utils/toast";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const GeneralSection = ({
  workspaceId,
  logo,
  setSourceImage,
  setIsCropOpen,
  name,
  setName,
  description,
  setDescription,

  setIsRemoveDialogOpen,

  isFetching,
  isUploadingLogo,

  isOwner,
  hasChanges,
}) => {
  const fileInputRef = useRef(null);

  const [updateWorkspace, { isLoading: isUpdating }] =
    useUpdateWorkspaceMutation();

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.add({
        type: "error",
        description: "Choose a JPEG, PNG, or WebP image",
        priority: "high",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.add({
        type: "error",
        description: "The image must not exceed 2 MB",
        priority: "high",
      });
      return;
    }

    setSourceImage(URL.createObjectURL(file));
    setIsCropOpen(true);
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      toast.add({
        type: "error",
        description: "Workspace name is required",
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
        description: "Workspace settings were updated successfully",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to update workspace settings",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };
  return (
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
          <div
            role="group"
            aria-labelledby="workspace-logo-label"
            aria-describedby="workspace-logo-description"
            data-disabled={!isOwner || isUpdating || isUploadingLogo}
          >
            <FieldLabel id="workspace-logo-label">Workspace logo</FieldLabel>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <WorkspaceIcon
                workspace={{ name, logo }}
                className="size-12 rounded-xl bg-primary text-base font-semibold text-primary-foreground"
              />

              {isOwner && (
                <div>
                  <input
                    id="image-upload"
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Choose workspace logo"
                    disabled={isUpdating || isUploadingLogo}
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUpdating || isUploadingLogo}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full cursor-pointer whitespace-nowrap sm:w-auto"
                    >
                      {isUploadingLogo ? (
                        <>
                          <Spinner data-icon="inline-start" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Camera data-icon="inline-start" />
                          Upload logo
                        </>
                      )}
                    </Button>

                    {logo && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isUpdating || isUploadingLogo}
                        onClick={() => setIsRemoveDialogOpen(true)}
                        className="w-full cursor-pointer whitespace-nowrap text-destructive hover:text-destructive sm:w-auto"
                      >
                        <Trash2 data-icon="inline-start" />
                        Remove logo
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <p
              id="workspace-logo-description"
              className="mt-2 text-xs text-muted-foreground"
            >
              JPG, PNG or WebP. Maximum file size: 2 MB.
            </p>
          </div>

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
            <FieldLabel htmlFor="workspace-description">Description</FieldLabel>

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
                isUpdating ||
                isFetching ||
                isUploadingLogo ||
                !hasChanges ||
                !name.trim()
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
  );
};

export default GeneralSection;
