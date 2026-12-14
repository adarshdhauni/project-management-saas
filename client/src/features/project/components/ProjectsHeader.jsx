import { Archive, FolderKanban, Layers, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ProjectsHeader = ({
  search,
  setSearch,
  filterValue,
  handleCreateProject,
  handleFilterChange,
  isLoading,
}) => {
  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage projects and organize work in this workspace.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleCreateProject}
          className="cursor-pointer"
        >
          <Plus data-icon="inline-start" />
          New project
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            disabled={isLoading}
            className="pl-9"
          />
        </div>

        <Select value={filterValue} onValueChange={handleFilterChange}>
          <SelectTrigger className="w-full sm:w-40 cursor-pointer">
            <SelectValue>
              {(() => {
                const selectedFilter = [
                  { value: "active", label: "Active", Icon: FolderKanban },
                  { value: "archived", label: "Archived", Icon: Archive },
                  { value: "all", label: "All projects", Icon: Layers },
                ].find((item) => item.value === filterValue);

                if (!selectedFilter) {
                  return "Select filter";
                }

                const Icon = selectedFilter.Icon;

                return (
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{selectedFilter.label}</span>
                  </div>
                );
              })()}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="active" className="cursor-pointer">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4" />
                <span>Active</span>
              </div>
            </SelectItem>

            <SelectItem value="archived" className="cursor-pointer">
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4" />
                <span>Archived</span>
              </div>
            </SelectItem>

            <SelectItem value="all" className="cursor-pointer">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                <span>All projects</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default ProjectsHeader;
