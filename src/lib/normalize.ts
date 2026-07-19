import { Task, TaskType, Assignee } from "@/types/task";
import { normalizeStatus } from "./utils/status";
import { normalizeTimestamp } from "./utils/time";

const VALID_TYPES: Record<string, TaskType> = {
  image: "image",
  audio: "audio",
  text: "text",
};

export function normalizeTask(raw: unknown): Task {
  // If raw is not an object or is null, fallback to a shell task
  if (typeof raw !== "object" || raw === null) {
    return {
      id: "unknown-id",
      title: "Unknown Task",
      type: "unknown",
      status: "unknown",
      assignee: null,
      annotationCount: 0,
      updatedAt: null,
      meta: {},
    };
  }

  // Cast raw to Record<string, unknown> for safe key access
  const record = raw as Record<string, unknown>;

  // Normalize id: coerce to string, fallback if missing
  let id = "unknown-id";
  if (record.id !== undefined && record.id !== null) {
    id = String(record.id);
  }

  // Normalize title: coerce to string, fallback if missing
  let title = `Task ${id}`;
  if (record.title !== undefined && record.title !== null) {
    title = String(record.title);
  }

  // Normalize type
  let type: TaskType = "unknown";
  if (typeof record.type === "string") {
    const typeLower = record.type.trim().toLowerCase();
    type = VALID_TYPES[typeLower] || "unknown";
  }

  // Normalize status
  const status = normalizeStatus(record.status);

  // Normalize assignee
  let assignee: Assignee | null = null;
  if (record.assignee && typeof record.assignee === "object") {
    const assRecord = record.assignee as Record<string, unknown>;
    if (typeof assRecord.id === "string" && typeof assRecord.name === "string") {
      assignee = {
        id: assRecord.id,
        name: assRecord.name,
      };
    }
  }

  // Normalize annotationCount: string/number coercion, fallback to 0
  let annotationCount = 0;
  if (typeof record.annotationCount === "number") {
    if (!Number.isNaN(record.annotationCount) && Number.isFinite(record.annotationCount)) {
      annotationCount = Math.floor(record.annotationCount);
    }
  } else if (typeof record.annotationCount === "string") {
    const parsed = parseInt(record.annotationCount, 10);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      annotationCount = parsed;
    } else {
      console.warn(`[Normalization Warning] annotationCount for task ${id} is unparseable string: "${record.annotationCount}". Falling back to 0.`);
    }
  } else if (record.annotationCount !== undefined && record.annotationCount !== null) {
    console.warn(`[Normalization Warning] annotationCount for task ${id} is of unexpected type: ${typeof record.annotationCount}. Falling back to 0.`);
  }

  // Normalize updatedAt
  const updatedAt = normalizeTimestamp(record.updatedAt);

  // Normalize meta
  let meta: Record<string, unknown> = {};
  if (record.meta && typeof record.meta === "object") {
    meta = { ...(record.meta as Record<string, unknown>) };
  }

  return {
    id,
    title,
    type,
    status,
    assignee,
    annotationCount,
    updatedAt,
    meta,
  };
}
