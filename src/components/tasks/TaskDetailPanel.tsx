import React from "react";
import { useAppSelector } from "@/store/hooks";
import { selectTaskById } from "@/features/tasks/tasksSelectors";
import { StatusBadge } from "./StatusBadge";
import { formatDistanceToNow, format } from "date-fns";
import { useTaskSummaryStream } from "@/hooks/useTaskSummaryStream";
import { TaskSummaryMarkdown } from "./TaskSummaryMarkdown";

interface TaskDetailPanelProps {
  taskId: string;
  onClose: () => void;
}

export function TaskDetailPanel({ taskId, onClose }: TaskDetailPanelProps) {
  const task = useAppSelector((state) => selectTaskById(state, taskId));
  const { content, status, error, retry } = useTaskSummaryStream(task ? taskId : null);

  if (!task) {
    return (
      <div className="sticky top-24 rounded-lg border border-border bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-secondary">Task Details</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted transition hover:bg-surface hover:text-secondary"
            aria-label="Close detail panel"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          <p className="font-medium">Task not found</p>
          <p className="mt-1 text-amber-600">
            Task <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">{taskId}</code> could not be found. It may have been removed or is not yet loaded.
          </p>
        </div>
      </div>
    );
  }

  // Format times
  let relativeTime = "Unknown";
  let absoluteTime = "";
  if (task.updatedAt) {
    try {
      relativeTime = formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true });
      absoluteTime = format(new Date(task.updatedAt), "PPP 'at' p");
    } catch {
      // Keep defaults
    }
  }

  const formattedType =
    task.type === "unknown"
      ? "Unknown"
      : task.type.charAt(0).toUpperCase() + task.type.slice(1);

  return (
    <div className="sticky top-24 rounded-lg border border-border bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2 className="text-lg font-bold text-secondary">Task Details</h2>
        <button
          onClick={onClose}
          className="rounded-md p-1.5 text-muted transition hover:bg-surface hover:text-secondary"
          aria-label="Close detail panel"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Task info */}
      <div className="space-y-5 px-6 py-5">
        {/* Title + ID */}
        <div>
          <h3 className="text-base font-bold text-secondary">{task.title}</h3>
          <p className="mt-0.5 font-mono text-xs text-muted">{task.id}</p>
        </div>

        {/* Status + Type row */}
        <div className="flex items-center gap-3">
          <StatusBadge status={task.status} />
          <span
            className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
              task.type === "unknown"
                ? "bg-gray-100 text-gray-700 ring-gray-600/10"
                : "bg-surface text-secondary ring-border"
            }`}
          >
            {formattedType}
          </span>
        </div>

        {/* Detail fields */}
        <dl className="divide-y divide-border text-sm">
          {/* Assignee */}
          <div className="flex items-center justify-between py-3">
            <dt className="font-medium text-muted">Assignee</dt>
            <dd className="text-secondary">
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-primary">
                    {task.assignee.name.charAt(0)}
                  </span>
                  <span>{task.assignee.name}</span>
                </div>
              ) : (
                <span className="italic text-muted font-light">Unassigned</span>
              )}
            </dd>
          </div>

          {/* Annotation Count */}
          <div className="flex items-center justify-between py-3">
            <dt className="font-medium text-muted">Annotations</dt>
            <dd className="font-semibold text-secondary">{task.annotationCount}</dd>
          </div>

          {/* Updated time */}
          <div className="flex items-center justify-between py-3">
            <dt className="font-medium text-muted">Last Updated</dt>
            <dd className="text-right text-secondary">
              <span className="block">{relativeTime}</span>
              {absoluteTime && (
                <span className="block text-xs text-muted">{absoluteTime}</span>
              )}
            </dd>
          </div>
        </dl>

        {/* AI Summary section */}
        <div className="rounded-lg border border-border bg-surface/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">AI Summary</span>
            {status === "streaming" && (
              <span className="flex items-center gap-1.5 text-[10px] font-semibold text-primary">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                <span>Generating...</span>
              </span>
            )}
            {status === "done" && (
              <span className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-bold text-green-700 ring-1 ring-inset ring-green-600/10">
                Ready
              </span>
            )}
          </div>

          {status === "idle" && (
            <p className="text-sm text-muted italic">No summary available.</p>
          )}

          {(status === "streaming" || status === "done" || (status === "error" && content)) && (
            <TaskSummaryMarkdown content={content} />
          )}

          {status === "error" && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Stream Error</span>
              </div>
              <p>{error}</p>
              <button
                onClick={retry}
                className="inline-flex items-center justify-center rounded border border-red-300 bg-white px-2 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50"
              >
                Retry Stream
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
