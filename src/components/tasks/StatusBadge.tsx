import React from "react";
import { TaskStatus } from "@/types/task";
import clsx from "clsx";

interface StatusBadgeProps {
  status: TaskStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const labelMap: Record<TaskStatus, string> = {
    todo: "To Do",
    in_progress: "In Progress",
    qa: "QA Pending",
    blocked: "Blocked",
    done: "Completed",
    unknown: "Unknown Status",
  };

  const badgeClass = clsx(
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
    {
      "bg-gray-50 text-gray-600 ring-gray-500/10": status === "todo",
      "bg-blue-50 text-blue-700 ring-blue-700/10": status === "in_progress",
      "bg-amber-50 text-amber-800 ring-amber-600/20": status === "qa",
      "bg-red-50 text-red-700 ring-red-600/10": status === "blocked",
      "bg-green-50 text-green-700 ring-green-600/20": status === "done",
      "bg-purple-50 text-purple-700 ring-purple-700/10": status === "unknown",
    }
  );

  const dotClass = clsx("h-1.5 w-1.5 rounded-full", {
    "bg-gray-400": status === "todo",
    "bg-blue-500": status === "in_progress",
    "bg-amber-500": status === "qa",
    "bg-red-500": status === "blocked",
    "bg-green-500": status === "done",
    "bg-purple-400": status === "unknown",
  });

  return (
    <span className={badgeClass}>
      <span className={dotClass} />
      {labelMap[status]}
    </span>
  );
}
