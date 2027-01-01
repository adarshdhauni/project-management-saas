import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useParams, useSearchParams } from "react-router-dom";

import ProjectsNotFound from "@/components/feedback/empty/ProjectsNotFound";
import ErrorState from "@/components/feedback/error/ErrorState";
import ProjectListSkeleton from "@/components/feedback/loading/ProjectListSkeleton";
import ProjectListItem from "@/features/project/components/ProjectListItem";
import ProjectsHeader from "@/features/project/components/ProjectsHeader";
import ProjectsPagination from "@/features/project/components/ProjectsPagination";
import { useGetWorkspaceProjectsQuery } from "@/features/project/projectApi";
import { useGetMyWorkspaceMembershipQuery } from "@/features/workspace/workspaceApi";

const ArchiveProjectDialog = lazy(
  () => import("@/features/project/components/ArchiveProjectDialog"),
);

const DeleteDialog = lazy(
  () => import("@/features/project/components/DeleteDialog"),
);

const ProjectDialog = lazy(
  () => import("@/features/project/components/ProjectDialog"),
);

const RestoreProjectDialog = lazy(
  () => import("@/features/project/components/RestoreProjectDialog"),
);

const ProjectsPage = () => {
  const { workspaceId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const pageParam = searchParams.get("page");

  const isValidPage =
    pageParam !== null &&
    Number.isSafeInteger(Number(pageParam)) &&
    Number(pageParam) > 0;
  const page = isValidPage ? Number(pageParam) : 1;

  const archivedParam = searchParams.get("archived");
  const archived =
    archivedParam === "true"
      ? true
      : archivedParam === "all"
        ? undefined
        : false;
  const filterValue =
    archivedParam === "true"
      ? "archived"
      : archivedParam === "all"
        ? "all"
        : "active";

  const [searchDraft, setSearchDraft] = useState({ source: searchParam, value: searchParam });
  const search = searchDraft.source === searchParam ? searchDraft.value : searchParam;
  const setSearch = (value) => setSearchDraft({ source: searchParam, value });
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [isRetryingProjects, setIsRetryingProjects] = useState(false);

  const projectsRef = useRef(null);
  const previousFilters = useRef({
    page,
    filterValue,
    searchParam,
  });

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetWorkspaceProjectsQuery(
      {
        workspaceId,
        page,
        limit: 20,
        search: searchParam,
        archived,
      },
      {
        skip: !workspaceId,
      },
    );
  const { data: membershipData } = useGetMyWorkspaceMembershipQuery(
    workspaceId,
    {
      skip: !workspaceId,
    },
  );

  const projects = data?.data?.projects ?? [];
  const pagination = data?.data?.pagination;
  const currentUserRole = membershipData?.data?.role;
  const canManageProjects =
    currentUserRole === "owner" || currentUserRole === "admin";


  useEffect(() => {
    if (pageParam === null || isValidPage) return;

    setSearchParams(
      (params) => {
        params.delete("page");
        return params;
      },
      { replace: true },
    );
  }, [pageParam, isValidPage, setSearchParams]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmedSearch = search.trim();

      if (trimmedSearch === searchParam) return;

      setSearchParams(
        (params) => {
          if (trimmedSearch) {
            params.set("search", trimmedSearch);
          } else {
            params.delete("search");
          }
          params.delete("page");
          return params;
        },
        { replace: true },
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, searchParam, setSearchParams]);

  useEffect(() => {
    const previous = previousFilters.current;
    const filtersChanged =
      previous.page !== page ||
      previous.filterValue !== filterValue ||
      previous.searchParam !== searchParam;

    previousFilters.current = {
      page,
      filterValue,
      searchParam,
    };
    if (!filtersChanged) return;
    projectsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [page, filterValue, searchParam]);

  const handleRetryProjects = async () => {
    setIsRetryingProjects(true);
    try {
      await refetch().unwrap();
    } catch {
      // The query exposes its error state to the view.
    } finally {
      setIsRetryingProjects(false);
    }
  };

  const handleFilterChange = (value) => {
    setSearchParams((params) => {
      params.delete("page");
      if (value === "active") {
        params.set("archived", "false");
      } else if (value === "archived") {
        params.set("archived", "true");
      } else {
        params.set("archived", "all");
      }
      return params;
    });
  };

  const handlePageChange = (nextPage) => {
    setSearchParams((params) => {
      if (nextPage === 1) {
        params.delete("page");
      } else {
        params.set("page", String(nextPage));
      }

      return params;
    });
  };

  const handleCreateProject = useCallback(() => {
    setSelectedProject(null);
    setIsProjectDialogOpen(true);
  }, []);

  const handleEditProject = useCallback((project) => {
    setSelectedProject(project);
    setIsProjectDialogOpen(true);
  }, []);

  const handleDeleteProject = useCallback((project) => {
    setSelectedProject(project);
    setIsDeleteDialogOpen(true);
  }, []);

  const handleArchiveProject = useCallback((project) => {
    setSelectedProject(project);

    if (project.archivedAt) {
      setIsRestoreDialogOpen(true);
    } else {
      setIsArchiveDialogOpen(true);
    }
  }, []);

  const handleClearFilters = () => {
    setSearch("");

    setSearchParams(
      (params) => {
        params.delete("search");
        params.delete("archived");
        params.delete("page");

        return params;
      },
      { replace: true },
    );
  };

  if (isError || isRetryingProjects) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load projects"
          description={
            error?.data?.message ||
            "We couldn't load these projects. Please try again"
          }
          onRetry={handleRetryProjects}
          isRetrying={isRetryingProjects}
        />
      </div>
    );
  }

  return (
    <>
      <div
        ref={projectsRef}
        className="mx-auto w-full max-w-5xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
      >
        <ProjectsHeader
          search={search}
          setSearch={setSearch}
          filterValue={filterValue}
          handleCreateProject={handleCreateProject}
          handleFilterChange={handleFilterChange}
          isLoading={isLoading}
        />
        <section className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
          {isLoading ? (
            <div className="divide-y divide-border">
              {Array.from({ length: 5 }).map((_, index) => (
                <ProjectListSkeleton key={index} />
              ))}
            </div>
          ) : projects.length === 0 && !isFetching ? (
            <ProjectsNotFound
              searchParam={searchParam}
              archived={archived}
              setSearch={setSearch}
              setSearchParams={setSearchParams}
              handleCreateProject={handleCreateProject}
              handleClearFilters={handleClearFilters}
            />
          ) : (
            <>
              <div className="divide-y divide-border">
                {projects.map((project) => (
                  <ProjectListItem
                    key={project._id}
                    project={project}
                    workspaceId={workspaceId}
                    canManageProjects={canManageProjects}
                    onEdit={handleEditProject}
                    onArchive={handleArchiveProject}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <ProjectsPagination
                  page={page}
                  pagination={pagination}
                  handlePageChange={handlePageChange}
                  isFetching={isFetching}
                />
              )}
            </>
          )}
        </section>
      </div>
      {isProjectDialogOpen && (
        <Suspense fallback={null}>
          <ProjectDialog
            open={isProjectDialogOpen}
            onOpenChange={setIsProjectDialogOpen}
            workspaceId={workspaceId}
            project={selectedProject}
          />
        </Suspense>
      )}

      {isArchiveDialogOpen && (
        <Suspense fallback={null}>
          <ArchiveProjectDialog
            isArchiveDialogOpen={isArchiveDialogOpen}
            setIsArchiveDialogOpen={setIsArchiveDialogOpen}
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
          />
        </Suspense>
      )}

      {isRestoreDialogOpen && (
        <Suspense fallback={null}>
          <RestoreProjectDialog
            isRestoreDialogOpen={isRestoreDialogOpen}
            setIsRestoreDialogOpen={setIsRestoreDialogOpen}
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
          />
        </Suspense>
      )}

      {isDeleteDialogOpen && (
        <Suspense fallback={null}>
          <DeleteDialog
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
          />
        </Suspense>
      )}
    </>
  );
};

export default ProjectsPage;
