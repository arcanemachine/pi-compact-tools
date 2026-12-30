const SETTINGS_KEY = "pi-compact-tools";
const DEFAULT_LINE_LIMIT = 3;

/** Read how many lines of a collapsed call to show; an invalid value gives the default and a warning. */
export function readLineLimit(settings: unknown): {
  lineLimit: number;
  warning?: string;
} {
  const namespace = (settings as Record<string, unknown>)[SETTINGS_KEY];
  if (namespace === undefined) return { lineLimit: DEFAULT_LINE_LIMIT };
  if (
    typeof namespace !== "object" ||
    namespace === null ||
    Array.isArray(namespace)
  ) {
    return {
      lineLimit: DEFAULT_LINE_LIMIT,
      warning: `${SETTINGS_KEY} must be an object`,
    };
  }

  const { lines } = namespace as { lines?: unknown };
  if (lines === undefined) return { lineLimit: DEFAULT_LINE_LIMIT };
  if (typeof lines !== "number" || !Number.isInteger(lines) || lines < 1) {
    return {
      lineLimit: DEFAULT_LINE_LIMIT,
      warning: `${SETTINGS_KEY}.lines must be a whole number of 1 or more`,
    };
  }
  return { lineLimit: lines };
}
