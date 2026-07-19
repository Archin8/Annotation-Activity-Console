import { TaskStatus, TaskType } from "@/types/task";

interface TaskFiltersProps {
  typeFilter: TaskType | "all";
  statusFilter: TaskStatus | "all";
  sortBy: "updatedAt" | "annotationCount";
  sortDirection: "asc" | "desc";
  onTypeChange: (value: TaskType | "all") => void;
  onStatusChange: (value: TaskStatus | "all") => void;
  onSortByChange: (value: "updatedAt" | "annotationCount") => void;
  onSortDirectionChange: (value: "asc" | "desc") => void;
}

const typeOptions: Array<{ value: TaskType | "all"; label: string }> = [
  { value: "all", label: "All types" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "text", label: "Text" },
  { value: "unknown", label: "Unknown" },
];

const statusOptions: Array<{ value: TaskStatus | "all"; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "qa", label: "QA Pending" },
  { value: "blocked", label: "Blocked" },
  { value: "done", label: "Completed" },
  { value: "unknown", label: "Unknown" },
];

export function TaskFilters({
  typeFilter,
  statusFilter,
  sortBy,
  sortDirection,
  onTypeChange,
  onStatusChange,
  onSortByChange,
  onSortDirectionChange,
}: TaskFiltersProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="space-y-2 text-sm text-secondary">
        <span className="font-semibold">Type</span>
        <select
          value={typeFilter}
          onChange={(event) => onTypeChange(event.target.value as TaskType | "all")}
          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-secondary shadow-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20"
        >
          {typeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2 text-sm text-secondary">
        <span className="font-semibold">Status</span>
        <select
          value={statusFilter}
          onChange={(event) => onStatusChange(event.target.value as TaskStatus | "all")}
          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-secondary shadow-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2 text-sm text-secondary">
        <span className="font-semibold">Sort by</span>
        <select
          value={sortBy}
          onChange={(event) => onSortByChange(event.target.value as "updatedAt" | "annotationCount")}
          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-secondary shadow-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20"
        >
          <option value="updatedAt">Updated time</option>
          <option value="annotationCount">Annotation count</option>
        </select>
      </label>

      <label className="space-y-2 text-sm text-secondary">
        <span className="font-semibold">Direction</span>
        <select
          value={sortDirection}
          onChange={(event) => onSortDirectionChange(event.target.value as "asc" | "desc")}
          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-secondary shadow-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500/20"
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </label>
    </div>
  );
}
