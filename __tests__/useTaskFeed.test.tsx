import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { tasksAdapter } from "@/features/tasks/tasksSlice";
import { useTaskFeed } from "@/hooks/useTaskFeed";
import { Task } from "@/types/task";
import { fetchTaskById } from "@/features/tasks/tasksThunks";

// Mock the fetchTaskById thunk
jest.mock("@/features/tasks/tasksThunks", () => {
  const original = jest.requireActual("@/features/tasks/tasksThunks");
  return {
    ...original,
    fetchTaskById: jest.fn(() => ({
      type: "tasks/fetchTaskById/pending",
    })),
  };
});

// Setup mock WebSocket class
class MockWebSocket {
  url: string;
  static instances: MockWebSocket[] = [];
  onopen: (() => void) | null = null;
  onclose: ((event: any) => void) | null = null;
  onmessage: ((event: any) => void) | null = null;
  onerror: ((error: any) => void) | null = null;
  close = jest.fn();

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
    // Simulate successful open in the next event loop tick
    setTimeout(() => {
      if (this.onopen) this.onopen();
    }, 0);
  }
}

// Global backup
const originalWebSocket = global.WebSocket;

function createTestStore(tasks: Task[]) {
  const preloadedState = tasksAdapter.getInitialState({
    status: "succeeded" as const,
    error: null,
    pagination: { page: 1, pageSize: 20, total: tasks.length },
    lastUpdatedAt: Date.now(),
    isStale: false,
    wsStatus: "closed" as const,
  });

  const state = tasksAdapter.setAll(preloadedState, tasks);

  return configureStore({
    reducer: { tasks: tasksReducer },
    preloadedState: { tasks: state },
  });
}

function TestComponent() {
  useTaskFeed();
  return <div data-testid="test-feed">Active</div>;
}

const mockTask: Task = {
  id: "t1",
  title: "Task 1",
  type: "image",
  status: "todo",
  assignee: null,
  annotationCount: 1,
  updatedAt: 1719600000000,
  meta: {},
};

describe("useTaskFeed Hook", () => {
  beforeAll(() => {
    global.WebSocket = MockWebSocket as any;
  });

  afterAll(() => {
    global.WebSocket = originalWebSocket;
  });

  beforeEach(() => {
    MockWebSocket.instances = [];
    jest.clearAllMocks();
  });

  it("establishes connection and updates status in Redux store", async () => {
    const store = createTestStore([mockTask]);

    render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    // Initial connection state is "connecting"
    expect(store.getState().tasks.wsStatus).toBe("connecting");

    // Wait for the mock onopen to trigger in the microtask queue
    await new Promise((resolve) => setTimeout(resolve, 10));

    // After connect succeeds, it should be "open"
    expect(store.getState().tasks.wsStatus).toBe("open");
  });

  it("handles incoming task.updated message for existing task", async () => {
    const store = createTestStore([mockTask]);

    render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    await new Promise((resolve) => setTimeout(resolve, 10));

    const socket = MockWebSocket.instances[0];
    expect(socket).toBeDefined();

    // Send a message
    const messageEvent = {
      data: JSON.stringify({
        kind: "task.updated",
        payload: {
          id: "t1",
          status: "in_progress",
          updatedAt: 1719700000000,
        },
      }),
    };

    socket.onmessage?.(messageEvent);

    const task = store.getState().tasks.entities["t1"];
    expect(task?.status).toBe("in_progress");
    expect(task?.updatedAt).toBe(1719700000000);
  });

  it("handles incoming task.assigned message for existing task", async () => {
    const store = createTestStore([mockTask]);

    render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    await new Promise((resolve) => setTimeout(resolve, 10));

    const socket = MockWebSocket.instances[0];

    // Send a message
    const messageEvent = {
      data: JSON.stringify({
        kind: "task.assigned",
        payload: {
          id: "t1",
          assignee: { id: "u2", name: "Ben" },
        },
      }),
    };

    socket.onmessage?.(messageEvent);

    const task = store.getState().tasks.entities["t1"];
    expect(task?.assignee).toEqual({ id: "u2", name: "Ben" });
  });

  it("handles incoming annotation.created message for existing task", async () => {
    const store = createTestStore([mockTask]);

    render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    await new Promise((resolve) => setTimeout(resolve, 10));

    const socket = MockWebSocket.instances[0];

    // Send a message
    const messageEvent = {
      data: JSON.stringify({
        kind: "annotation.created",
        payload: {
          taskId: "t1",
          by: "u1",
          at: 1719800000000,
        },
      }),
    };

    socket.onmessage?.(messageEvent);

    const task = store.getState().tasks.entities["t1"];
    expect(task?.annotationCount).toBe(2);
    expect(task?.updatedAt).toBe(1719800000000);
  });

  it("dispatches fetchTaskById when event references not-yet-loaded task", async () => {
    const store = createTestStore([mockTask]);

    render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    await new Promise((resolve) => setTimeout(resolve, 10));

    const socket = MockWebSocket.instances[0];

    // Send a message referencing a non-existent task ID 't99'
    const messageEvent = {
      data: JSON.stringify({
        kind: "task.updated",
        payload: {
          id: "t99",
          status: "done",
          updatedAt: 1719700000000,
        },
      }),
    };

    socket.onmessage?.(messageEvent);

    // Verify fetchTaskById was called with 't99'
    expect(fetchTaskById).toHaveBeenCalledWith("t99");
  });

  it("closes socket and dispatches closed state on unmount", async () => {
    const store = createTestStore([mockTask]);

    const { unmount } = render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    await new Promise((resolve) => setTimeout(resolve, 10));
    const socket = MockWebSocket.instances[0];

    unmount();

    expect(socket.close).toHaveBeenCalled();
    expect(store.getState().tasks.wsStatus).toBe("closed");
  });
});
