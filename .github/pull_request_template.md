## What changes

<!-- One or two sentences. -->

## Why

<!-- The problem of a visitor or a contributor that this change solves. -->

## Checks

- [ ] The change obeys the rules in `AGENTS.md`.
- [ ] A new function has an automated test, and the test fails without the function.
- [ ] `pnpm run check`, `pnpm run build` and `pnpm run test:unit` are successful.
- [ ] `pnpm run test:e2e` is successful.
- [ ] For a change of a page, a style or a script: `pnpm run test:lighthouse` is successful.
- [ ] For a visible change: I looked at a screenshot of a phone and of a wide screen, on white paper and on black paper.
- [ ] For a change of the design: the workflow "Update the pictures" drew the reference pictures again.
- [ ] For a change of the sign or of the lines: I ran `pnpm run share:image` and added the pictures.
- [ ] The texts are in English and in Czech.
