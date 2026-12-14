import { FolderKanban, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

const ProjectsNotFound = ({
  searchParam,
  archived,
  handleCreateProject,
  handleClearFilters,
}) => {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted">
        <FolderKanban className="size-5 text-muted-foreground" />
      </div>

      <h2 className="mt-4 text-sm font-semibold">No projects found</h2>

      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {searchParam
          ? "No projects match your search. Try adjusting it or clear your search."
          : archived
            ? "There are no archived projects."
            : "There are no projects in this workspace yet. Create your first project to get started."}
      </p>

      {searchParam ? (
        <Button
          type="button"
          variant="outline"
          className="mt-4 cursor-pointer"
          onClick={handleClearFilters}
        >
          Clear search
        </Button>
      ) : !archived ? (
        <Button
          type="button"
          variant="outline"
          onClick={handleCreateProject}
          className="mt-4 cursor-pointer"
        >
          <Plus data-icon="inline-start" />
          Create project
        </Button>
      ) : null}
    </div>
  );
};

export default ProjectsNotFound;
