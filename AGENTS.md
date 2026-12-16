<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## PizzaHub project

This repo is now a Pizza Marketplace. Read ../PROJECT_CONTEXT.md before changing auth, API, payment, or dashboard code. Hard rules: Next.js is frontend-only (no Next.js API routes — all APIs live in ../Mission-SCIC-A8-Server Express app); Better Auth is mounted on Express at /api/auth/*; Stripe Premium is activated only by the Express verify-payment endpoint after re-fetching the session from Stripe (no Stripe event endpoints); ImgBB/Stripe secret keys stay server-side only.
