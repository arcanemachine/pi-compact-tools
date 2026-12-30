import { describe, expect, it } from "vitest";

import { readLineLimit } from "../src/settings.js";

const defaultLineLimit = readLineLimit({}).lineLimit;

describe("readLineLimit", () => {
  it.each([{}, { "pi-compact-tools": {} }])(
    "returns the default without a warning when nothing is set",
    (settings) => {
      expect(readLineLimit(settings)).toEqual({ lineLimit: 3 });
    },
  );

  it.each([1, 2, 20])("returns a valid setting", (lines) => {
    // Sanity check: the default would not pass for the setting.
    expect(lines).not.toBe(defaultLineLimit);
    expect(readLineLimit({ "pi-compact-tools": { lines } })).toEqual({
      lineLimit: lines,
    });
  });

  it.each([0, -1, 1.5, "5", null, NaN])(
    "warns and returns the default for the invalid value %s",
    (lines) => {
      const setting = readLineLimit({ "pi-compact-tools": { lines } });
      expect(setting.lineLimit).toBe(defaultLineLimit);
      expect(setting.warning).toContain("pi-compact-tools.lines");
    },
  );

  it.each([null, 5, "5", [5]])(
    "warns and returns the default when the namespace is %s",
    (namespace) => {
      const setting = readLineLimit({ "pi-compact-tools": namespace });
      expect(setting.lineLimit).toBe(defaultLineLimit);
      expect(setting.warning).toContain("must be an object");
    },
  );
});
