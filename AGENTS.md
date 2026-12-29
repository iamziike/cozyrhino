# House rules

- Build the simplest thing that does what was asked. Nothing "just in case".
- Full, meaningful names. Functions are verbs, booleans are questions, files are kebab-case.
- One job per function and per file, but don't split code that reads better together.
- Pure functions. State and side effects stay in React components and event handlers.
- `const` only. `??` for fallbacks, never `||`.
- No `if` inside an `if` and no nested ternaries. Return early.
- TypeScript is not strict. Type props and shared data, and let the rest be inferred.
- Repeat something three times before you make it shared.
- Comments only say why: a workaround, a business rule, a link to a source.
- Text on the page sounds like a person. Never add text that explains the design or a change.
- One commit per feature, as `feat: …`, `fix: …` or `chore: …`. No mention of AI tools.

Before you commit: `pnpm format && pnpm lint && pnpm typecheck && pnpm build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
