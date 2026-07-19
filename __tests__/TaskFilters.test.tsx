import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { tasksAdapter } from "@/features/tasks/tasksSlice";
import { Task } from "@/types/task";
import { TaskTable } from "@/components/tasks/TaskTable";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskSearch } from "@/components/tasks/TaskSearch";
import { TaskPagination } from "@/components/tasks/TaskPagination";
import {
  selectFilteredSortedTasks,
  selectPagedTasks,
  TaskListFilters,
} from "@/features/tasks/tasksSelectors";
import React, { useMemo, useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

// ── Test data ──────────────────────────────────────────────────────────

const makeSeedTask = (overrides: Partial<Task> & { id: string }): Task => ({
  title: `Task ${overrides.id}`,
  type: "image",
  status: "in_progress",
  assignee: null,
  annotationCount: 0,
  updatedAt: 1719600000000,
  meta: {},
  ...overrides,
});

const SEED_TASKS: Task[] = [
  makeSeedTask({ id: "t1", title: "Image Review", type: "image", status: "in_progress", annotationCount: 3, updatedAt: 1719600000000 }),
  makeSeedTask({ id: "t2", title: "Text Labeling", type: "text", status: "done", annotationCount: 10, updatedAt: 1719600037000 }),
  makeSeedTask({ id: "t3", title: "Audio Tagging", type: "audio", status: "qa", annotationCount: 5, updatedAt: 1719600074000 }),
  makeSeedTask({ id: "t4", title: "Unknown Type Task", type: "unknown", status: "blocked", annotationCount: 1, updatedAt: 1719600111000 }),
];

function createTestStore(tasks: Task[] = SEED_TASKS) {
  const baseState = tasksAdapter.getInitialState({
    status: "succeeded" as const,
    error: null,
    pagination: { page: 1, pageSize: 20, total: tasks.length },
    lastUpdatedAt: Date.now(),
    isStale: false,
    wsStatus: "closed" as const,
  });
  const preloadedState = tasksAdapter.setAll(baseState, tasks);

  return configureStore({
    reducer: { tasks: tasksReducer },
    preloadedState: { tasks: preloadedState },
  });
}

// ── Test harness ───────────────────────────────────────────────────────
// A minimal wrapper that mirrors page.tsx's filter/search/pagination
// wiring, but without the network fetch or header chrome.

function TestHarness({ debounceMs = 0 }: { debounceMs?: number }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<TaskListFilters["typeFilter"]>("all");
  const [statusFilter, setStatusFilter] = useState<TaskListFilters["statusFilter"]>("all");
  const [sortBy, setSortBy] = useState<TaskListFilters["sortBy"]>("updatedAt");
  const [sortDirection, setSortDirection] = useState<TaskListFilters["sortDirection"]>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearch = useDebouncedValue(searchTerm, debounceMs);

  const filters = useMemo(
    () => ({ typeFilter, statusFilter, searchTerm: debouncedSearch, sortBy, sortDirection }),
    [typeFilter, statusFilter, debouncedSearch, sortBy, sortDirection],
  );

  const pageSize = 20;

  const totalFiltered = useSelector((state: RootState) =>
    selectFilteredSortedTasks(state, filters).length,
  );

  const tasks = useSelector((state: RootState) =>
    selectPagedTasks(state, filters, currentPage, pageSize),
  );

  return (
    <div>
      <TaskSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <TaskFilters
        typeFilter={typeFilter}
        statusFilter={statusFilter}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onTypeChange={setTypeFilter}
        onStatusChange={setStatusFilter}
        onSortByChange={setSortBy}
        onSortDirectionChange={setSortDirection}
      />
      <TaskTable tasks={tasks} loading={false} error={null} />
      <TaskPagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalFiltered}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function renderHarness(tasks?: Task[], debounceMs?: number) {
  const store = createTestStore(tasks);
  return render(
    <Provider store={store}>
      <TestHarness debounceMs={debounceMs} />
    </Provider>,
  );
}

// ── Tests ──────────────────────────────────────────────────────────────

describe("Task Filters / Search / Pagination — RTL integration", () => {
  it("renders all tasks when no filters are active", () => {
    renderHarness();
    const rows = screen.getAllByRole("row");
    // 1 header row + 4 data rows
    expect(rows.length).toBe(5);
  });

  it("typing in search narrows visible rows to matches on title", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0); // no debounce for deterministic test

    const searchInput = screen.getByPlaceholderText("Search by task title or ID");
    await user.type(searchInput, "Audio");

    const rows = screen.getAllByRole("row");
    // 1 header + 1 matching data row ("Audio Tagging")
    expect(rows.length).toBe(2);
    expect(screen.getByText("Audio Tagging")).toBeInTheDocument();
  });

  it("searching by task ID narrows visible rows", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    const searchInput = screen.getByPlaceholderText("Search by task title or ID");
    await user.type(searchInput, "t2");

    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(2);
    expect(screen.getByText("Text Labeling")).toBeInTheDocument();
  });

  it("filtering by type shows only matching tasks", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    const typeSelect = screen.getByDisplayValue("All types");
    await user.selectOptions(typeSelect, "text");

    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(2); // header + "Text Labeling"
    expect(screen.getByText("Text Labeling")).toBeInTheDocument();
  });

  it("filtering by status shows only matching tasks", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    const statusSelect = screen.getByDisplayValue("All statuses");
    await user.selectOptions(statusSelect, "blocked");

    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(2); // header + "Unknown Type Task"
    expect(screen.getByText("Unknown Type Task")).toBeInTheDocument();
  });

  it("combined search + type filter narrows results correctly", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    // Filter to "image" type first
    const typeSelect = screen.getByDisplayValue("All types");
    await user.selectOptions(typeSelect, "image");

    // Now search for "Image"
    const searchInput = screen.getByPlaceholderText("Search by task title or ID");
    await user.type(searchInput, "Image");

    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(2); // header + "Image Review"
    expect(screen.getByText("Image Review")).toBeInTheDocument();
  });

  it("shows empty state when search matches nothing", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    const searchInput = screen.getByPlaceholderText("Search by task title or ID");
    await user.type(searchInput, "nonexistent_query_xyz");

    expect(screen.getByText("No tasks found for the current filter.")).toBeInTheDocument();
  });

  it("sorting by annotationCount ascending puts lowest first", async () => {
    const user = userEvent.setup();
    renderHarness(undefined, 0);

    // Change sort to annotation count
    const sortBySelect = screen.getByDisplayValue("Updated time");
    await user.selectOptions(sortBySelect, "annotationCount");

    // Change direction to ascending
    const directionSelect = screen.getByDisplayValue("Newest first");
    await user.selectOptions(directionSelect, "asc");

    const rows = screen.getAllByRole("row");
    // First data row (index 1) should be the task with the lowest count
    const firstDataRow = rows[1];
    expect(within(firstDataRow).getByText("Unknown Type Task")).toBeInTheDocument(); // annotationCount: 1
  });

  it("pagination controls display correct total and page info", () => {
    renderHarness();
    expect(screen.getByText(/Page 1 of 1/)).toBeInTheDocument();
    expect(screen.getByText(/4 tasks total/)).toBeInTheDocument();
  });
});
