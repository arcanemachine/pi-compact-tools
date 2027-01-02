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

## Features

- **Shortens long calls:** Cuts collapsed `bash`, `write`, and `codemode` calls to their first 3 lines with a count of hidden lines.
- **Leaves other tools alone:** Tools like `edit` keep full diffs, and tool output is not changed.
- **Expands on demand:** `Ctrl+O`, or whichever key you have set for expanding tools, shows the full calls.

## Installation

```bash
pi install npm:@arcanemachine/pi-compact-tools
```

Run `/reload` in Pi (or restart it). Requires Pi 1.10.0+.

## Quick start

No configuration is needed. Run a multi-line `bash`, `write`, or `codemode` call, and press `Ctrl+O` whenever you want to see the full call.

## Configuration

In `~/.pi/agent/settings.json` (or `<project>/.pi/settings.json` in a trusted project):

```json
{
  "pi-compact-tools": {
    "lines": 3
  }
}
```

- `lines`: How many lines of a collapsed call to show. Must be a whole number of 1 or more (`3` by default). An invalid value is ignored with a warning. Run `/reload` after changing it.

## Limitations

- **Little of a written file:** For `write`, the path and the blank line below it count too. With 3 lines, you see only the first line of the file.
- **Exported sessions:** `codemode` calls are also cut in `/export` and `/share`, where nobody can expand them. Pi cuts them there anyway, but to 10 lines.
