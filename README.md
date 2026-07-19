# Annotation Activity Console

Frontend take-home project — an internal console for viewing and managing
annotation tasks, with live updates and a streamed AI summary.

## Prerequisites

- Node.js 18+ (tested on Node 22)
- npm

## 1. Run the mock server (required — start this first)

The app depends on a local mock backend for REST, WebSocket, and the streaming
endpoint. It must be running before you start the frontend.

```bash
cd mock-server
npm install
npm run mock
```

This serves:
- REST API: `http://localhost:4000`
- WebSocket: `ws://localhost:4000/ws`

Leave this running in its own terminal.

## 2. Run the frontend

In a separate terminal, from the project root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 3. Run tests

```bash
npm test
```

All tests should pass. Test coverage includes:
- `normalize.ts` — the data normalization logic (messy statuses, unknown types,
  mixed timestamp formats, string/number counts, null assignees)
- One Redux selector
- One React Testing Library component interaction test

## Environment variables

Copy `.env.example` to `.env.local` if it doesn't already exist:

```bash
cp .env.example .env.local
```

Defaults point at the local mock server (`http://localhost:4000` /
`ws://localhost:4000/ws`) and should work out of the box with no changes.

## Anything we should know

- **The mock server's data is intentionally messy** (inconsistent status casing,
  an unrecognized task type, mixed timestamp formats, etc.) — this is expected
  and by design, not a bug. It is not modified from the assignment's original
  appendix.
- **Reload behavior**: on page reload, the task list may briefly show cached
  data (from IndexedDB) before revalidating from the live server — look for the
  "showing cached data" indicator, which is expected, not stale/broken data.
- **Full reasoning and design decisions** (state management approach,
  normalization strategy, sanitization details, caching strategy, bug-hunt
  fixes, and AI usage) are documented in `DECISIONS.md`.