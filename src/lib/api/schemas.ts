import { z } from "zod";

export const RawTaskSchema = z.object({
  id: z.unknown().optional(),
  title: z.unknown().optional(),
  type: z.unknown().optional(),
  status: z.unknown().optional(),
  assignee: z.unknown().optional(),
  annotationCount: z.unknown().optional(),
  updatedAt: z.unknown().optional(),
  meta: z.unknown().optional(),
});

export const PaginatedTasksResponseSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  items: z.array(z.unknown()),
});
