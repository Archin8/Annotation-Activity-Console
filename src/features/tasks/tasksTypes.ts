import { Task } from "@/types/task";
import { EntityState } from "@reduxjs/toolkit";

export type SliceStatus = "idle" | "loading" | "succeeded" | "failed";
export type WsConnectionStatus = "connecting" | "open" | "reconnecting" | "closed";

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface TasksSliceState extends EntityState<Task, string> {
  status: SliceStatus;
  error: string | null;
  pagination: PaginationState;
  lastUpdatedAt: number | null;
  isStale: boolean;
  wsStatus: WsConnectionStatus;
}
