import React from "react";
import { Task } from "@/types/task";
import { StatusBadge } from "./StatusBadge";
import { formatDistanceToNow, format } from "date-fns";

interface TaskRowProps {
  task: Task;
  isSelected: boolean;
  onClick: () => void;
}

export const TaskRow = React.memo(function TaskRow({
  task,
  isSelected,
  onClick,
}: TaskRowProps) {
  // Format the updated time
  let formattedTime = "Unknown time";
  let absoluteTime = "";
  if (task.updatedAt) {
    try {
      formattedTime = formatDistanceToNow(new Date(task.updatedAt), {
        addSuffix: true,
      });
      absoluteTime = format(new Date(task.updatedAt), "PPP p");
    } catch (e) {
      console.error(`Error formatting date for task ${task.id}:`, e);
    }
  }

  // Format type nicely
  const formattedType =
    task.type === "unknown"
      ? "Unknown"
      : task.type.charAt(0).toUpperCase() + task.type.slice(1);

  return (
    <tr
      onClick={onClick}
      className={`group cursor-pointer border-b border-border transition-colors hover:bg-surface/60 ${
        isSelected ? "bg-red-50/40 hover:bg-red-50/50" : ""
      }`}
    >
      {/* Title & ID */}
      <td className="px-6 py-4">
        <div className="flex flex-col">
          <span className="font-semibold text-secondary group-hover:text-primary transition-colors">
            {task.title}
          </span>
          <span className="text-xs text-muted font-mono">{task.id}</span>
        </div>
      </td>

      {/* Task Type */}
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
            task.type === "unknown"
              ? "bg-gray-100 text-gray-700 ring-gray-600/10"
              : "bg-surface text-secondary ring-border"
          }`}
        >
          {formattedType}
        </span>
      </td>

      {/* Status Badge */}
      <td className="px-6 py-4">
        <StatusBadge status={task.status} />
      </td>

      {/* Assignee */}
      <td className="px-6 py-4 text-sm text-secondary">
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
      </td>

      {/* Annotation Count */}
      <td className="px-6 py-4 text-sm text-secondary font-semibold text-right sm:text-left">
        {task.annotationCount}
      </td>

      {/* Updated time */}
      <td className="px-6 py-4 text-sm text-muted">
        <span title={absoluteTime}>{formattedTime}</span>
      </td>
    </tr>
  );
});
