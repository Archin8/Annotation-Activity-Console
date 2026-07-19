import React from "react";
import { render, screen, act } from "@testing-library/react";
import { useTaskSummaryStream } from "@/hooks/useTaskSummaryStream";
import userEvent from "@testing-library/user-event";

// Mock EventSource globally
class MockEventSource {
  url: string;
  static instances: MockEventSource[] = [];
  onmessage: ((event: any) => void) | null = null;
  onerror: ((error: any) => void) | null = null;
  listeners: Record<string, Function[]> = {};
  close = jest.fn();

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  addEventListener(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  removeEventListener(event: string, callback: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
    }
  }

  emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach((cb) => cb(data));
    }
  }
}

// Global backup
const originalEventSource = global.EventSource;

function TestComponent({ taskId }: { taskId: string | null }) {
  const { content, status, error, retry } = useTaskSummaryStream(taskId);
  return (
    <div>
      <div data-testid="status">{status}</div>
      <div data-testid="content">{content}</div>
      {error && <div data-testid="error">{error}</div>}
      <button onClick={retry} data-testid="retry-btn">
        Retry
      </button>
    </div>
  );
}

describe("useTaskSummaryStream Hook", () => {
  beforeAll(() => {
    global.EventSource = MockEventSource as any;
  });

  afterAll(() => {
    global.EventSource = originalEventSource;
  });

  beforeEach(() => {
    MockEventSource.instances = [];
    jest.clearAllMocks();
  });

  it("should be idle when taskId is null", () => {
    render(<TestComponent taskId={null} />);
    expect(screen.getByTestId("status").textContent).toBe("idle");
    expect(screen.getByTestId("content").textContent).toBe("");
    expect(screen.queryByTestId("error")).toBeNull();
  });

  it("should connect and enter streaming state when taskId is provided", () => {
    render(<TestComponent taskId="t1" />);
    expect(screen.getByTestId("status").textContent).toBe("streaming");
    expect(MockEventSource.instances.length).toBe(1);
    expect(MockEventSource.instances[0].url).toContain("/api/tasks/t1/summary");
  });

  it("should accumulate streaming content chunks", () => {
    render(<TestComponent taskId="t1" />);
    const es = MockEventSource.instances[0];

    act(() => {
      es.onmessage?.({ data: JSON.stringify("Hello ") });
    });
    expect(screen.getByTestId("content").textContent).toBe("Hello ");

    act(() => {
      es.onmessage?.({ data: JSON.stringify("world!") });
    });
    expect(screen.getByTestId("content").textContent).toBe("Hello world!");
  });

  it("should transition to done and close stream upon complete", () => {
    render(<TestComponent taskId="t1" />);
    const es = MockEventSource.instances[0];

    act(() => {
      es.onmessage?.({ data: JSON.stringify("Final content") });
      es.emit("done");
    });

    expect(screen.getByTestId("status").textContent).toBe("done");
    expect(es.close).toHaveBeenCalledTimes(1);
  });

  it("should transition to error state and close stream on EventSource error", () => {
    render(<TestComponent taskId="t1" />);
    const es = MockEventSource.instances[0];

    act(() => {
      es.onerror?.(new Event("error"));
    });

    expect(screen.getByTestId("status").textContent).toBe("error");
    expect(screen.getByTestId("error").textContent).toContain("Failed to load AI summary");
    expect(es.close).toHaveBeenCalledTimes(1);
  });

  it("should trigger reconnection/stream retry on retry button click", async () => {
    const user = userEvent.setup();
    render(<TestComponent taskId="t1" />);
    
    // First connection
    const es1 = MockEventSource.instances[0];
    act(() => {
      es1.onerror?.(new Event("error"));
    });
    expect(screen.getByTestId("status").textContent).toBe("error");

    // Click retry
    const retryBtn = screen.getByTestId("retry-btn");
    await user.click(retryBtn);

    // Second connection started
    expect(MockEventSource.instances.length).toBe(2);
    expect(screen.getByTestId("status").textContent).toBe("streaming");
  });

  it("should close old stream and reset content when taskId changes", () => {
    const { rerender } = render(<TestComponent taskId="t1" />);
    const es1 = MockEventSource.instances[0];

    act(() => {
      es1.onmessage?.({ data: JSON.stringify("Chunk 1") });
    });
    expect(screen.getByTestId("content").textContent).toBe("Chunk 1");

    // Change taskId
    rerender(<TestComponent taskId="t2" />);

    expect(es1.close).toHaveBeenCalled();
    expect(screen.getByTestId("content").textContent).toBe("");
    expect(screen.getByTestId("status").textContent).toBe("streaming");
    expect(MockEventSource.instances.length).toBe(2);
    expect(MockEventSource.instances[1].url).toContain("/api/tasks/t2/summary");
  });
});
