# pi-compact-tools

A [Pi](https://pi.dev) extension that shortens long tool calls in the collapsed view.

Pi shortens a `bash` command's output until you press `Ctrl+O`, but always shows the whole command, even when it is hundreds of lines long. With this extension, a long call shows its first lines and how many are hidden:

```text
$ python3 - <<'EOF'
import json
from pathlib import Path
... (57 more lines, ctrl+o to expand)
```

It only changes what is drawn. The tools run as before, and the model sees no difference.

> Like this extension? See [my other Pi extensions](https://github.com/arcanemachine/pi-projects).

## Requirements

- Pi 1.10.0 or later
- Node.js 22.19.0 or later for package development

## Installation

From GitHub:

```bash
pi install git:github.com/arcanemachine/pi-compact-tools
```

From npm after publication:

```bash
pi install npm:@arcanemachine/pi-compact-tools
```

For local development:

```bash
pi -e ./src/index.ts
```

## Behavior

- **Shortened:** `bash`, `write` and `codemode` calls. Long lines count as the number of rows they wrap to. For `write`, the path and the blank line below it count too.
- **Left alone:** every other tool, so `edit` diffs stay in full. Tool output is not changed either.
- **Expanding:** `Ctrl+O`, or whichever key you have set for expanding tools, shows the full calls.
- **Other extensions:** it works on top of extensions that replace these tools.
- **HTML exports:** `codemode` calls are shortened in `/export` and `/share` too, where they cannot be expanded. Pi already cuts them there, to 10 lines. `bash` and `write` calls stay complete.

## Settings

In Pi's `settings.json`:

```json
"pi-compact-tools": { "lines": 3 }
```

`lines` is how many lines of a collapsed call to show: a whole number of 1 or more, 3 by default. An invalid value is ignored with a warning. Run `/reload` after changing it.

## Development

```bash
npm install --ignore-scripts --workspaces=false
npm run format:check
npm run typecheck
npm run test
npm run build
npm pack --dry-run
```

Pi loads the TypeScript entrypoint directly from `src/index.ts`; no compiled runtime artifact is required.

## License

MIT. See [LICENSE.md](./LICENSE.md).
