import { z } from "zod";

const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),
    email: z.email().trim().toLowerCase().optional(),
    currentPassword: z.string().min(1).max(64).optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.email !== undefined, {
    message: "At least one field must be provided.",
  });

export default updateUserSchema;
