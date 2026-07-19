"use client";

import { Header } from "@/components/layout/Header";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskPagination } from "@/components/tasks/TaskPagination";
import { TaskSearch } from "@/components/tasks/TaskSearch";
import { TaskTable } from "@/components/tasks/TaskTable";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
    selectFilteredSortedTasks,
    selectPagedTasks,
    selectPagination,
    selectTasksError,
    selectTasksStatus,
    selectWsStatus,
    TaskListFilters,
} from "@/features/tasks/tasksSelectors";
import { fetchTasks } from "@/features/tasks/tasksThunks";
import { useTaskFeed } from "@/hooks/useTaskFeed";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const dispatch = useAppDispatch();
  const pagination = useAppSelector(selectPagination);
  const status = useAppSelector(selectTasksStatus);
  const error = useAppSelector(selectTasksError);
  const wsStatus = useAppSelector(selectWsStatus);

  // Activate WebSocket real-time subscription feed
  useTaskFeed();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<TaskListFilters["typeFilter"]>("all");
  const [statusFilter, setStatusFilter] = useState<TaskListFilters["statusFilter"]>("all");
  const [sortBy, setSortBy] = useState<TaskListFilters["sortBy"]>("updatedAt");
  const [sortDirection, setSortDirection] = useState<TaskListFilters["sortDirection"]>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearch = useDebouncedValue(searchTerm, 250);

  const filters = useMemo(
    () => ({
      typeFilter,
      statusFilter,
      searchTerm: debouncedSearch,
      sortBy,
      sortDirection,
    }),
    [typeFilter, statusFilter, debouncedSearch, sortBy, sortDirection]
  );

  const pageSize = pagination.pageSize;

  const totalFilteredTasks = useAppSelector((state) =>
    selectFilteredSortedTasks(state, filters).length
  );

  const tasks = useAppSelector((state) =>
    selectPagedTasks(state, filters, currentPage, pageSize)
  );

  useEffect(() => {
    dispatch(fetchTasks({ page: 1, pageSize }))
      .unwrap()
      .catch((err) => {
        console.error("Fetch tasks thunk failed:", err);
      });
  }, [dispatch, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, pageSize]);

  const loading = status === "loading" || status === "idle";

  const wsStatusSlot = useMemo(() => {
    switch (wsStatus) {
      case "open":
        return (
          <div className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 shadow-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
            </span>
            <span>Live Feed</span>
          </div>
        );
      case "connecting":
      case "reconnecting":
        return (
          <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 shadow-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
            </span>
            <span>{wsStatus === "connecting" ? "Connecting..." : "Reconnecting..."}</span>
          </div>
        );
      case "closed":
      default:
        return (
          <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-600 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
            <span>Disconnected</span>
          </div>
        );
    }
  }, [wsStatus]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header wsStatusSlot={wsStatusSlot} />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-secondary">Tasks</h2>
                  <p className="text-sm text-muted">
                    Browse and monitor annotation tasks in the live console.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-2 text-sm text-secondary">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Live tasks
                </div>
              </div>

              <div className="grid gap-4 py-4 lg:grid-cols-2">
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
              </div>

              <TaskTable
                tasks={tasks}
                loading={loading}
                error={error}
                selectedTaskId={selectedTaskId}
                onRowClick={(taskId) =>
                  setSelectedTaskId((prev) => (prev === taskId ? null : taskId))
                }
              />

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-muted">
                <span>
                  Showing {tasks.length} of {totalFilteredTasks} matching tasks
                </span>
                <TaskPagination
                  currentPage={currentPage}
                  pageSize={pageSize}
                  totalItems={totalFilteredTasks}
                  onPageChange={setCurrentPage}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            {selectedTaskId ? (
              <TaskDetailPanel
                taskId={selectedTaskId}
                onClose={() => setSelectedTaskId(null)}
              />
            ) : (
              <div className="sticky top-24 rounded-lg border border-border bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-secondary">Task Details</h2>
                <p className="text-sm text-muted">
                  Select a task from the table to view details and summary here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
