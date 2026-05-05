import { formatDuration, durationMinutes } from "./duration";

describe("formatDuration", () => {
  it("formats minutes only", () => {
    expect(formatDuration(45 * 60_000)).toBe("45m");
  });
  it("formats whole hours", () => {
    expect(formatDuration(120 * 60_000)).toBe("2h");
  });
  it("formats hours+minutes", () => {
    expect(formatDuration(135 * 60_000)).toBe("2h15m");
  });
});

describe("durationMinutes", () => {
  it("returns 0 when no end", () => {
    expect(durationMinutes("2025-01-01T00:00:00Z")).toBe(0);
  });
});
