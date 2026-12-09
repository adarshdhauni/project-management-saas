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
        {/* Project */}
        <Select
          value={projectParam || "all"}
          onValueChange={(value) => handleFilterChange("project", value)}
          disabled={isProjectsLoading}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-muted-foreground" />
                <span className="truncate">
                  {selectedProject?.name ?? "All projects"}
                </span>
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            <SelectSeparator />

            {projects.map((project) => (
              <SelectItem key={project._id} value={project._id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status */}
        <Select
          value={statusParam || "all"}
          onValueChange={(value) => handleFilterChange("status", value)}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex items-center gap-2">
                {selectedStatus ? (
                  <>
                    <selectedStatus.icon
                      className={`size-4 ${selectedStatus.className}`}
                    />
                    <span>{selectedStatus.label}</span>
                  </>
                ) : (
                  <>
                    <ListFilter className="size-4 text-muted-foreground" />
                    <span>All statuses</span>
                  </>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectSeparator />

            {taskStatuses.map((status) => {
              const Icon = status.icon;

              return (
                <SelectItem key={status.value} value={status.value}>
                  <div className="flex items-center gap-2">
                    <Icon className={`size-4 ${status.className}`} />
                    {status.label}
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select
          value={priorityParam || "all"}
          onValueChange={(value) => handleFilterChange("priority", value)}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex items-center gap-2">
                <Flag
                  className={`size-4 ${
                    selectedPriority?.className ?? "text-muted-foreground"
                  }`}
                />
                <span>{selectedPriority?.label ?? "All priorities"}</span>
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectSeparator />

            {taskPriorities.map((priority) => (
              <SelectItem key={priority.value} value={priority.value}>
                <div className="flex items-center gap-2">
                  <Flag className={`size-4 ${priority.className}`} />
                  {priority.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Assignee */}
        <Select
          value={assigneeParam || "all"}
          onValueChange={(value) => handleFilterChange("assignee", value)}
          disabled={isMembersLoading}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex items-center gap-2">
                {assigneeParam === "unassigned" ? (
                  <>
                    <UserRoundX className="size-4 text-muted-foreground" />
                    Unassigned
                  </>
                ) : assigneeParam ? (
                  <>
                    <UserRound className="size-4 text-muted-foreground" />
                    {selectedMember?.user?.name ??
                      selectedMember?.user?.email ??
                      "Unknown member"}
                  </>
                ) : (
                  <>
                    <Users className="size-4 text-muted-foreground" />
                    All assignees
                  </>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All assignees</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            <SelectSeparator />

            {members.map((member) => {
              const userId = member.user?._id ?? member.user;

              if (!userId) return null;

              return (
                <SelectItem key={member._id} value={userId}>
                  {member.user?.name ?? member.user?.email ?? "Member"}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={sortByParam} onValueChange={handleSortChange}>
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue>
              <div className="flex items-center gap-2">
                {selectedSort ? (
                  <>
                    <selectedSort.icon
                      className={`size-4 ${selectedSort.className}`}
                    />
                    <span>{selectedSort.label}</span>
                  </>
                ) : (
                  <>
                    <CalendarClock className="size-4 text-muted-foreground" />
                    <span>Created</span>
                  </>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            {workspaceTaskSortOptions.map((option) => {
              const Icon = option.icon;

              return (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <Icon className={`size-4 ${option.className}`} />
                    {option.label}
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
