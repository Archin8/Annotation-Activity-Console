import { useState, useEffect, useCallback, useRef } from "react";

export type StreamStatus = "idle" | "streaming" | "done" | "error";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";
const DEBUG = process.env.NEXT_PUBLIC_DEBUG_REALTIME === "true";

export function useTaskSummaryStream(taskId: string | null) {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  const cleanStream = useCallback(() => {
    if (eventSourceRef.current) {
      if (DEBUG) console.log(`[SSE] Closing summary stream for task`);
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  const startStream = useCallback(() => {
    if (!taskId) {
      setContent("");
      setStatus("idle");
      setError(null);
      return;
    }

    cleanStream();

    if (DEBUG) console.log(`[SSE] Starting summary stream for task ${taskId}`);
    setContent("");
    setStatus("streaming");
    setError(null);

    const url = `${API_BASE_URL}/api/tasks/${taskId}/summary`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    // Standard data message chunks
    es.onmessage = (event) => {
      try {
        const chunk = JSON.parse(event.data);
        if (typeof chunk === "string") {
          setContent((prev) => prev + chunk);
        }
      } catch (err) {
        console.error("[SSE] Failed to parse message chunk:", err);
      }
    };

    // Named completion event emitted by server: event: done
    es.addEventListener("done", () => {
      if (DEBUG) console.log(`[SSE] Summary stream complete for task ${taskId}`);
      setStatus("done");
      cleanStream();
    });

    // Error handler
    es.onerror = (event) => {
      console.error(`[SSE] Error in summary stream for task ${taskId}:`, event);
      setError("Failed to load AI summary. The server may be unreachable.");
      setStatus("error");
      cleanStream();
    };
  }, [taskId, cleanStream]);

  useEffect(() => {
    startStream();
    return () => {
      cleanStream();
    };
  }, [taskId, startStream, cleanStream]);

  const retry = useCallback(() => {
    startStream();
  }, [startStream]);

  return {
    content,
    status,
    error,
    retry,
  };
}
