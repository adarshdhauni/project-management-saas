import { Crown, Trash2 } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import WorkspaceSettingsSkeleton from "@/components/feedback/loading/WorkspaceSettingsSkeleton";
import { Button } from "@/components/ui/button";
import GeneralSection from "@/features/workspace/components/GeneralSection";
import {
  useGetMyWorkspaceMembershipQuery,
  useGetWorkspaceByIdQuery,
  useUploadLogoMutation,
} from "@/features/workspace/workspaceApi";
import createCroppedImage from "@/utils/crop-image.utils";

const LeaveWorkspaceDialog = lazy(
  () => import("@/features/workspace/components/LeaveWorkspaceDialog"),
);

const TransferOwnership = lazy(
  () => import("@/features/workspace/components/TransferOwnership"),
);

const LogoCropDialog = lazy(
  () => import("@/features/workspace/components/LogoCropDialog"),
);

const RemoveLogoDialog = lazy(
  () => import("@/features/workspace/components/RemoveLogoDialog"),
);

const DeleteWorkspaceDialog = lazy(
  () => import("@/features/workspace/components/DeleteWorkspaceDialog"),
);

const WorkspaceSettings = () => {
  const { workspaceId } = useParams();

  const [draft, setDraft] = useState(null);
  const [sourceImage, setSourceImage] = useState("");

  const [isCropOpen, setIsCropOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);

  const [isRetrying, setIsRetrying] = useState(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetWorkspaceByIdQuery(workspaceId, {
      skip: !workspaceId,
    });

  const [uploadLogo, { isLoading: isUploadingLogo }] = useUploadLogoMutation();

  const {
    data: membershipData,
    isLoading: isMembershipLoading,
    isError: isMembershipError,
    error: membershipError,
    refetch: refetchMembership,
  } = useGetMyWorkspaceMembershipQuery(workspaceId, {
    skip: !workspaceId,
  });

  const currentUserRole = membershipData?.data?.role;

  const isOwner = currentUserRole === "owner";

  const workspace = data?.data;
  const source = JSON.stringify([workspace?._id, workspace?.name, workspace?.description, workspace?.logo]);
  const form = draft?.source === source ? draft : {
    source,
    name: workspace?.name ?? "",
    description: workspace?.description ?? "",
    logo: workspace?.logo ?? "",
  };
  const { name, description, logo } = form;
  const setName = (value) => setDraft({ ...form, name: value });
  const setDescription = (value) => setDraft({ ...form, description: value });
  const setLogo = (value) => setDraft({ ...form, logo: value });

  const hasChanges =
    name.trim() !== (workspace?.name ?? "") ||
    description.trim() !== (workspace?.description ?? "");

  useEffect(() => {
    return () => {
      if (sourceImage) {
        URL.revokeObjectURL(sourceImage);
      }
    };
  }, [sourceImage]);

  const handleRetry = async () => {
    if (!workspaceId) return;

    setIsRetrying(true);

    try {
      await Promise.allSettled([
        refetch().unwrap(),
        refetchMembership().unwrap(),
      ]);
    } finally {
      setIsRetrying(false);
    }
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
      throw new Error("The server did not return the updated workspace logo");
    }

    setLogo(updatedLogo);
    setIsCropOpen(false);
    setSourceImage("");
  };

  if ((isLoading || isMembershipLoading) && !isRetrying) {
    return <WorkspaceSettingsSkeleton isOwner={isOwner} />;
  }

  if (
    isError ||
    isMembershipError ||
    !workspace ||
    !currentUserRole ||
    isRetrying
  ) {
    return (
      <ErrorState
        title="Unable to load workspace settings"
        description={
          error?.data?.message ||
          membershipError?.data?.message ||
          "We couldn't load the workspace settings. Please try again."
        }
        onRetry={handleRetry}
        isRetrying={isRetrying}
      />
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div>
          <h1 className="text-lg font-semibold">Workspace settings</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your workspace information and configuration.
          </p>
        </div>

        <GeneralSection
          workspaceId={workspaceId}
          logo={logo}
          setSourceImage={setSourceImage}
          setIsCropOpen={setIsCropOpen}
          name={name}
          setName={setName}
          description={description}
          setDescription={setDescription}

          setIsRemoveDialogOpen={setIsRemoveDialogOpen}

          isFetching={isFetching}
          isUploadingLogo={isUploadingLogo}

          isOwner={isOwner}
          hasChanges={hasChanges}
        />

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

        {currentUserRole === "owner" && (
          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <h2 className="text-sm font-semibold text-destructive">
                Danger zone
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Permanently delete this workspace, including its projects,
                tasks, comments, and activity history.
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

      {isCropOpen && (
        <Suspense fallback={null}>
          <LogoCropDialog
            open={isCropOpen}
            onOpenChange={handleCropDialogChange}
            image={sourceImage}
            onConfirm={handleLogoSave}
          />
        </Suspense>
      )}

      {isRemoveDialogOpen && (
        <Suspense fallback={null}>
          <RemoveLogoDialog
            workspaceId={workspaceId}
            isRemoveDialogOpen={isRemoveDialogOpen}
            setIsRemoveDialogOpen={setIsRemoveDialogOpen}
            setLogo={setLogo}
          />
        </Suspense>
      )}

      {isTransferDialogOpen && (
        <Suspense fallback={null}>
          <TransferOwnership
            open={isTransferDialogOpen}
            onOpenChange={setIsTransferDialogOpen}
            workspace={workspace}
          />
        </Suspense>
      )}

      {isLeaveDialogOpen && (
        <Suspense fallback={null}>
          <LeaveWorkspaceDialog
            isLeaveDialogOpen={isLeaveDialogOpen}
            setIsLeaveDialogOpen={setIsLeaveDialogOpen}
            workspace={workspace}
          />
        </Suspense>
      )}

      {isDeleteDialogOpen && (
        <Suspense fallback={null}>
          <DeleteWorkspaceDialog
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            workspace={workspace}
          />
        </Suspense>
      )}
    </>
  );
};

export default WorkspaceSettings;
