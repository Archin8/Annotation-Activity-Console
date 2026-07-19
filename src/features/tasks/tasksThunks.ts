import { createAsyncThunk } from "@reduxjs/toolkit";
import { tasksApi, GetTasksParams, PaginatedTasksResult } from "@/lib/api/tasksApi";
import { Task } from "@/types/task";
import { getCachedTasks, setCachedTasks, CachedTasksData } from "@/lib/cache/taskCache";

export const fetchTasks = createAsyncThunk<
  PaginatedTasksResult,
  GetTasksParams,
  { rejectValue: string }
>("tasks/fetchTasks", async (params, { rejectWithValue }) => {
  try {
    const result = await tasksApi.getTasks(params);
    // Cache the first page tasks for instant reload
    if (result.items && result.items.length > 0 && params.page === 1) {
      setCachedTasks(result.items).catch((err) => {
        console.error("[Cache] Background write to IndexedDB failed:", err);
      });
    }
    return result;
  } catch (error) {
    if (error instanceof Error) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue("Failed to fetch tasks");
  }
});

export const fetchTaskById = createAsyncThunk<
  Task,
  string,
  { rejectValue: string }
>("tasks/fetchTaskById", async (id, { rejectWithValue }) => {
  try {
    const task = await tasksApi.getTaskById(id);
    return task;
  } catch (error) {
    if (error instanceof Error) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue(`Failed to fetch task ${id}`);
  }
});

export const hydrateFromCache = createAsyncThunk<
  CachedTasksData | null,
  void,
  { rejectValue: string }
>("tasks/hydrateFromCache", async (_, { rejectWithValue }) => {
  try {
    const cached = await getCachedTasks();
    return cached;
  } catch (error) {
    return rejectWithValue("Failed to read from cache");
  }
});
