import { RootState } from "@/store/store";
import { TaskStatus, TaskType } from "@/types/task";
import { createSelector } from "@reduxjs/toolkit";
import { tasksAdapter } from "./tasksSlice";

const adapterSelectors = tasksAdapter.getSelectors<RootState>(
  (state) => state.tasks
);

export const selectTasksState = (state: RootState) => state.tasks;

export const selectAllTasks = adapterSelectors.selectAll;
export const selectTaskEntities = adapterSelectors.selectEntities;
export const selectTaskById = adapterSelectors.selectById;
export const selectTaskIds = adapterSelectors.selectIds;

export type TaskListFilters = {
  typeFilter: TaskType | "all";
  statusFilter: TaskStatus | "all";
  searchTerm: string;
  sortBy: "updatedAt" | "annotationCount";
  sortDirection: "asc" | "desc";
};

const filterAndSearchTasks = (
  tasks: ReturnType<typeof selectAllTasks>,
  filters: TaskListFilters
) => {
  const normalizedSearch = filters.searchTerm.trim().toLowerCase();

  return tasks
    .filter((task) => {
      if (filters.typeFilter !== "all" && task.type !== filters.typeFilter) {
        return false;
      }

      if (filters.statusFilter !== "all" && task.status !== filters.statusFilter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return (
        task.title.toLowerCase().includes(normalizedSearch) ||
        task.id.toLowerCase().includes(normalizedSearch)
      );
    })
    .slice()
    .sort((a, b) => {
      const direction = filters.sortDirection === "asc" ? 1 : -1;
      const aValue = filters.sortBy === "annotationCount" ? a.annotationCount : a.updatedAt ?? 0;
      const bValue = filters.sortBy === "annotationCount" ? b.annotationCount : b.updatedAt ?? 0;
      if (aValue === bValue) {
        return a.title.localeCompare(b.title) * direction;
      }
      return (aValue - bValue) * direction;
    });
};

export const selectFilteredSortedTasks = createSelector(
  [selectAllTasks, (_: RootState, filters: TaskListFilters) => filters],
  (tasks, filters) => filterAndSearchTasks(tasks, filters)
);

export const selectPagedTasks = createSelector(
  [selectFilteredSortedTasks, (_: RootState, __: TaskListFilters, page: number) => page, (_: RootState, ___: TaskListFilters, __: number, pageSize: number) => pageSize],
  (tasks, page, pageSize) => {
    const start = (page - 1) * pageSize;
    return tasks.slice(start, start + pageSize);
  }
);

export const selectTasksStatus = createSelector(
  [selectTasksState],
  (tasksState) => tasksState.status
);

export const selectTasksError = createSelector(
  [selectTasksState],
  (tasksState) => tasksState.error
);

export const selectPagination = createSelector(
  [selectTasksState],
  (tasksState) => tasksState.pagination
);

export const selectWsStatus = createSelector(
  [selectTasksState],
  (tasksState) => tasksState.wsStatus
);

export const selectIsStale = createSelector(
  [selectTasksState],
  (tasksState) => tasksState.isStale
);
