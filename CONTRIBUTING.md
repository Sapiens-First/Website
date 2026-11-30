# Contributing

## Pull requests

These rules are from the Executive Director (November 29, 2026). They keep the commit history a clear record.

- One PR covers one change. Don't bundle unrelated fixes, refactors, data, or copy.
- Squash-merge with a clear title in the form `<area>: <what changed>` (for example, `atlas: show priority open roles first`).
- The PR body says why the change is needed, how it was checked (a `Done when:` line plus proof such as CI run links, screenshots, or commands run), and links the ClickUp task.
- Split anything over about 300 changed lines, or anything touching more than one area, unless it truly must ship together. If it must, say why in the body.
- Merge in order. Never mix a change that needs deploy approval with a routine one.
- Required CI checks (lint, typecheck, build) must pass before merge.

Start from `.github/pull_request_template.md`. Fill in Why, Done when, Proof, and ClickUp.
