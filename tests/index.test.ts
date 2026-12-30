import type {
  ExtensionAPI,
  ToolRendererResolver,
  ToolRenderers,
} from "@earendil-works/pi-coding-agent";
import { Text, type Component } from "@earendil-works/pi-tui";
import { describe, expect, it, vi } from "vitest";

import piCompactTools from "../src/index.js";

const LONG_COMMAND = Array.from({ length: 20 }, (_, i) => `echo ${i}`).join(
  "\n",
);

function loadExtension(settings: Record<string, unknown> = {}) {
  let resolver: ToolRendererResolver | undefined;
  let startSession: ((event: unknown, ctx: unknown) => void) | undefined;
  piCompactTools({
    getSettings: () => settings,
    on: (_event: string, handler: typeof startSession) => {
      startSession = handler;
    },
    registerToolRenderer: (registered: ToolRendererResolver) => {
      resolver = registered;
    },
  } as unknown as ExtensionAPI);
  return { resolve: resolver!, startSession: startSession! };
}

/** A renderer that draws the command, as Pi's own bash renderer does. */
function createRenderers() {
  return {
    renderCall: vi.fn<NonNullable<ToolRenderers["renderCall"]>>(
      (args) => new Text((args as { command: string }).command, 0, 0),
    ),
    renderResult: vi.fn(),
  };
}

function draw(
  renderers: ToolRenderers | undefined,
  { expanded = false, lastComponent = undefined as Component | undefined } = {},
): Component {
  const theme = { fg: (_color: string, text: string) => text };
  const context = {
    expanded,
    lastComponent,
    keyHint: (_key: string, description: string) => `ctrl+o ${description}`,
  };
  return renderers!.renderCall!(
    { command: LONG_COMMAND },
    theme as never,
    context as never,
  );
}

describe("pi-compact-tools", () => {
  it.each(["bash", "write", "codemode"])("shortens a long %s call", (name) => {
    const { resolve } = loadExtension();
    const lines = draw(resolve(name, createRenderers)).render(80);
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("echo 0");
    expect(lines.at(-1)).toBe("... (17 more lines, ctrl+o to expand)");
  });

  it("shows the whole call when expanded", () => {
    const { resolve } = loadExtension();
    const preview = draw(resolve("bash", createRenderers), { expanded: true });
    expect(preview.render(80)).toHaveLength(20);
  });

  it("asks the tool's own renderer for every line", () => {
    const renderers = createRenderers();
    draw(loadExtension().resolve("write", () => renderers));
    expect(renderers.renderCall.mock.lastCall![2]).toMatchObject({
      expanded: true,
    });
  });

  it("leaves the result renderer alone", () => {
    const renderers = createRenderers();
    const resolved = loadExtension().resolve("bash", () => renderers);
    expect(resolved!.renderResult).toBe(renderers.renderResult);
  });

  it.each(["edit", "read", "mcp__docs__search"])(
    "leaves the %s tool alone",
    (name) => {
      const renderers = createRenderers();
      expect(loadExtension().resolve(name, () => renderers)).toBe(renderers);
    },
  );

  it.each([undefined, { renderResult: vi.fn() }])(
    "leaves a tool without a call renderer alone",
    (renderers) => {
      expect(loadExtension().resolve("bash", () => renderers)).toBe(renderers);
    },
  );

  it("hands the tool's own component back to its renderer", () => {
    const renderers = createRenderers();
    const resolved = loadExtension().resolve("bash", () => renderers);
    const lastComponent = draw(resolved);
    draw(resolved, { lastComponent });
    expect(renderers.renderCall.mock.lastCall![2]).toMatchObject({
      lastComponent: renderers.renderCall.mock.results[0]!.value,
    });
  });

  it("hands on no component that it did not wrap", () => {
    const renderers = createRenderers();
    const resolved = loadExtension().resolve("bash", () => renderers);
    draw(resolved, { lastComponent: new Text("", 0, 0) });
    expect(renderers.renderCall.mock.lastCall![2]).toMatchObject({
      lastComponent: undefined,
    });
  });

  it("uses the setting for a call drawn before the session starts", () => {
    const { resolve } = loadExtension({ "pi-compact-tools": { lines: 6 } });
    const lines = draw(resolve("bash", createRenderers)).render(80);
    expect(lines).toHaveLength(7);
  });

  it("warns about an invalid setting when the session starts", () => {
    const { startSession } = loadExtension({
      "pi-compact-tools": { lines: 0 },
    });
    const notify = vi.fn();
    startSession({}, { ui: { notify } });
    expect(notify).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("pi-compact-tools.lines"),
      "warning",
    );
  });

  it("does not warn about a valid setting", () => {
    const { startSession } = loadExtension();
    const notify = vi.fn();
    startSession({}, { ui: { notify } });
    expect(notify).not.toHaveBeenCalled();
  });
});
