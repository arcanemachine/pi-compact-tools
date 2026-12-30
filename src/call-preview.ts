import { truncateToWidth, type Component } from "@earendil-works/pi-tui";

/** Draws a tool call, cut to its first lines when it has more than the limit. */
export class CallPreview implements Component {
  private cached?: {
    width: number;
    callLines: readonly string[];
    lines: readonly string[];
  };

  constructor(
    readonly call: Component,
    private readonly lineLimit: number,
    private readonly formatHint: (hiddenLineCount: number) => string,
  ) {}

  render(width: number): readonly string[] {
    const callLines = this.call.render(width);
    // Pi skips work for rows that return the same array as before.
    const { cached } = this;
    if (cached?.width === width && cached.callLines === callLines) {
      return cached.lines;
    }
    const lines = this.cut(callLines, width);
    this.cached = { width, callLines, lines };
    return lines;
  }

  invalidate(): void {
    this.cached = undefined;
    this.call.invalidate();
  }

  private cut(callLines: readonly string[], width: number): readonly string[] {
    const hiddenLineCount = callLines.length - this.lineLimit;
    // The hint takes a line itself, so hiding a single line would save nothing.
    if (hiddenLineCount <= 1) return callLines;
    const hint = truncateToWidth(this.formatHint(hiddenLineCount), width);
    return [...callLines.slice(0, this.lineLimit), hint];
  }
}
