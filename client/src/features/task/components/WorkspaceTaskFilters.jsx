import {
  CalendarClock,
  Flag,
  Layers,
  ListFilter,
  Search,
  UserRound,
  UserRoundX,
  Users,
} from "lucide-react";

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
  taskStatuses,
  workspaceTaskSortOptions,
} from "@/constants/task.constants";

import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";
import { useGetWorkspaceProjectsQuery } from "@/features/project/projectApi";
import {
  getProjectColorClass,
  getProjectIcon,
} from "@/constants/project-options.constants";

const WorkspaceTaskFilters = ({
  workspaceId,
  search,
  setSearch,
  setSearchParams,
  statusParam,
  priorityParam,
  assigneeParam,
  projectParam,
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

  const { data: projectsData, isLoading: isProjectsLoading } =
    useGetWorkspaceProjectsQuery(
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
  const projects = projectsData?.data?.projects ?? [];

  const handleFilterChange = (key, value) => {
    setSearchParams(
      (params) => {
        if (value === "all") {
          params.delete(key);
        } else {
          params.set(key, value);
        }

        return params;
      },
      { replace: true },
    );
  };

  const handleSortChange = (value) => {
    setSearchParams(
      (params) => {
        params.set("sortBy", value);
        params.set("sortOrder", "asc");

        return params;
      },
      { replace: true },
    );
  };

  const selectedStatus = taskStatuses.find(
    (item) => item.value === statusParam,
  );

  const selectedPriority = taskPriorities.find(
    (item) => item.value === priorityParam,
  );

  const selectedProject = projects.find(
    (project) => project._id === projectParam,
  );

  const selectedMember = members.find(
    (member) => (member.user?._id ?? member.user) === assigneeParam,
  );

  const selectedSort = workspaceTaskSortOptions.find(
    (item) => item.value === sortByParam,
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tasks..."
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Select
          value={projectParam || "all"}
          onValueChange={(value) => handleFilterChange("project", value)}
          disabled={isProjectsLoading}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex min-w-0 items-center gap-2">
                {selectedProject ? (
                  (() => {
                    const Icon = getProjectIcon(selectedProject.icon);

                    return (
                      <div
                        className={`flex size-6 shrink-0 items-center justify-center rounded-md ${getProjectColorClass(selectedProject.color)}`}
                      >
                        <Icon className="size-3.5" />
                      </div>
                    );
                  })()
                ) : (
                  <Layers className="size-4 shrink-0 text-muted-foreground" />
                )}

                <span className="truncate">
                  {selectedProject?.name ?? "All projects"}
                </span>
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-muted-foreground" />
                <span>All projects</span>
              </div>
            </SelectItem>

            <SelectSeparator />

            {projects.map((project) => {
              const Icon = getProjectIcon(project.icon);

              return (
                <SelectItem
                  key={project._id}
                  value={project._id}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md ${getProjectColorClass(project.color)}`}
                    >
                      <Icon className="size-4" />
                    </div>

                    <span className="truncate">{project.name}</span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        <Select
          value={statusParam || "all"}
          onValueChange={(value) => handleFilterChange("status", value)}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              {selectedStatus ? (
                <div className="flex min-w-0 items-center gap-2">
                  <selectedStatus.icon
                    className={`size-4 shrink-0 ${selectedStatus.className}`}
                  />
                  <span className="truncate">{selectedStatus.label}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Layers className="size-4 text-muted-foreground" />
                  <span>All statuses</span>
                </div>
              )}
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
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              {selectedPriority ? (
                <div className="flex min-w-0 items-center gap-2">
                  <Flag
                    className={`size-4 shrink-0 ${selectedPriority.className}`}
                  />
                  <span className="truncate">{selectedPriority.label}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Layers className="size-4 text-muted-foreground" />
                  <span>All priorities</span>
                </div>
              )}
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
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              {assigneeParam === "unassigned" ? (
                <div className="flex items-center gap-2">
                  <UserRoundX className="size-4 text-muted-foreground" />
                  <span>Unassigned</span>
                </div>
              ) : assigneeParam ? (
                <div className="flex min-w-0 items-center gap-2">
                  <UserRound className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {selectedMember?.user?.name ??
                      selectedMember?.user?.email ??
                      "Unknown member"}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-muted-foreground" />
                  <span>All assignees</span>
                </div>
              )}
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

              if (!userId) return null;

              return (
                <SelectItem
                  key={member._id}
                  value={String(userId)}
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
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              {selectedSort ? (
                <div className="flex min-w-0 items-center gap-2">
                  <selectedSort.icon
                    className={`size-4 shrink-0 ${selectedSort.className}`}
                  />
                  <span className="truncate">{selectedSort.label}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <ListFilter className="size-4 text-muted-foreground" />
                  <span>Created date</span>
                </div>
              )}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            {workspaceTaskSortOptions.map((option) => {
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
    </div>
  );
};

export default WorkspaceTaskFilters;
