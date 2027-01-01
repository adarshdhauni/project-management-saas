import { useCallback } from "react";

const TASKS_PER_LOAD = 50;

const useProjectTaskActions = ({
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
}) => {
  const loadTasks = useCallback(
    async (page, replace = false, generation) => {
      if (!projectId) return;

      const requestId =
        generation ??
        (replace ? advanceGeneration() : requestGeneration.current);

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
      projectId,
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
    ],
  );

  const handleProjectRetry = useCallback(async () => {
    if (!projectId) return;

    const generation = advanceGeneration();

    setIsRetryingProject(true);

    try {
      await refetchProject().unwrap();

      if (generation !== requestGeneration.current) return;

      await loadTasks(1, true, generation);
    } catch {
      // The query exposes its error state to the view.
    } finally {
      if (generation === requestGeneration.current) {
        setIsRetryingProject(false);
      }
    }
  }, [
    projectId,
    refetchProject,
    requestGeneration,
    advanceGeneration,
    loadTasks,
    setIsRetryingProject,
  ]);

  const handleTasksRetry = useCallback(async () => {
    if (!projectId) return;

    const generation = advanceGeneration();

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
  }, [
    projectId,
    requestGeneration,
    advanceGeneration,
    loadTasks,
    setTasksLoadError,
    setIsRetryingTasks,
  ]);

  return {
    loadTasks,
    handleProjectRetry,
    handleTasksRetry,
  };
};

export default useProjectTaskActions;
