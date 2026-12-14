import {
  Flag,
  GripVertical,
  Layers,
  Search,
  UserRound,
  UserRoundX,
  Users,
} from "lucide-react";
import React from "react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  taskPriorities,
  taskSortOptions,
  taskStatuses,
} from "@/constants/task.constants";
import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";

const TaskFilters = ({
  workspaceId,

  search,
  setSearch,
  setSearchParams,
  statusParam,
  priorityParam,
  assigneeParam,
  sortByParam,
}) => {
  const { data: membersData, isLoading: isMembersLoading } =
    useGetWorkspaceMembersQuery(
      {
        workspaceId,
        page: 1,
        limit: 100,
      },
      {
        skip: !workspaceId,
      },
    );

  const members = membersData?.data?.members ?? [];

  const handleFilterChange = (key, value) => {
    setSearchParams((params) => {
      if (value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }

      return params;
    });
  };

  const handleSortChange = (value) => {
    setSearchParams((params) => {
      if (value === "position") {
        params.delete("sortBy");
        params.delete("sortOrder");
      } else {
        params.set("sortBy", value);
        params.set("sortOrder", "asc");
      }

      return params;
    });
  };
  return (
    <div className="flex flex-col gap-3 lg:flex-row">
      <div className="relative w-full lg:w-64">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tasks..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusParam || "all"}
        onValueChange={(value) => handleFilterChange("status", value)}
      >
        <SelectTrigger className="w-full cursor-pointer lg:w-40">
          <SelectValue>
            {(() => {
              const selectedStatus = taskStatuses.find(
                (item) => item.value === statusParam,
              );

              if (statusParam === "") {
                return (
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-muted-foreground" />
                    <span>All statuses</span>
                  </div>
                );
              }

              const Icon = selectedStatus.icon;

              return (
                <div className="flex items-center gap-2">
                  <Icon className={`size-4 ${selectedStatus.className}`} />
                  <span>{selectedStatus.label}</span>
                </div>
              );
            })()}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="all" className="cursor-pointer">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span>All statuses</span>
            </div>
          </SelectItem>

          <SelectSeparator />
          {taskStatuses.map((status) => {
            const Icon = status.icon;

            return (
              <SelectItem
                key={status.value}
                value={status.value}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Icon className={`size-4 ${status.className}`} />
                  <span>{status.label}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <Select
        value={priorityParam || "all"}
        onValueChange={(value) => handleFilterChange("priority", value)}
      >
        <SelectTrigger className="w-full cursor-pointer lg:w-40">
          <SelectValue>
            {(() => {
              const selectedPriority = taskPriorities.find(
                (item) => item.value === priorityParam,
              );

              if (priorityParam === "") {
                return (
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-muted-foreground" />
                    <span>All priorities</span>
                  </div>
                );
              }

              return (
                <div className="flex items-center gap-2">
                  <Flag className={`size-4 ${selectedPriority.className}`} />
                  <span>{selectedPriority.label}</span>
                </div>
              );
            })()}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="all" className="cursor-pointer">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span>All priorities</span>
            </div>
          </SelectItem>

          <SelectSeparator />
          {taskPriorities.map((priority) => (
            <SelectItem
              key={priority.value}
              value={priority.value}
              className="cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Flag className={`size-4 ${priority.className}`} />
                <span>{priority.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={assigneeParam || "all"}
        onValueChange={(value) => handleFilterChange("assignee", value)}
        disabled={isMembersLoading}
      >
        <SelectTrigger className="w-full cursor-pointer lg:w-40">
          <SelectValue>
            {(() => {
              if (assigneeParam === "") {
                return (
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-muted-foreground" />
                    <span>All assignees</span>
                  </div>
                );
              }

              if (assigneeParam === "unassigned") {
                return (
                  <div className="flex items-center gap-2">
                    <UserRoundX className="size-4 text-muted-foreground" />
                    <span>Unassigned</span>
                  </div>
                );
              }

              const selectedAssignee = members.find(
                (member) => (member.user?._id ?? member.user) === assigneeParam,
              );

              return (
                <div className="flex items-center gap-2">
                  <UserRound className="size-4 text-muted-foreground" />
                  <span>
                    {selectedAssignee?.user?.name ??
                      selectedAssignee?.user?.email ??
                      "Unknown member"}
                  </span>
                </div>
              );
            })()}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="all" className="cursor-pointer">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <span>All assignees</span>
            </div>
          </SelectItem>

          <SelectItem value="unassigned" className="cursor-pointer">
            <div className="flex items-center gap-2">
              <UserRoundX className="size-4 text-muted-foreground" />
              <span>Unassigned</span>
            </div>
          </SelectItem>

          <SelectSeparator />

          {members.map((member) => {
            const userId = member.user?._id ?? member.user;

            return (
              <SelectItem
                key={member._id}
                value={userId}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <UserRound className="size-4 text-muted-foreground" />
                  <span>
                    {member.user?.name ?? member.user?.email ?? "Member"}
                  </span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <Select value={sortByParam} onValueChange={handleSortChange}>
        <SelectTrigger className="w-full cursor-pointer lg:w-40">
          <SelectValue>
            {(() => {
              const selectedSort = taskSortOptions.find(
                (item) => item.value === sortByParam,
              );

              if (!selectedSort) {
                return (
                  <div className="flex items-center gap-2">
                    <GripVertical className="size-4 text-muted-foreground" />
                    <span>Position</span>
                  </div>
                );
              }

              const Icon = selectedSort.icon;

              return (
                <div className="flex items-center gap-2">
                  <Icon className={`size-4 ${selectedSort.className}`} />
                  <span>{selectedSort.label}</span>
                </div>
              );
            })()}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          {taskSortOptions.map((option) => {
            const Icon = option.icon;

            return (
              <SelectItem
                key={option.value}
                value={option.value}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Icon className={`size-4 ${option.className}`} />
                  <span>{option.label}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};

export default TaskFilters;
