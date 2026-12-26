import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRelativeTime } from "@/utils/date.utils";
import getUserInitials from "@/utils/user-initials.utils";
import { memo } from "react";

const MemberListItem = ({
  member,
  currentUserRole,
  onChangeRole,
  onRemove,
}) => {
  const canChangeRole = currentUserRole === "owner" && member.role !== "owner";

  const canRemoveMember =
    currentUserRole === "owner"
      ? member.role !== "owner"
      : currentUserRole === "admin"
        ? member.role === "member"
        : false;

  const canManageMember = canChangeRole || canRemoveMember;
  const user = member.user;
  const initials = getUserInitials(user?.name);

  return (
    <div className="flex items-center gap-3 px-3 py-4 sm:px-4">
      <Avatar className="size-9 shrink-0">
        <AvatarImage
          src={user?.avatar ?? undefined}
          alt={user?.name ?? "Member"}
        />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {user?.name ?? "Unknown user"}
        </p>

        <p className="truncate text-xs text-muted-foreground">
          {user?.email ?? "No email"}
        </p>
      </div>

      <div className="hidden sm:block">
        <Badge variant="secondary" className="capitalize">
          {member.role}
        </Badge>
      </div>

      <p className="hidden w-24 text-right text-xs text-muted-foreground md:block">
        {formatRelativeTime(member.createdAt)}
      </p>

      {canManageMember && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={`Actions for ${user?.name ?? "member"}`}
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
            {canChangeRole && (
              <DropdownMenuItem
                onClick={() => onChangeRole(member)}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2"
              >
                <Pencil className="size-4" />
                <span>Change role</span>
              </DropdownMenuItem>
            )}

            {canChangeRole && canRemoveMember && (
              <DropdownMenuSeparator className="my-1.5" />
            )}

            {canRemoveMember && (
              <DropdownMenuItem
                onClick={() => onRemove(member)}
                className="cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4" />
                <span>Remove member</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
};

export default memo(MemberListItem);
