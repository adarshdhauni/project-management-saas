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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from "@/features/task/taskApi";
import { useGetWorkspaceMembersQuery } from "@/features/workspace/workspaceApi";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import {
  CalendarDays,
  CircleDashed,
  Flag,
  Pencil,
  Plus,
  UserRound,
  UserRoundX,
} from "lucide-react";
import { taskPriorities, taskStatuses } from "@/constants/taskData";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "",
  priority: "",
  assignee: "",
  dueDate: "",
};

const TaskDialog = ({
  open,
  onOpenChange,
  projectId,
  workspaceId,
  task = null,
}) => {
  const isEditMode = Boolean(task);

  const [form, setForm] = useState(EMPTY_FORM);
  const [isDueDatePopoverOpen, setIsDueDatePopoverOpen] = useState(false);

  const [createTask, { isLoading: isCreating, error }] = useCreateTaskMutation();
  console.log(error)

  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const isLoading = isCreating || isUpdating;

  const trimmedTitle = form.title.trim();

  const titleValid = trimmedTitle.length >= 3 && trimmedTitle.length <= 200;

  const titleError =
    trimmedTitle.length < 3
      ? "Task title must be at least 3 characters."
      : trimmedTitle.length > 200
        ? "Task title cannot exceed 200 characters."
        : "";

  const descriptionError =
    form.description.length > 5000
      ? "Description cannot exceed 5000 characters."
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

  const handleChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!trimmedTitle) {
      focusField("task-title");
      return "Enter your task title.";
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

    const error = validateForm();

    if (error) {
      toast.add({
        type: "error",
        description: error,
        priority: "high",
      });
      return;
    }

    const taskData = {
      title: trimmedTitle,
      description: form.description.trim() || undefined,
      status: form.status,
      priority: form.priority,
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
    } catch (error) {
      toast.add({
        type: "error",
        title: error?.data?.message || "Something went wrong",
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

          <div className="space-y-5">
            <Field
              data-disabled={isLoading}
              data-invalid={titleError !== "" && trimmedTitle !== ""}
            >
              <FieldLabel htmlFor="task-title">
                Task title <span className="text-destructive">*</span>
              </FieldLabel>

              <Input
                id="task-title"
                type="text"
                placeholder="e.g. Implement authentication"
                autoComplete="off"
                value={form.title}
                onChange={(event) => handleChange("title", event.target.value)}
                maxLength={200}
                disabled={isLoading}
                aria-invalid={titleError !== "" && trimmedTitle !== ""}
                required
              />

              {trimmedTitle !== "" && titleError && (
                <p className="text-xs text-destructive">{titleError}</p>
              )}

              <FieldDescription>
                Give your task a clear, descriptive title.
              </FieldDescription>
            </Field>

            <Field
              data-disabled={isLoading}
              data-invalid={descriptionError !== ""}
            >
              <FieldLabel htmlFor="task-description">
                Description{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>

              <Textarea
                id="task-description"
                placeholder="What needs to be done?"
                value={form.description}
                onChange={(event) =>
                  handleChange("description", event.target.value)
                }
                maxLength={5000}
                rows={4}
                disabled={isLoading}
                className="resize-none"
                aria-invalid={descriptionError !== ""}
              />

              {descriptionError && (
                <p className="text-xs text-destructive">{descriptionError}</p>
              )}

              <FieldDescription>
                Add details and context to help complete this task.
              </FieldDescription>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-disabled={isLoading}>
                <FieldLabel>
                  Status{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </FieldLabel>

                <Select
                  value={form.status}
                  onValueChange={(value) => handleChange("status", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full cursor-pointer">
                    <SelectValue>
                      {(() => {
                        const selectedStatus = taskStatuses.find(
                          (item) => item.value === form.status,
                        );

                        if (!selectedStatus) {
                          return form.status === "none" ? (
                            <div className="flex items-center gap-2">
                              <CircleDashed className="size-4 text-muted-foreground" />
                              <span>No status</span>
                            </div>
                          ) : (
                            "Select a status"
                          );
                        }

                        const Icon = selectedStatus.icon;

                        return (
                          <div className="flex items-center gap-2">
                            <Icon
                              className={`size-4 ${selectedStatus.className}`}
                            />
                            <span>{selectedStatus.label}</span>
                          </div>
                        );
                      })()}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="none" className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        <CircleDashed className="size-4 text-muted-foreground" />
                        <span>No status</span>
                      </div>
                    </SelectItem>

                    <SelectSeparator />
                    {taskStatuses.map((status) => {
                      const Icon = status.icon;

                      return (
                        <SelectItem
                          key={status.value}
                          value={status.value}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={`size-4 ${status.className}`} />
                            <span>{status.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <FieldDescription>
                  {" "}
                  Choose a status for your task.{" "}
                </FieldDescription>
              </Field>

              <Field data-disabled={isLoading}>
                <FieldLabel>
                  Priority{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </FieldLabel>

                <Select
                  value={form.priority}
                  onValueChange={(value) => handleChange("priority", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full cursor-pointer">
                    <SelectValue>
                      {(() => {
                        const selectedPriority = taskPriorities.find(
                          (item) => item.value === form.priority,
                        );

                        if (!selectedPriority) {
                          return form.priority === "none" ? (
                            <div className="flex items-center gap-2">
                              <CircleDashed className="size-4 text-muted-foreground" />
                              <span>No priority</span>
                            </div>
                          ) : (
                            "Select a priority"
                          );
                        }

                        return (
                          <div className="flex items-center gap-2">
                            <Flag
                              className={`size-4 ${selectedPriority.className}`}
                            />
                            <span>{selectedPriority.label}</span>
                          </div>
                        );
                      })()}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="none" className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        <CircleDashed className="size-4 text-muted-foreground" />
                        <span>No priority</span>
                      </div>
                    </SelectItem>

                    <SelectSeparator />
                    {taskPriorities.map((priority) => (
                      <SelectItem
                        key={priority.value}
                        value={priority.value}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Flag className={`size-4 ${priority.className}`} />
                          <span>{priority.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <FieldDescription>
                  {" "}
                  Choose a priority for your task.{" "}
                </FieldDescription>
              </Field>
            </div>

            <Field data-disabled={isLoading || isMembersLoading}>
              <FieldLabel>
                Assignee{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>

              <Select
                value={form.assignee || "unassigned"}
                onValueChange={(value) =>
                  handleChange("assignee", value === "unassigned" ? "" : value)
                }
                disabled={isLoading || isMembersLoading}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue
                    placeholder={
                      isMembersLoading
                        ? "Loading members..."
                        : "Select an assignee"
                    }
                  >
                    {(() => {
                      if (!form.assignee) {
                        return (
                          <div className="flex items-center gap-2">
                            <UserRoundX className="size-4 text-muted-foreground" />
                            <span>Unassigned</span>
                          </div>
                        );
                      }

                      const selectedAssignee = members.find(
                        (member) =>
                          (member.user?._id ?? member.user) === form.assignee,
                      );

                      if (!selectedAssignee) return "Select an assignee";

                      return (
                        <div className="flex items-center gap-2">
                          <UserRound className="size-4 text-muted-foreground" />
                          <span>
                            {selectedAssignee.user?.name ??
                              selectedAssignee.user?.email ??
                              "Member"}
                          </span>
                        </div>
                      );
                    })()}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="unassigned" className="cursor-pointer">
                    <div className="flex items-center gap-2">
                      <UserRoundX className="size-4 text-muted-foreground" />
                      <span>Unassigned</span>
                    </div>
                  </SelectItem>

                  <SelectSeparator />

                  {members.map((member) => {
                    const userId = member.user?._id ?? member.user;

                    return (
                      <SelectItem
                        key={member._id}
                        value={userId}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <UserRound className="size-4 text-muted-foreground" />
                          <span>
                            {member.user?.name ??
                              member.user?.email ??
                              "Member"}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <FieldDescription>
                Assign this task to a workspace member.
              </FieldDescription>
            </Field>

            <Field data-disabled={isLoading}>
              <FieldLabel>
                Due date{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>

              <Popover
                open={isDueDatePopoverOpen}
                onOpenChange={setIsDueDatePopoverOpen}
              >
                <PopoverTrigger
                  disabled={isLoading}
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start text-left font-normal cursor-pointer"
                    >
                      <CalendarDays className="size-4 text-muted-foreground" />

                      {form.dueDate ? (
                        format(parseISO(form.dueDate), "PPP")
                      ) : (
                        <span className="text-muted-foreground">
                          Select a due date
                        </span>
                      )}
                    </Button>
                  }
                />

                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.dueDate ? parseISO(form.dueDate) : undefined}
                    onSelect={(date) => {
                      handleChange(
                        "dueDate",
                        date ? format(date, "yyyy-MM-dd") : "",
                      );

                      if (date) setIsDueDatePopoverOpen(false);
                    }}
                    initialFocus
                  />

                  {form.dueDate && (
                    <div className="border-t border-border p-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-full cursor-pointer text-muted-foreground"
                        onClick={() => {
                          handleChange("dueDate", "");
                          setIsDueDatePopoverOpen(false);
                        }}
                      >
                        Clear date
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              <FieldDescription>
                Set a deadline for completing this task.
              </FieldDescription>
            </Field>
          </div>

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
