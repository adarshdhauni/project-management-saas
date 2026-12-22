import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import ProjectDetailSkeleton from "@/components/feedback/loading/ProjectDetailSkeleton";
import ArchiveProjectDialog from "@/features/project/components/ArchiveProjectDialog";
import DeleteDialog from "@/features/project/components/DeleteDialog";
import ProjectDetailHeader from "@/features/project/components/ProjectDetailHeader";
import ProjectDialog from "@/features/project/components/ProjectDialog";
import ProjectTasks from "@/features/project/components/ProjectTasks";
import RestoreProjectDialog from "@/features/project/components/RestoreProjectDialog";
import { useGetProjectByIdQuery } from "@/features/project/projectApi";
import TaskDialog from "@/features/task/components/TaskDialog";
import { useLazyGetProjectTasksQuery } from "@/features/task/taskApi";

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

  const [search, setSearch] = useState(searchParam);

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
    setSearch(searchParam);
  }, [searchParam]);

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
    setIsRetryingProject(false);
    setIsRetryingTasks(false);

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

        if (generation !== requestGeneration.current) return;

        setTasks(result?.data?.tasks ?? []);
        setLoadedPages(1);
        setHasMore(Boolean(result?.data?.pagination?.hasNextPage));
        setTasksLoadError(null);
      } catch (error) {
        if (generation !== requestGeneration.current) return;

        setTasks([]);
        setLoadedPages(0);
        setHasMore(false);
        setTasksLoadError(error);
      } finally {
        if (generation === requestGeneration.current) {
          setIsRefreshingTasks(false);
        }
      }
    };

    run();

    return () => {
      requestGeneration.current++;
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

  const handleProjectRetry = async () => {
    if (!projectId) return;

    const generation = ++requestGeneration.current;

    setIsRetryingProject(true);

    try {
      await refetchProject().unwrap();

      if (generation !== requestGeneration.current) return;

      await loadTasks(1, true, generation);
    } catch {
    } finally {
      if (generation === requestGeneration.current) {
        setIsRetryingProject(false);
      }
    }
  };

  const handleTasksRetry = async () => {
    if (!projectId) return;

    const generation = ++requestGeneration.current;

    setIsRetryingTasks(true);

    try {
      await loadTasks(1, true, generation);
    } catch (error) {
      if (generation === requestGeneration.current) {
        setTasksLoadError(error);
      }
    } finally {
      if (generation === requestGeneration.current) {
        setIsRetryingTasks(false);
      }
    }
  };

  const loadTasks = useCallback(
    async (page, replace = false, generation) => {
      if (!projectId) return;

      const requestId =
        generation ??
        (replace ? ++requestGeneration.current : requestGeneration.current);

      try {
        const result = await fetchProjectTasks({
          projectId,
          page,
          limit: TASKS_PER_LOAD,
          status: statusParam || undefined,
          priority: priorityParam || undefined,
          assignee: assigneeParam || undefined,
          search: searchParam || undefined,
          sortBy: sortByParam,
          sortOrder: sortOrderParam,
        }).unwrap();

        if (requestId !== requestGeneration.current) return;

        setTasksLoadError(null);

        const incomingTasks = result?.data?.tasks ?? [];
        const pagination = result?.data?.pagination;

        setTasks((previous) => {
          if (replace) {
            return incomingTasks;
          }

          const existingIds = new Set(previous.map((task) => task._id));

          const uniqueIncoming = incomingTasks.filter(
            (task) => !existingIds.has(task._id),
          );

          return [...previous, ...uniqueIncoming];
        });

        setLoadedPages(page);
        setHasMore(Boolean(pagination?.hasNextPage));
      } catch (error) {
        if (requestId !== requestGeneration.current) return;

        if (replace) {
          setTasks([]);
          setLoadedPages(0);
          setHasMore(false);
          setTasksLoadError(error);
        }
        throw error;
      }
    },
    [
      projectId,
      statusParam,
      priorityParam,
      assigneeParam,
      searchParam,
      sortByParam,
      sortOrderParam,
      fetchProjectTasks,
    ],
  );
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

      <ProjectDialog
        open={isProjectDialogOpen}
        onOpenChange={setIsProjectDialogOpen}
        workspaceId={workspaceId}
        project={project}
      />

      <ArchiveProjectDialog
        isArchiveDialogOpen={isArchiveDialogOpen}
        setIsArchiveDialogOpen={setIsArchiveDialogOpen}
        selectedProject={project}
      />

      <RestoreProjectDialog
        isRestoreDialogOpen={isRestoreDialogOpen}
        setIsRestoreDialogOpen={setIsRestoreDialogOpen}
        selectedProject={project}
      />

      <DeleteDialog
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        selectedProject={project}
      />

      <TaskDialog
        open={isTaskDialogOpen}
        onOpenChange={setIsTaskDialogOpen}
        projectId={projectId}
        workspaceId={workspaceId}
        task={selectedTask}
        openCreateTask={openCreateTask}
        onTaskCreated={() => loadTasks(1, true)}
      />
    </>
  );
};

export default ProjectDetailPage;
