import { createSlice, createEntityAdapter, PayloadAction } from "@reduxjs/toolkit";
import { Task, Assignee } from "@/types/task";
import { TasksSliceState, WsConnectionStatus } from "./tasksTypes";
import { fetchTasks, fetchTaskById } from "./tasksThunks";

export const tasksAdapter = createEntityAdapter<Task>({
  // Sort by updatedAt descending by default (can be custom sorted by selectors)
  sortComparer: (a, b) => {
    const timeA = a.updatedAt ?? 0;
    const timeB = b.updatedAt ?? 0;
    return timeB - timeA;
  },
});

const initialState: TasksSliceState = tasksAdapter.getInitialState({
  status: "idle",
  error: null,
  pagination: {
    page: 1,
    pageSize: 20,
    total: 0,
  },
  lastUpdatedAt: null,
  isStale: false,
  wsStatus: "closed",
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    // Manually merge patches from WebSockets
    taskPatched(state, action: PayloadAction<{ id: string; changes: Partial<Task> }>) {
      const { id, changes } = action.payload;
      tasksAdapter.updateOne(state, { id, changes });
      state.lastUpdatedAt = Date.now();
    },
    // Bump annotation count when new annotation is recorded
    annotationRecorded(state, action: PayloadAction<{ taskId: string; by: string; at: number }>) {
      const { taskId } = action.payload;
      const task = state.entities[taskId];
      if (task) {
        task.annotationCount += 1;
        task.updatedAt = action.payload.at;
        state.lastUpdatedAt = Date.now();
      }
    },
    // Update WebSocket connection status
    setWsStatus(state, action: PayloadAction<WsConnectionStatus>) {
      state.wsStatus = action.payload;
    },
    // Hydrate slice state from cached data (IndexedDB)
    hydrateCachedTasks(
      state,
      action: PayloadAction<{ items: Task[]; cachedAt: number }>
    ) {
      tasksAdapter.setAll(state, action.payload.items);
      state.isStale = true; // Mark as stale until network fetch resolves
      state.lastUpdatedAt = action.payload.cachedAt;
      state.pagination.total = action.payload.items.length;
      state.status = "succeeded";
    },
    // Clear status/error states manually if needed
    resetStatus(state) {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchTasks thunk
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Paginated REST response overwrites current set of tasks in page view
        tasksAdapter.setAll(state, action.payload.items);
        state.pagination.page = action.payload.page;
        state.pagination.pageSize = action.payload.pageSize;
        state.pagination.total = action.payload.total;
        state.isStale = false; // Fresh data from network
        state.lastUpdatedAt = Date.now();
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to fetch tasks";
      })
      // fetchTaskById thunk (WS backfill)
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        tasksAdapter.upsertOne(state, action.payload);
        state.lastUpdatedAt = Date.now();
      });
  },
});

export const {
  taskPatched,
  annotationRecorded,
  setWsStatus,
  hydrateCachedTasks,
  resetStatus,
} = tasksSlice.actions;

export default tasksSlice.reducer;
