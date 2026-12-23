import { z } from "zod";

const searchSchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters.")
    .max(100, "Search query cannot exceed 100 characters."),
});

export default searchSchema;
