import { z } from "zod";

const getCommentsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  commentId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
});

export default getCommentsSchema;
