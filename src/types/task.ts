export type TaskType = "image" | "audio" | "text" | "unknown";

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "qa"
  | "blocked"
  | "done"
  | "unknown";

export interface Assignee {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  assignee: Assignee | null;
  annotationCount: number;
  updatedAt: number | null; // epoch milliseconds
  meta: Record<string, unknown>;
}

export interface RawTask {
  id?: unknown;
  title?: unknown;
  type?: unknown;
  status?: unknown;
  assignee?: unknown;
  annotationCount?: unknown;
  updatedAt?: unknown;
  meta?: unknown;
}

export type WsEvent =
  | {
      kind: "task.updated";
      payload: {
        id: string;
        status: string;
        updatedAt: string | number;
      };
    }
  | {
      kind: "task.assigned";
      payload: {
        id: string;
        assignee: Assignee | null;
      };
    }
  | {
      kind: "annotation.created";
      payload: {
        taskId: string;
        by: string;
        at: number;
      };
    };
