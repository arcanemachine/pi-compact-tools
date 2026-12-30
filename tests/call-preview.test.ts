import type { Component } from "@earendil-works/pi-tui";
import { describe, expect, it, vi } from "vitest";

import { CallPreview } from "../src/call-preview.js";

const LINE_LIMIT = 3;

function createLines(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `line ${index + 1}`);
}

function createCall(lines: string[]) {
  return {
    render: vi.fn(() => lines),
    invalidate: vi.fn(),
  } satisfies Component;
}

function createPreview(call: Component, lineLimit = LINE_LIMIT): CallPreview {
  return new CallPreview(call, lineLimit, (count) => `${count} hidden`);
}

describe("CallPreview", () => {
  it.each([0, 1, LINE_LIMIT, LINE_LIMIT + 1])(
    "shows a call of %i lines in full",
    (count) => {
      const lines = createLines(count);
      expect(createPreview(createCall(lines)).render(80)).toEqual(lines);
    },
  );

  it.each([2, 3, 500])(
    "shows the first lines and how many are hidden when %i are over the limit",
    (hiddenLineCount) => {
      const lines = createLines(LINE_LIMIT + hiddenLineCount);
      expect(createPreview(createCall(lines)).render(80)).toEqual([
        ...lines.slice(0, LINE_LIMIT),
        `${hiddenLineCount} hidden`,
      ]);
    },
  );

  it("shows every line without a limit", () => {
    const lines = createLines(50);
    expect(createPreview(createCall(lines), Infinity).render(80)).toEqual(
      lines,
    );
  });

  it("cuts the hint to the width", () => {
    const preview = createPreview(createCall(createLines(100)));
    // "97 hidden" does not fit in 6 columns.
    const hint = preview.render(6).at(-1)!;
    expect(hint).not.toContain("hidden");
    expect(hint).toContain("97");
  });

  it("returns the same array while the call is unchanged", () => {
    const preview = createPreview(createCall(createLines(10)));
    expect(preview.render(80)).toBe(preview.render(80));
  });

  it("follows the call when its lines change", () => {
    const call = createCall(createLines(10));
    const preview = createPreview(call);
    preview.render(80);

    call.render.mockReturnValue(["changed"]);
    expect(preview.render(80)).toEqual(["changed"]);
  });

  it("cuts again when the width changes", () => {
    const preview = createPreview(createCall(createLines(100)));
    const narrowHint = preview.render(6).at(-1);
    expect(preview.render(80).at(-1)).not.toBe(narrowHint);
  });

  it("drops its lines and invalidates the call", () => {
    const call = createCall(createLines(10));
    const preview = createPreview(call);
    const before = preview.render(80);

    preview.invalidate();
    expect(call.invalidate).toHaveBeenCalledTimes(1);
    expect(preview.render(80)).not.toBe(before);
  });
});
