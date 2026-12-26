import { format, parseISO } from "date-fns";
import {
  CalendarDays,
  CircleDashed,
  Flag,
  UserRound,
  UserRoundX,
} from "lucide-react";
import React, { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { taskPriorities, taskStatuses } from "@/constants/task.constants";

const TaskFormFields = ({
  form,
  setForm,
  isLoading,
  members,
  isMembersLoading,
  trimmedTitle,
  titleError,
  descriptionError,
}) => {
  const [isDueDatePopoverOpen, setIsDueDatePopoverOpen] = useState(false);

  const handleChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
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

      <Field data-disabled={isLoading} data-invalid={descriptionError !== ""}>
        <FieldLabel htmlFor="task-description">
          Description <span className="text-muted-foreground">(optional)</span>
        </FieldLabel>

        <Textarea
          id="task-description"
          placeholder="What needs to be done?"
          value={form.description}
          onChange={(event) => handleChange("description", event.target.value)}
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
          <FieldLabel htmlFor="task-status">
            Status <span className="text-muted-foreground">(optional)</span>
          </FieldLabel>

          <Select
            id="task-status"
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
                    return (
                      <div className="flex items-center gap-2">
                        <CircleDashed className="size-4 text-muted-foreground" />
                        <span>No status</span>
                      </div>
                    );
                  }

                  const Icon = selectedStatus.icon;

                  return (
                    <div className="flex items-center gap-2">
                      <Icon className={`size-4 ${selectedStatus.className}`} />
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

          <FieldDescription> Choose a status for your task. </FieldDescription>
        </Field>

        <Field data-disabled={isLoading}>
          <FieldLabel htmlFor="task-priority">
            Priority <span className="text-muted-foreground">(optional)</span>
          </FieldLabel>

          <Select
            id="task-priority"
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
                    return (
                      <div className="flex items-center gap-2">
                        <CircleDashed className="size-4 text-muted-foreground" />
                        <span>No priority</span>
                      </div>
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
        <FieldLabel htmlFor="task-assignee">
          Assignee <span className="text-muted-foreground">(optional)</span>
        </FieldLabel>

        <Select
          id="task-assignee"
          value={form.assignee || "unassigned"}
          onValueChange={(value) =>
            handleChange("assignee", value === "unassigned" ? "" : value)
          }
          disabled={isLoading || isMembersLoading}
        >
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue
              placeholder={
                isMembersLoading ? "Loading members..." : "Select an assignee"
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

                if (!selectedAssignee) {
                  return (
                    <div className="flex items-center gap-2">
                      <UserRound className="size-4 text-muted-foreground" />
                      <span>Unknown member</span>
                    </div>
                  );
                }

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
                      {member.user?.name ?? member.user?.email ?? "Member"}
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
        <FieldLabel htmlFor="task-dueDate">
          Due date <span className="text-muted-foreground">(optional)</span>
        </FieldLabel>

        <Popover
          open={isDueDatePopoverOpen}
          onOpenChange={setIsDueDatePopoverOpen}
        >
          <PopoverTrigger
            disabled={isLoading}
            render={
              <Button
                id="task-dueDate"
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
                handleChange("dueDate", date ? format(date, "yyyy-MM-dd") : "");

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
  );
};

export default TaskFormFields;
