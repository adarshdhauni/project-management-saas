import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import ErrorState from "@/components/feedback/error/ErrorState";
import DeleteDialog from "@/features/project/components/DeleteDialog";
import ProjectDialog from "@/features/project/components/ProjectDialog";
import { useGetProjectByIdQuery } from "@/features/project/projectApi";
import TaskDialog from "@/features/task/components/TaskDialog";
import { useLazyGetProjectTasksQuery } from "@/features/task/taskApi";
import ProjectDetailSkeleton from "@/components/feedback/loading/ProjectDetailSkeleton";
import ProjectDetailHeader from "@/features/project/components/ProjectDetailHeader";
import ArchiveProjectDialog from "@/features/project/components/ArchiveProjectDialog";
import RestoreProjectDialog from "@/features/project/components/RestoreProjectDialog";
import ProjectTasks from "@/features/project/components/ProjectTasks";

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

  const requestGeneration = useRef(0);

  const {
    data: projectData,
    isLoading: isProjectLoading,
    isError: isProjectError,
    error: projectError,
    refetch: refetchProject,
  } = useGetProjectByIdQuery(projectId, {
    skip: !projectId,
  });

  const [
    fetchProjectTasks,
    { isFetching: isTasksFetching, isError: isTasksError },
  ] = useLazyGetProjectTasksQuery();

  const project = projectData?.data;

  useEffect(() => {
    if (!isProjectLoading && isProjectError && projectError?.status === 404) {
      navigate(`/dashboard/workspaces/${workspaceId}/projects`, {
        replace: true,
      });
    }
  }, [isProjectLoading, isProjectError, projectError, workspaceId, navigate]);

  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  useEffect(() => {
    if (!projectId) return;

    const generation = ++requestGeneration.current;

    const run = async () => {
      setIsRefreshingTasks(true);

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
      } catch {
        if (generation !== requestGeneration.current) return;

        setTasks([]);
        setLoadedPages(0);
        setHasMore(false);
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

  const loadTasks = async (
    page,
    replace = false,
    generation = requestGeneration.current,
  ) => {
    if (!projectId) return;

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

      if (generation !== requestGeneration.current) return;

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
      if (generation !== requestGeneration.current) return;

      if (replace) {
        setTasks([]);
        setLoadedPages(0);
        setHasMore(false);
      }

      throw error;
    }
  };

  const handleRetry = async () => {
    if (!projectId) return;

    const generation = ++requestGeneration.current;

    setIsRefreshingTasks(true);

    try {
      await refetchProject().unwrap();

      if (generation !== requestGeneration.current) return;

      await loadTasks(1, true, generation);
    } catch {
      if (generation === requestGeneration.current) {
        toast.add({
          type: "error",
          title: "Failed to refresh project details or tasks.",
          priority: "high",
        });
      }
    } finally {
      if (generation === requestGeneration.current) {
        setIsRefreshingTasks(false);
      }
    }
  };

  const openCreateTask = () => {
    setSelectedTask(null);
    setIsTaskDialogOpen(true);
  };

  if (isProjectError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load project"
          description={
            projectError?.data?.message ||
            "Something went wrong while loading this project."
          }
          onRetry={handleRetry}
          isRetrying={isRefreshingTasks}
        />
      </div>
    );
  }

  if (isProjectLoading) {
    return <ProjectDetailSkeleton />;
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

        <ProjectTasks
          workspaceId={workspaceId}
          projectId={projectId}
          search={search}
          searchParam={searchParam}
          setSearchParams={setSearchParams}
          statusParam={statusParam}
          priorityParam={priorityParam}
          assigneeParam={assigneeParam}
          sortByParam={sortByParam}
          sortOrderParam={sortOrderParam}
          tasks={tasks}
          setTasks={setTasks}
          isTasksFetching={isTasksFetching}
          isTasksError={isTasksError}
          loadedPages={loadedPages}
          hasMore={hasMore}
          isRefreshingTasks={isRefreshingTasks}
          openCreateTask = {openCreateTask}
        />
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
      />
    </>
  );
};

export default ProjectDetailPage;
