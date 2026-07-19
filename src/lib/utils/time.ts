export function normalizeTimestamp(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  // If it's already a number
  if (typeof value === "number") {
    if (Number.isNaN(value) || !Number.isFinite(value)) {
      return null;
    }
    return value;
  }

  // If it's a string
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      return null;
    }

    // Try parsing as a number (epoch milliseconds)
    const num = Number(trimmed);
    if (!Number.isNaN(num) && Number.isFinite(num)) {
      return num;
    }

    // Try parsing as a date string (ISO or other valid format)
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      return parsedDate;
    }
  }

  // If it's a Date object
  if (value instanceof Date) {
    const time = value.getTime();
    if (!Number.isNaN(time)) {
      return time;
    }
  }

  return null;
}
