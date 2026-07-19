import { Task } from "@/types/task";
import {
    selectAllTasks,
    selectFilteredSortedTasks,
    selectPagedTasks,
    selectPagination,
    selectTaskById,
    selectTasksStatus,
    TaskListFilters,
} from "../src/features/tasks/tasksSelectors";
import { RootState } from "../src/store/store";

describe("tasksSelectors", () => {
  const mockTask1: Task = {
    id: "t1",
    title: "Task 1",
    type: "image",
    status: "in_progress",
    assignee: { id: "u1", name: "Asha" },
    annotationCount: 3,
    updatedAt: 1719600000000,
    meta: {},
  };

  const mockTask2: Task = {
    id: "t2",
    title: "Task 2",
    type: "text",
    status: "done",
    assignee: null,
    annotationCount: 10,
    updatedAt: 1719600037000,
    meta: {},
  };

  const mockState: RootState = {
    tasks: {
      ids: ["t2", "t1"], // Sorted by updatedAt descending (mockTask2 is newer)
      entities: {
        t1: mockTask1,
        t2: mockTask2,
      },
      status: "succeeded",
      error: null,
      pagination: {
        page: 1,
        pageSize: 20,
        total: 2,
      },
      lastUpdatedAt: 1719600040000,
      isStale: false,
      wsStatus: "closed",
    },
  };

  const baseFilters: TaskListFilters = {
    typeFilter: "all",
    statusFilter: "all",
    searchTerm: "",
    sortBy: "updatedAt",
    sortDirection: "desc",
  };

  it("should select all tasks sorted by adapter default (updatedAt descending)", () => {
    const result = selectAllTasks(mockState);
    expect(result).toEqual([mockTask2, mockTask1]);
  });

  it("should filter tasks by type", () => {
    const filters: TaskListFilters = { ...baseFilters, typeFilter: "image" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([mockTask1]);
  });

  it("should filter tasks by status", () => {
    const filters: TaskListFilters = { ...baseFilters, statusFilter: "done" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([mockTask2]);
  });

  it("should search tasks by title", () => {
    const filters: TaskListFilters = { ...baseFilters, searchTerm: "task 1" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([mockTask1]);
  });

  it("should sort tasks by annotationCount ascending", () => {
    const filters: TaskListFilters = { ...baseFilters, sortBy: "annotationCount", sortDirection: "asc" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([mockTask1, mockTask2]);
  });

  it("should page filtered tasks", () => {
    const filters = baseFilters;
    const resultPage1 = selectPagedTasks(mockState, filters, 1, 1);
    const resultPage2 = selectPagedTasks(mockState, filters, 2, 1);

    expect(resultPage1).toEqual([mockTask2]);
    expect(resultPage2).toEqual([mockTask1]);
  });

  it("should select tasks slice loading status", () => {
    const result = selectTasksStatus(mockState);
    expect(result).toBe("succeeded");
  });

  it("should select pagination state", () => {
    const result = selectPagination(mockState);
    expect(result).toEqual({
      page: 1,
      pageSize: 20,
      total: 2,
    });
  });

  it("should select a task by its ID", () => {
    const result = selectTaskById(mockState, "t1");
    expect(result).toEqual(mockTask1);

    const nonExistent = selectTaskById(mockState, "t99");
    expect(nonExistent).toBeUndefined();
  });

  it("should search tasks by ID", () => {
    const filters: TaskListFilters = { ...baseFilters, searchTerm: "t2" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([mockTask2]);
  });

  it("should return empty array when search matches nothing", () => {
    const filters: TaskListFilters = { ...baseFilters, searchTerm: "nonexistent" };
    const result = selectFilteredSortedTasks(mockState, filters);
    expect(result).toEqual([]);
  });

  it("should combine type filter and search correctly", () => {
    const filters: TaskListFilters = {
      ...baseFilters,
      typeFilter: "image",
      searchTerm: "task",
    };
    const result = selectFilteredSortedTasks(mockState, filters);
    // Only mockTask1 is type "image" and matches "task"
    expect(result).toEqual([mockTask1]);
  });

  it("should sort by annotationCount descending", () => {
    const filters: TaskListFilters = {
      ...baseFilters,
      sortBy: "annotationCount",
      sortDirection: "desc",
    };
    const result = selectFilteredSortedTasks(mockState, filters);
    // mockTask2 has 10, mockTask1 has 3
    expect(result).toEqual([mockTask2, mockTask1]);
  });
});
