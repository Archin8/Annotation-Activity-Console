import { Task } from "@/types/task";
import { TaskRow } from "./TaskRow";

interface TaskTableProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  selectedTaskId?: string | null;
  onRowClick?: (taskId: string) => void;
}

export function TaskTable({ tasks, loading, error, selectedTaskId, onRowClick }: TaskTableProps) {
  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-white p-6 text-center text-sm text-muted shadow-sm">
        Loading tasks…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        <strong>Error loading tasks:</strong> {error}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-white p-6 text-center text-sm text-muted shadow-sm">
        No tasks found for the current filter.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-surface">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                Assignee
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted">
                Annotations
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-white">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isSelected={task.id === selectedTaskId}
                onClick={() => onRowClick?.(task.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
