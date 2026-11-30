import { describe, expect, it } from "vitest";
import { platesPerSide } from "./plates";

describe("platesPerSide", () => {
  it("loads the largest plates first", () => {
    expect(platesPerSide(142.5, 20)).toEqual({ plates: [25, 25, 10, 1.25], remainder: 0 });
  });

  it("returns no plates for the empty bar", () => {
    expect(platesPerSide(20, 20)).toEqual({ plates: [], remainder: 0 });
  });

  it("uses the given bar weight", () => {
    expect(platesPerSide(55, 15)).toEqual({ plates: [20], remainder: 0 });
  });

  it("reports weight that can't be loaded", () => {
    expect(platesPerSide(101, 20)).toEqual({ plates: [25, 15], remainder: 1 });
  });

  it("handles a target below the bar", () => {
    expect(platesPerSide(10, 20)).toEqual({ plates: [], remainder: 0 });
  });
});
