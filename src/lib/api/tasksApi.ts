import { apiClient } from "./client";
import { PaginatedTasksResponseSchema, RawTaskSchema } from "./schemas";
import { normalizeTask } from "../normalize";
import { Task } from "@/types/task";

export interface GetTasksParams {
  page: number;
  pageSize: number;
}

export interface PaginatedTasksResult {
  page: number;
  pageSize: number;
  total: number;
  items: Task[];
}

export const tasksApi = {
  async getTasks({ page, pageSize }: GetTasksParams): Promise<PaginatedTasksResult> {
    try {
      const response = await apiClient.get("/api/tasks", {
        params: { page, pageSize },
      });

      // Parse with Zod
      const parsed = PaginatedTasksResponseSchema.parse(response.data);

      // Normalize items
      const normalizedItems = parsed.items.map((item) => normalizeTask(item));

      return {
        page: parsed.page,
        pageSize: parsed.pageSize,
        total: parsed.total,
        items: normalizedItems,
      };
    } catch (error) {
      console.error("[tasksApi.getTasks] Error occurred:", error);
      throw error;
    }
  },

  async getTaskById(id: string): Promise<Task> {
    try {
      const response = await apiClient.get(`/api/tasks/${id}`);

      // Parse with Zod
      const parsed = RawTaskSchema.parse(response.data);

      // Normalize task
      return normalizeTask(parsed);
    } catch (error) {
      console.error(`[tasksApi.getTaskById] Error occurred for task ${id}:`, error);
      throw error;
    }
  },
};
