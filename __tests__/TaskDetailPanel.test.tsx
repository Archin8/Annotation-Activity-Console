import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, { tasksAdapter } from "@/features/tasks/tasksSlice";
import { Task } from "@/types/task";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";

const mockTask: Task = {
  id: "t1",
  title: "Mock Task 1",
  type: "image",
  status: "in_progress",
  assignee: { id: "u1", name: "Asha" },
  annotationCount: 5,
  updatedAt: 1719600000000,
  meta: {},
};

function createTestStore(task: Task | null) {
  const preloadedState = tasksAdapter.getInitialState({
    status: "succeeded" as const,
    error: null,
    pagination: { page: 1, pageSize: 20, total: task ? 1 : 0 },
    lastUpdatedAt: Date.now(),
    isStale: false,
    wsStatus: "closed" as const,
  });

  const state = task ? tasksAdapter.setAll(preloadedState, [task]) : preloadedState;

  return configureStore({
    reducer: { tasks: tasksReducer },
    preloadedState: { tasks: state },
  });
}

describe("TaskDetailPanel", () => {
  it("renders task details correctly when task is found", () => {
    const store = createTestStore(mockTask);
    const handleClose = jest.fn();

    render(
      <Provider store={store}>
        <TaskDetailPanel taskId="t1" onClose={handleClose} />
      </Provider>
    );

    expect(screen.getByText("Mock Task 1")).toBeInTheDocument();
    expect(screen.getByText("t1")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Image")).toBeInTheDocument();
    expect(screen.getByText("Asha")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("AI Summary")).toBeInTheDocument();
  });

  it("calls onClose when the close button is clicked", async () => {
    const user = userEvent.setup();
    const store = createTestStore(mockTask);
    const handleClose = jest.fn();

    render(
      <Provider store={store}>
        <TaskDetailPanel taskId="t1" onClose={handleClose} />
      </Provider>
    );

    const closeButton = screen.getByRole("button", { name: /close detail panel/i });
    await user.click(closeButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("renders a task not found state gracefully", () => {
    const store = createTestStore(null);
    const handleClose = jest.fn();

    render(
      <Provider store={store}>
        <TaskDetailPanel taskId="t99" onClose={handleClose} />
      </Provider>
    );

    expect(screen.getByText("Task not found")).toBeInTheDocument();
    expect(screen.getByText("t99")).toBeInTheDocument();
  });
});
