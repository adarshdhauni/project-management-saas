import { ArrowLeft } from "lucide-react";
import { lazy, Suspense, useCallback,useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import ProjectDetailSkeleton from "@/components/feedback/loading/ProjectDetailSkeleton";
import ProjectDetailHeader from "@/features/project/components/ProjectDetailHeader";
import ProjectTasks from "@/features/project/components/ProjectTasks";
import { useGetProjectByIdQuery } from "@/features/project/projectApi";
import { useLazyGetProjectTasksQuery } from "@/features/task/taskApi";
import useProjectTaskActions from "@/hooks/useProjectTaskActions";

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

const TaskDialog = lazy(() => import("@/features/task/components/TaskDialog"));

const TASKS_PER_LOAD = 50;

const ProjectDetailPage = () => {
  const navigate = useNavigate();

  const { workspaceId, projectId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const statusParam = searchParams.get("status") ?? "";
  const priorityParam = searchParams.get("priority") ?? "";
  const assigneeParam = searchParams.get("assignee") ?? "";
  const sortByParam = searchParams.get("sortBy") ?? "position";
  const sortOrderParam = searchParams.get("sortOrder") ?? "asc";

  const [searchDraft, setSearchDraft] = useState({ source: searchParam, value: searchParam });
  const search = searchDraft.source === searchParam ? searchDraft.value : searchParam;
  const setSearch = (value) => setSearchDraft({ source: searchParam, value });

  const [tasks, setTasks] = useState([]);
  const [loadedPages, setLoadedPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [isRefreshingTasks, setIsRefreshingTasks] = useState(false);

  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [tasksLoadError, setTasksLoadError] = useState(null);
  const [isRetryingProject, setIsRetryingProject] = useState(false);
  const [isRetryingTasks, setIsRetryingTasks] = useState(false);

  const requestGeneration = useRef(0);
  const advanceGeneration = useCallback(() => ++requestGeneration.current, []);
  const tasksRef = useRef(null);
  const previousFilters = useRef({
    searchParam,
    statusParam,
    priorityParam,
    assigneeParam,
    sortByParam,
    sortOrderParam,
  });

  const {
    data: projectData,
    isLoading: isProjectLoading,
    isFetching: isProjectFetching,
    isError: isProjectError,
    error: projectError,
    refetch: refetchProject,
  } = useGetProjectByIdQuery(projectId, {
    skip: !projectId,
  });

  const [fetchProjectTasks, { isFetching: isTasksFetching }] =
    useLazyGetProjectTasksQuery();

  const project = projectData?.data;

  useEffect(() => {
    if (
      !isProjectLoading &&
      !isProjectFetching &&
      isProjectError &&
      projectError?.status === 404
    ) {
      navigate(`/dashboard/workspaces/${workspaceId}/projects`, {
        replace: true,
      });
    }
  }, [
    isProjectLoading,
    isProjectFetching,
    isProjectError,
    projectError,
    workspaceId,
    navigate,
  ]);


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

          return params;
        },
        { replace: true },
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, searchParam, setSearchParams]);

  useEffect(() => {
    if (!projectId) return;

    const generation = ++requestGeneration.current;

    let cancelled = false;
    const run = async () => {
      setIsRefreshingTasks(true);
      setTasksLoadError(null);

      try {
        const result = await fetchProjectTasks({
          projectId,
          page: 1,
          limit: TASKS_PER_LOAD,
          status: statusParam || undefined,
          priority: priorityParam || undefined,
          assignee: assigneeParam || undefined,
          search: searchParam || undefined,
          sortBy: sortByParam,
          sortOrder: sortOrderParam,
        }).unwrap();

        if (cancelled || generation !== requestGeneration.current) return;

        setTasks(result?.data?.tasks ?? []);
        setLoadedPages(1);
        setHasMore(Boolean(result?.data?.pagination?.hasNextPage));
        setTasksLoadError(null);
      } catch (error) {
        if (cancelled || generation !== requestGeneration.current) return;

        setTasks([]);
        setLoadedPages(0);
        setHasMore(false);
        setTasksLoadError(error);
      } finally {
        if (!cancelled && generation === requestGeneration.current) {
          setIsRefreshingTasks(false);
          setIsRetryingProject(false);
          setIsRetryingTasks(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    projectId,
    searchParam,
    statusParam,
    priorityParam,
    assigneeParam,
    sortByParam,
    sortOrderParam,
    fetchProjectTasks,
  ]);

  useEffect(() => {
    const previous = previousFilters.current;

    const filtersChanged =
      previous.searchParam !== searchParam ||
      previous.statusParam !== statusParam ||
      previous.priorityParam !== priorityParam ||
      previous.assigneeParam !== assigneeParam ||
      previous.sortByParam !== sortByParam ||
      previous.sortOrderParam !== sortOrderParam;

    previousFilters.current = {
      searchParam,
      statusParam,
      priorityParam,
      assigneeParam,
      sortByParam,
      sortOrderParam,
    };

    if (!filtersChanged) return;

    tasksRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [
    searchParam,
    statusParam,
    priorityParam,
    assigneeParam,
    sortByParam,
    sortOrderParam,
  ]);

  const { loadTasks, handleProjectRetry, handleTasksRetry } =
    useProjectTaskActions({
      projectId,
      refetchProject,
      fetchProjectTasks,
      requestGeneration,
      advanceGeneration,
      statusParam,
      priorityParam,
      assigneeParam,
      searchParam,
      sortByParam,
      sortOrderParam,
      setTasks,
      setLoadedPages,
      setHasMore,
      setTasksLoadError,
      setIsRetryingProject,
      setIsRetryingTasks,
    });

  const openCreateTask = () => {
    setSelectedTask(null);
    setIsTaskDialogOpen(true);
  };

  if (isProjectLoading && !project && !isRetryingProject) {
    return <ProjectDetailSkeleton />;
  }

  if (!project || isRetryingProject) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load project"
          description={
            projectError?.data?.message ||
            "Something went wrong while loading this project."
          }
          onRetry={handleProjectRetry}
          isRetrying={isRetryingProject}
        />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={`/dashboard/workspaces/${workspaceId}/projects`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Projects
        </Link>

        <ProjectDetailHeader
          project={project}
          setIsProjectDialogOpen={setIsProjectDialogOpen}
          setIsArchiveDialogOpen={setIsArchiveDialogOpen}
          setIsRestoreDialogOpen={setIsRestoreDialogOpen}
          setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        />

        <div ref={tasksRef} className="scroll-mt-20">
          <ProjectTasks
            workspaceId={workspaceId}
            projectId={projectId}
            requestGeneration={requestGeneration}

            search={search}
            setSearch={setSearch}
            searchParam={searchParam}
            statusParam={statusParam}
            priorityParam={priorityParam}
            assigneeParam={assigneeParam}
            sortByParam={sortByParam}
            sortOrderParam={sortOrderParam}
            setSearchParams={setSearchParams}

            tasks={tasks}
            setTasks={setTasks}
            loadedPages={loadedPages}
            hasMore={hasMore}

            isTasksFetching={isTasksFetching}
            tasksLoadError={tasksLoadError}
            isRetryingTasks={isRetryingTasks}
            isRefreshingTasks={isRefreshingTasks}

            openCreateTask={openCreateTask}
            handleTasksRetry={handleTasksRetry}
            loadTasks={loadTasks}
          />
        </div>
      </div>

      {isProjectDialogOpen && (
        <Suspense fallback={null}>
          <ProjectDialog
            open={isProjectDialogOpen}
            onOpenChange={setIsProjectDialogOpen}
            workspaceId={workspaceId}
            project={project}
          />
        </Suspense>
      )}

      {isArchiveDialogOpen && (
        <Suspense fallback={null}>
          <ArchiveProjectDialog
            isArchiveDialogOpen={isArchiveDialogOpen}
            setIsArchiveDialogOpen={setIsArchiveDialogOpen}
            selectedProject={project}
          />
        </Suspense>
      )}

      {isRestoreDialogOpen && (
        <Suspense fallback={null}>
          <RestoreProjectDialog
            isRestoreDialogOpen={isRestoreDialogOpen}
            setIsRestoreDialogOpen={setIsRestoreDialogOpen}
            selectedProject={project}
          />
        </Suspense>
      )}

      {isDeleteDialogOpen && (
        <Suspense fallback={null}>
          <DeleteDialog
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            selectedProject={project}
          />
        </Suspense>
      )}

      {isTaskDialogOpen && (
        <Suspense fallback={null}>
          <TaskDialog
            open={isTaskDialogOpen}
            onOpenChange={setIsTaskDialogOpen}
            projectId={projectId}
            workspaceId={workspaceId}
            task={selectedTask}
            openCreateTask={openCreateTask}
            onTaskCreated={() => loadTasks(1, true)}
          />
        </Suspense>
      )}
    </>
  );
};

export default ProjectDetailPage;
