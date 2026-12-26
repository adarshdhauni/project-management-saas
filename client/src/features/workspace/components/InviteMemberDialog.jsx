import { ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useInviteWorkspaceMemberMutation } from "@/features/workspace/workspaceApi";
import focusField from "@/utils/focus-field.utils";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const InviteMemberDialog = ({ open, onOpenChange, workspaceId }) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");

  const [inviteMember, { isLoading }] = useInviteWorkspaceMemberMutation();

  const trimmedEmail = email.trim();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

  const emailError = !trimmedEmail
    ? "Enter the member's email address"
    : !isEmailValid
      ? "Enter a valid email address"
      : "";

  useEffect(() => {
    if (!open) {
      setEmail("");
      setRole("member");
    }
  }, [open]);

  const validateForm = () => {
    if (!trimmedEmail) {
      focusField("invite-email");
      return "Enter the member's email address";
    }

    if (!isEmailValid) {
      focusField("invite-email");
      return emailError;
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const error = validateForm();

    if (error) {
      toast.add({
        type: "error",
        description: error,
        priority: "high",
      });

      return;
    }

    const inviteData = {
      email: trimmedEmail.toLowerCase(),
      role,
    };

    try {
      await inviteMember({
        workspaceId,
        data: inviteData,
      }).unwrap();

      toast.add({
        type: "success",
        title: "Invitation sent successfully",
      });

      onOpenChange(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to send invitation",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle>Invite member</DialogTitle>

            <DialogDescription>
              Send an invitation to join this workspace.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <Field
              data-disabled={isLoading}
              data-invalid={emailError !== "" && trimmedEmail !== ""}
            >
              <FieldLabel htmlFor="invite-email">
                Email <span className="text-destructive">*</span>
              </FieldLabel>

              <Input
                id="invite-email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isLoading}
                aria-invalid={emailError !== "" && trimmedEmail !== ""}
                required
              />

              {trimmedEmail !== "" && emailError && (
                <p className="text-xs text-destructive">{emailError}</p>
              )}

              <FieldDescription>
                Enter the email address of the person you want to invite.
              </FieldDescription>
            </Field>

            <Field data-disabled={isLoading}>
              <FieldLabel htmlFor="member-role">
                Role <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>

              <Select value={role} onValueChange={setRole} disabled={isLoading}>
                <SelectTrigger
                  id="member-role"
                  className="w-full cursor-pointer"
                >
                  <SelectValue>
                    {role === "admin" ? (
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="size-4" />
                        <span>Admin</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <UserRound className="size-4" />
                        <span>Member</span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="member" className="cursor-pointer">
                    <div className="flex items-center gap-2">
                      <UserRound className="size-4" />
                      <span>Member</span>
                    </div>
                  </SelectItem>

                  <SelectItem value="admin" className="cursor-pointer">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="size-4" />
                      <span>Admin</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              <FieldDescription>
                Choose the role this member will have in the workspace.
              </FieldDescription>
            </Field>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isLoading || !email.trim() || !isEmailValid}
              className="cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Sending...
                </>
              ) : (
                <>
                  <UserPlus data-icon="inline-start" />
                  Send invitation
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberDialog;
