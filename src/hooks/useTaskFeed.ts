import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTaskEntities } from "@/features/tasks/tasksSelectors";
import {
  taskPatched,
  annotationRecorded,
  setWsStatus,
} from "@/features/tasks/tasksSlice";
import { fetchTaskById } from "@/features/tasks/tasksThunks";
import { WsEventSchema } from "@/lib/ws/socketEvents";
import { normalizeStatus } from "@/lib/utils/status";
import { normalizeTimestamp } from "@/lib/utils/time";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000/ws";
const DEBUG = process.env.NEXT_PUBLIC_DEBUG_REALTIME === "true";

export function useTaskFeed() {
  const dispatch = useAppDispatch();
  const taskEntities = useAppSelector(selectTaskEntities);
  
  // Use a ref to access the latest task entities without triggering effect re-runs
  const taskEntitiesRef = useRef(taskEntities);
  useEffect(() => {
    taskEntitiesRef.current = taskEntities;
  }, [taskEntities]);

  // Keep track of connection attempts and backoff delay
  const reconnectDelayRef = useRef(1000);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const isUnmountedRef = useRef(false);

  useEffect(() => {
    isUnmountedRef.current = false;

    function connect() {
      if (isUnmountedRef.current) return;

      if (DEBUG) console.log(`[WS] Connecting to ${WS_URL}...`);
      dispatch(setWsStatus("connecting"));

      const ws = new WebSocket(WS_URL);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isUnmountedRef.current) {
          ws.close();
          return;
        }
        if (DEBUG) console.log("[WS] Connection established.");
        dispatch(setWsStatus("open"));
        reconnectDelayRef.current = 1000; // Reset backoff on success
      };

      ws.onmessage = (event) => {
        if (isUnmountedRef.current) return;

        try {
          const rawData = JSON.parse(event.data);
          const result = WsEventSchema.safeParse(rawData);

          if (!result.success) {
            console.warn("[WS] Received malformed or unrecognized event:", rawData, result.error);
            return;
          }

          const parsedEvent = result.data;
          if (DEBUG) console.log("[WS] Event received:", parsedEvent);

          switch (parsedEvent.kind) {
            case "task.updated": {
              const { id, status, updatedAt } = parsedEvent.payload;
              const exists = !!taskEntitiesRef.current[id];

              if (exists) {
                dispatch(
                  taskPatched({
                    id,
                    changes: {
                      status: normalizeStatus(status),
                      updatedAt: normalizeTimestamp(updatedAt),
                    },
                  })
                );
              } else {
                if (DEBUG) {
                  console.log(
                    `[WS] Task ${id} updated but not in store. Fetching task for backfill...`
                  );
                }
                dispatch(fetchTaskById(id));
              }
              break;
            }

            case "task.assigned": {
              const { id, assignee } = parsedEvent.payload;
              const exists = !!taskEntitiesRef.current[id];

              if (exists) {
                dispatch(
                  taskPatched({
                    id,
                    changes: {
                      assignee,
                    },
                  })
                );
              } else {
                if (DEBUG) {
                  console.log(
                    `[WS] Task ${id} assigned but not in store. Fetching task for backfill...`
                  );
                }
                dispatch(fetchTaskById(id));
              }
              break;
            }

            case "annotation.created": {
              const { taskId, at } = parsedEvent.payload;
              const exists = !!taskEntitiesRef.current[taskId];

              if (exists) {
                dispatch(
                  annotationRecorded({
                    taskId,
                    by: parsedEvent.payload.by,
                    at,
                  })
                );
              } else {
                if (DEBUG) {
                  console.log(
                    `[WS] Annotation created for task ${taskId} but task not in store. Fetching task for backfill...`
                  );
                }
                dispatch(fetchTaskById(taskId));
              }
              break;
            }
          }
        } catch (err) {
          console.error("[WS] Error processing message:", err);
        }
      };

      ws.onclose = (event) => {
        if (isUnmountedRef.current) return;

        if (DEBUG) console.log(`[WS] Connection closed. Code: ${event.code}`);
        dispatch(setWsStatus("reconnecting"));
        triggerReconnect();
      };

      ws.onerror = (error) => {
        if (isUnmountedRef.current) return;
        // The browser onclose event will follow, so we just log the error here
        console.error("[WS] Socket error:", error);
      };
    }

    function triggerReconnect() {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      const delay = reconnectDelayRef.current;
      if (DEBUG) console.log(`[WS] Scheduling reconnect in ${delay}ms...`);

      reconnectTimeoutRef.current = setTimeout(() => {
        // Double delay up to a max of 10s (10000ms)
        reconnectDelayRef.current = Math.min(reconnectDelayRef.current * 2, 10000);
        connect();
      }, delay);
    }

    connect();

    return () => {
      isUnmountedRef.current = true;
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      dispatch(setWsStatus("closed"));
    };
  }, [dispatch]);
}
