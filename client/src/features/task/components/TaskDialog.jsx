import { Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "@/features/task/taskApi";
import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";

import TaskFormFields from "./TaskFormFields";
import { getErrorMessage } from "@/utils/get-error-message.utils";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  assignee: "",
  dueDate: "",
};

const TaskDialog = ({
  open,
  onOpenChange,
  projectId,
  workspaceId,
  task = null,
  onTaskCreated,
}) => {
  const isEditMode = Boolean(task);

  const [form, setForm] = useState(EMPTY_FORM);

  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();

  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const isLoading = isCreating || isUpdating;

  const trimmedTitle = form.title.trim();

  const titleValid = trimmedTitle.length >= 3 && trimmedTitle.length <= 200;

  const titleError =
    trimmedTitle.length < 3
      ? "Task title must be at least 3 characters"
      : trimmedTitle.length > 200
        ? "Task title cannot exceed 200 characters"
        : "";

  const descriptionError =
    form.description.length > 5000
      ? "Description cannot exceed 5000 characters"
      : "";

  const { data: membersData, isLoading: isMembersLoading } =
    useGetWorkspaceMembersQuery(
      {
        workspaceId,
        page: 1,
        limit: 100,
      },
      {
        skip: !open || !workspaceId,
      },
    );

  const members = membersData?.data?.members ?? [];

  useEffect(() => {
    if (!open) {
      setForm(EMPTY_FORM);
      return;
    }

    if (task) {
      setForm({
        title: task.title ?? "",
        description: task.description ?? "",
        status: task.status ?? "",
        priority: task.priority ?? "",
        assignee: task.assignee?._id ?? task.assignee ?? "",
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().slice(0, 10)
          : "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, task]);

  const validateForm = () => {
    if (!trimmedTitle) {
      focusField("task-title");
      return "Enter your task title";
    }

    if (titleError) {
      focusField("task-title");
      return titleError;
    }

    if (descriptionError) {
      focusField("task-description");
      return descriptionError;
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      toast.add({
        type: "error",
        description: validationError,
        priority: "high",
      });
      return;
    }

    const taskData = {
      title: trimmedTitle,
      description: form.description.trim() || undefined,
      status: form.status || undefined,
      priority: form.priority || undefined,
      assignee: form.assignee || undefined,
      dueDate: form.dueDate || undefined,
    };

    try {
      if (isEditMode) {
        await updateTask({
          taskId: task._id,
          data: taskData,
        }).unwrap();

        toast.add({
          type: "success",
          title: "Task updated successfully",
        });
      } else {
        await createTask({
          projectId,
          data: taskData,
        }).unwrap();

        toast.add({
          type: "success",
          title: "Task created successfully",
        });
      }

      onOpenChange(false);

      if (!isEditMode) {
        try {
          await onTaskCreated?.();
        } catch {
          toast.add({
            type: "error",
            title: "Task created, but the task list could not be refreshed",
            priority: "high",
          });
        }
      }
    } catch (error) {
      console.log(error)
      toast.add({
        type: "error",
        title: isEditMode ? "Failed to update task" : "Failed to create task",
        description: getErrorMessage(error),
        priority: "high",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit task" : "Create task"}
            </DialogTitle>

            <DialogDescription>
              {isEditMode
                ? "Update your task details."
                : "Create a task to organize and track work within this project."}
            </DialogDescription>
          </DialogHeader>

          <TaskFormFields
            form={form}
            setForm={setForm}
            members={members}
            isLoading={isCreating}
            isMembersLoading={isMembersLoading}
            trimmedTitle={trimmedTitle}
            titleError={titleError}
            descriptionError={descriptionError}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isLoading || !titleValid}
              className="cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Spinner data-icon="inline-start" />
                  {isEditMode ? "Saving..." : "Creating..."}
                </>
              ) : (
                <>
                  {isEditMode ? (
                    <Pencil data-icon="inline-start" />
                  ) : (
                    <Plus data-icon="inline-start" />
                  )}

                  {isEditMode ? "Save changes" : "Create task"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDialog;
