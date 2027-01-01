import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import WorkspaceTasks from "@/features/task/components/WorkspaceTasks";
import { useLazyGetWorkspaceTasksQuery } from "@/features/task/taskApi";

const TASKS_PER_LOAD = 50;

const WorkspaceTasksPage = () => {
  const { workspaceId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const statusParam = searchParams.get("status") ?? "";
  const priorityParam = searchParams.get("priority") ?? "";
  const assigneeParam = searchParams.get("assignee") ?? "";
  const projectParam = searchParams.get("project") ?? "";
  const sortByParam = searchParams.get("sortBy") ?? "createdAt";
  const sortOrderParam = searchParams.get("sortOrder") ?? "desc";

  const [searchDraft, setSearchDraft] = useState({ source: searchParam, value: searchParam });
  const search = searchDraft.source === searchParam ? searchDraft.value : searchParam;
  const setSearch = (value) => setSearchDraft({ source: searchParam, value });

  const [tasks, setTasks] = useState([]);
  const [loadedPages, setLoadedPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [isRefreshingTasks, setIsRefreshingTasks] = useState(false);
  const [tasksLoadError, setTasksLoadError] = useState(null);
  const [isRetryingTasks, setIsRetryingTasks] = useState(false);

  const requestGeneration = useRef(0);
  const tasksRef = useRef(null);
  const previousFilters = useRef({
    searchParam,
    statusParam,
    priorityParam,
    assigneeParam,
    projectParam,
    sortByParam,
    sortOrderParam,
  });

  const [fetchWorkspaceTasks] = useLazyGetWorkspaceTasksQuery();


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
    if (!workspaceId) return;

    const generation = ++requestGeneration.current;
    let cancelled = false;
    const run = async () => {
      setIsRefreshingTasks(true);
      setTasksLoadError(null);

      try {
        const result = await fetchWorkspaceTasks({
          workspaceId,
          page: 1,
          limit: TASKS_PER_LOAD,
          status: statusParam || undefined,
          priority: priorityParam || undefined,
          assignee: assigneeParam || undefined,
          projectId: projectParam || undefined,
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
          setIsRetryingTasks(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    workspaceId,
    searchParam,
    statusParam,
    priorityParam,
    assigneeParam,
    projectParam,
    sortByParam,
    sortOrderParam,
    fetchWorkspaceTasks,
  ]);

  useEffect(() => {
    const previous = previousFilters.current;

    const filtersChanged =
      previous.searchParam !== searchParam ||
      previous.statusParam !== statusParam ||
      previous.priorityParam !== priorityParam ||
      previous.assigneeParam !== assigneeParam ||
      previous.projectParam !== projectParam ||
      previous.sortByParam !== sortByParam ||
      previous.sortOrderParam !== sortOrderParam;

    previousFilters.current = {
      searchParam,
      statusParam,
      priorityParam,
      assigneeParam,
      projectParam,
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
    projectParam,
    sortByParam,
    sortOrderParam,
  ]);

  const loadTasks = useCallback(
    async (page, replace = false, generation) => {
      if (!workspaceId) return;

      const requestId =
        generation ??
        (replace ? ++requestGeneration.current : requestGeneration.current);

      try {
        const result = await fetchWorkspaceTasks({
          workspaceId,
          page,
          limit: TASKS_PER_LOAD,

          status: statusParam || undefined,
          priority: priorityParam || undefined,
          assignee: assigneeParam || undefined,
          projectId: projectParam || undefined,

          search: searchParam || undefined,
          sortBy: sortByParam,
          sortOrder: sortOrderParam,
        }).unwrap();

        if (requestId !== requestGeneration.current) return;

        setTasksLoadError(null);

        const incomingTasks = result?.data?.tasks ?? [];
        const pagination = result?.data?.pagination;

        setTasks((previous) => {
          if (replace) return incomingTasks;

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
      workspaceId,
      statusParam,
      priorityParam,
      assigneeParam,
      projectParam,
      searchParam,
      sortByParam,
      sortOrderParam,
      fetchWorkspaceTasks,
    ],
  );

  const handleTasksRetry = useCallback(async () => {
    if (!workspaceId) return;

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
  }, [workspaceId, loadTasks]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={`/dashboard/workspaces/${workspaceId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Workspace overview
      </Link>

      <div className="mt-6">
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View and track tasks across all projects in this workspace.
        </p>
      </div>

      <div ref={tasksRef} className="scroll-mt-20">
        <WorkspaceTasks
          workspaceId={workspaceId}
          search={search}
          setSearch={setSearch}
          setSearchParams={setSearchParams}
          searchParam={searchParam}
          statusParam={statusParam}
          priorityParam={priorityParam}
          assigneeParam={assigneeParam}
          projectParam={projectParam}
          sortByParam={sortByParam}
          sortOrderParam={sortOrderParam}
          tasks={tasks}
          loadedPages={loadedPages}
          hasMore={hasMore}
          isRefreshingTasks={isRefreshingTasks}
          tasksLoadError={tasksLoadError}
          isRetryingTasks={isRetryingTasks}
          loadTasks={loadTasks}
          handleTasksRetry={handleTasksRetry}
        />
      </div>
    </div>
  );
};

export default WorkspaceTasksPage;
