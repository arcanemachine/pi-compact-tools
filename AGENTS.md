# pi-compact-tools guidance

- Display only: never change what a tool runs or what the model sees.
- `pi.registerToolRenderer()` wraps whichever renderer is already there. Do not override the tools themselves: `pi-bg-task` already overrides `bash`.
- After a reload or a session switch, Pi draws the transcript before `session_start`, so drawing must not depend on that event.

## Verification

Run before completion:

```bash
npm run format:check
npm run typecheck
npm run test
npm run build
npm pack --dry-run
```

Verify visible changes in an isolated running Pi session before release, including `/reload`.

## Source control

- Commit coherent completed work in this child repository with Conventional Commit messages.
- Commit the child repository before the superproject's submodule pointer.
- Do not push or publish without explicit authorization.
