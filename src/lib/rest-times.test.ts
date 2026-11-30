import { describe, expect, it } from "vitest";
import { formatClock, formatRest } from "./rest-times";

describe("formatClock", () => {
  it("pads seconds", () => {
    expect(formatClock(65)).toBe("1:05");
    expect(formatClock(0)).toBe("0:00");
  });

  it("keeps counting minutes past an hour", () => {
    expect(formatClock(3725)).toBe("62:05");
  });
});

describe("formatRest", () => {
  it("shows Off for no rest", () => {
    expect(formatRest(0)).toBe("Off");
  });

  it("formats a rest time", () => {
    expect(formatRest(180)).toBe("3:00");
  });
});
