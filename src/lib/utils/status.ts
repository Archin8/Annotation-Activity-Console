import { TaskStatus } from "@/types/task";

const STATUS_MAP: Record<string, TaskStatus> = {
  todo: "todo",
  inprogress: "in_progress",
  in_progress: "in_progress",
  "in progress": "in_progress",
  "in-progress": "in_progress",
  qa: "qa",
  blocked: "blocked",
  done: "done",
};

export function normalizeStatus(statusRaw: unknown): TaskStatus {
  if (typeof statusRaw !== "string") {
    return "unknown";
  }

  const cleaned = statusRaw.trim().toLowerCase();
  return STATUS_MAP[cleaned] || "unknown";
}
