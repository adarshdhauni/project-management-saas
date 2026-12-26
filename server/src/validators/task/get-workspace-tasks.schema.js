import mongoose from "mongoose";
import { z } from "zod";

const getWorkspaceTasksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  status: z.enum(["todo", "in_progress", "in_review", "done"]).optional(),

  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),

  assignee: z
    .string()
    .refine(
      (id) => id === "unassigned" || mongoose.Types.ObjectId.isValid(id),
      {
        message: "Invalid assignee ID.",
      },
    )
    .optional(),

  projectId: z
    .string()
    .refine((id) => mongoose.Types.ObjectId.isValid(id), {
      message: "Invalid project ID.",
    })
    .optional(),

  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined),

  sortBy: z
    .enum(["position", "createdAt", "dueDate", "priority", "title"])
    .default("createdAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export default getWorkspaceTasksSchema;
