import type {
  ExtensionAPI,
  Theme,
  ToolDefinition,
} from "@earendil-works/pi-coding-agent";

import { CallPreview } from "./call-preview.js";
import { readLineLimit } from "./settings.js";

type RenderCall = NonNullable<ToolDefinition<any, any, any>["renderCall"]>;

const COMPACT_TOOLS = new Set(["bash", "write", "codemode"]);

export default function piCompactTools(pi: ExtensionAPI): void {
  let lineLimit: number | undefined;

  pi.on("session_start", (_event, ctx) => {
    const setting = readLineLimit(pi.getSettings());
    lineLimit = setting.lineLimit;
    if (setting.warning) ctx.ui.notify(setting.warning, "warning");
  });

  // After a reload or a session switch, Pi draws the transcript before session_start.
  const getLineLimit = (): number =>
    (lineLimit ??= readLineLimit(pi.getSettings()).lineLimit);

  pi.registerToolRenderer((toolName, next) => {
    const renderers = next();
    if (!COMPACT_TOOLS.has(toolName) || !renderers?.renderCall) {
      return renderers;
    }
    return {
      ...renderers,
      renderCall: compactRenderCall(renderers.renderCall, getLineLimit),
    };
  });
}

function compactRenderCall(
  renderCall: RenderCall,
  getLineLimit: () => number,
): RenderCall {
  return (args, theme, context) => {
    const { lastComponent } = context;
    const call = renderCall(args, theme, {
      ...context,
      // Pi's own previews of write and codemode would hide lines from our count.
      expanded: true,
      lastComponent:
        lastComponent instanceof CallPreview ? lastComponent.call : undefined,
    });
    return new CallPreview(
      call,
      context.expanded ? Infinity : getLineLimit(),
      (hiddenLineCount) =>
        formatExpandHint(theme, hiddenLineCount, context.keyHint),
    );
  };
}

function formatExpandHint(
  theme: Theme,
  hiddenLineCount: number,
  keyHint: Parameters<RenderCall>[2]["keyHint"],
): string {
  const count = theme.fg("muted", `... (${hiddenLineCount} more lines,`);
  return `${count} ${keyHint("app.tools.expand", "to expand")}${theme.fg("muted", ")")}`;
}
