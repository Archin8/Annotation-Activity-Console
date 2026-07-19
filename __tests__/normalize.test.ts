import { normalizeTask } from "../src/lib/normalize";

describe("normalizeTask", () => {
  it("should normalize a valid task with standard fields", () => {
    const raw = {
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "in_progress",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 5,
      updatedAt: 1719600000000,
      meta: { priority: "high" },
    };

    const normalized = normalizeTask(raw);

    expect(normalized).toEqual({
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "in_progress",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 5,
      updatedAt: 1719600000000,
      meta: { priority: "high" },
    });
  });

  it("should handle mixed-case and spelling variants of status", () => {
    const cases = [
      { raw: "InProgress", expected: "in_progress" },
      { raw: "in_progress", expected: "in_progress" },
      { raw: "in progress", expected: "in_progress" },
      { raw: "QA", expected: "qa" },
      { raw: "BLOCKED", expected: "blocked" },
      { raw: "todo", expected: "todo" },
      { raw: "done", expected: "done" },
      { raw: "INVALID_STATUS", expected: "unknown" },
    ];

    cases.forEach(({ raw, expected }) => {
      const normalized = normalizeTask({ id: "1", status: raw });
      expect(normalized.status).toBe(expected);
    });
  });

  it("should map unrecognized type values to unknown type", () => {
    const normalized = normalizeTask({ id: "1", type: "video" });
    expect(normalized.type).toBe("unknown");
  });

  it("should handle both epoch-ms numbers and ISO date strings for updatedAt", () => {
    const epochInput = normalizeTask({ id: "1", updatedAt: 1719600000000 });
    expect(epochInput.updatedAt).toBe(1719600000000);

    const isoInput = normalizeTask({ id: "1", updatedAt: "2024-06-28T18:40:00.000Z" });
    expect(isoInput.updatedAt).toBe(1719600000000);
  });

  it("should handle invalid/unparseable timestamps by returning null", () => {
    const invalidInput = normalizeTask({ id: "1", updatedAt: "not-a-date" });
    expect(invalidInput.updatedAt).toBeNull();
  });

  it("should handle string and number representation of annotationCount", () => {
    const numberInput = normalizeTask({ id: "1", annotationCount: 15 });
    expect(numberInput.annotationCount).toBe(15);

    const stringInput = normalizeTask({ id: "1", annotationCount: "42" });
    expect(stringInput.annotationCount).toBe(42);

    const invalidInput = normalizeTask({ id: "1", annotationCount: "invalid" });
    expect(invalidInput.annotationCount).toBe(0);
  });

  it("should handle null or invalid assignee correctly", () => {
    const nullAssignee = normalizeTask({ id: "1", assignee: null });
    expect(nullAssignee.assignee).toBeNull();

    const invalidAssignee = normalizeTask({ id: "1", assignee: "Asha" });
    expect(invalidAssignee.assignee).toBeNull();
  });

  it("should not crash on garbage inputs or missing fields", () => {
    const emptyObj = normalizeTask({});
    expect(emptyObj.id).toBe("unknown-id");
    expect(emptyObj.status).toBe("unknown");
    expect(emptyObj.type).toBe("unknown");
    expect(emptyObj.annotationCount).toBe(0);
    expect(emptyObj.updatedAt).toBeNull();

    const nullInput = normalizeTask(null);
    expect(nullInput.id).toBe("unknown-id");

    const stringInput = normalizeTask("not-an-object");
    expect(stringInput.id).toBe("unknown-id");
  });
});
