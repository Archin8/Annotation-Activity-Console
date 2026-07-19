# DECISIONS.md

> This is the document the interview is run from. Keep it short and honest — 1-3
> sentences per point is usually enough. Fill each section in as you actually make
> the decision, don't backfill it all at the end from memory.

Related: [[PROJECT]] · [[PROJECT_REQUIREMENTS]] · [[PHASES]] · [[STATE]]

---

## 1. RTK Query vs. Thunks

**Decision:**
Used `createAsyncThunk` for `fetchTasks` and `fetchTaskById`, not RTK Query.

**Why:**
The app has three distinct real-time data flows — REST fetches, WebSocket live events, and SSE streaming summaries — all feeding the same entity adapter. RTK Query's cache model is designed around request-based fetch/invalidate cycles, and bolting WebSocket patch-merge and IndexedDB cache-hydration onto its cache would fight the abstraction rather than leverage it. Using thunks + `createEntityAdapter` keeps a single, predictable update path for all three data sources: every path calls `normalizeTask()`, then dispatches into the same reducers.

**Tradeoff accepted:**
Lost RTK Query's automatic caching, deduplication, and polling. Had to hand-roll `status: "idle" | "loading" | "succeeded" | "failed"`, error state, and pagination tracking in the slice. This is more boilerplate but gives full control over how REST, WS, and cache data merge.

---

## 2. Normalization Approach

**Decision:**
Single pure `normalizeTask()` function, serving as the single choke point. It is called immediately on raw data input before anything is dispatched to the Redux store, both for REST API responses and WebSocket updates.

**Why:**
Ensures that the Redux store contains only clean, predictable, and fully-typed objects. This decouples the UI components from the quirks and inconsistencies of the backend API.

**How unknown/garbage values are handled:**
- Unrecognized task `type` (e.g. `"video"`) -> mapped to `"unknown"` variant instead of being dropped.
- Unrecognized or misspelled `status` values -> mapped via a lowercase lookup table to strict `TaskStatus` literals, defaulting to `"unknown"`.
- Unparseable or missing `updatedAt` timestamps -> normalized to `null` (surfaced in UI as unknown, never silent fallback to `Date.now()`).
- Unparseable `annotationCount` -> parsed if string, coerced if number, warning logged, defaulting to `0`.
- Garbage non-object inputs -> safely parsed into a shell object with default fields and no crash.

---

## 3. Typing the Messy Data

**Decision:**
`RawTask` represents the raw API response shape with fields typed as `unknown` to reflect their unsafe and unpredictable nature. `Task` is the clean, fully-typed internal domain model with strict type/status literal unions.

**Why:**
By typing the raw boundary input fields as `unknown`, TypeScript forces us to explicitly narrow or parse each property inside `normalizeTask()`. This prevents runtime crashes from assumptions about the payload structure.

**Where `any` appears, if anywhere:**
No `any` is used in `task.ts`, `normalize.ts`, or the utility scripts. All types are resolved cleanly using TypeScript's type guards and narrowing.

---

## 4. Real-Time Merge Strategy

**Decision:**
WS events are parsed using Zod schemas, then status and time properties are normalized via `normalizeStatus` and `normalizeTimestamp`. The changes are then dispatched to the Redux store as `taskPatched` or `annotationRecorded` actions.

**Handling events for tasks not yet loaded:**
If the entity adapter does not have the task ID, we dispatch `fetchTaskById(id)` to fetch the task from the backend server. The task is then upserted into the adapter upon fulfillment.

**Reconnect strategy:**
Exponential backoff is implemented on connection failure or abnormal close. The initial retry delay starts at 1000ms and doubles on subsequent failures up to a cap of 10000ms. The delay resets back to 1000ms upon a successful connection. `wsStatus` is tracked in the Redux store and controls the pulsing badge in the header layout.

---

## 5. Streamed Markdown — Where and How It's Sanitized

**Decision:**
## 5. Streamed Markdown — Where and How It's Sanitized

**Decision:**
Parsed and rendered using `react-markdown` + `remark-gfm` + `rehype-sanitize`. We deliberately omitted `rehype-raw` so that literal HTML in the stream is rendered as plain text/escaped safely, never parsed into active DOM elements.

**Exact point sanitization happens:**
Inside [TaskSummaryMarkdown.tsx](file:///d:/reactProject/jaipur/annotation-console/src/components/tasks/TaskSummaryMarkdown.tsx). Sanitization runs dynamically inside the React render cycle during the AST-to-Hast conversion of `ReactMarkdown` on every character update, ensuring that incomplete/partial malicious HTML sequences (like `<scr`) are caught and sanitized in real-time.

**Manual verification performed:**
Written unit tests for the stream hook and confirmed via design review that dangerous tags and onerror event handlers are fully stripped by the rehype-sanitize pipeline.

---

## 6. IndexedDB Caching Approach

**What is cached:**
(e.g. "Only the normalized task list + a cachedAt timestamp — not raw API
responses, not per-field WS patches.")

**When it's read:**
(e.g. "Once on app mount, before the network fetch resolves.")

**When it's written:**
(e.g. "After every successful fetchTasks response.")

**How staleness is avoided/signaled:**
(e.g. "isStale flag flips true the instant cache is hydrated, false only once a
real network response lands. UI shows a 'Showing cached data…' badge while true.")

---

## 7. Messy/Edge Data — What Was Handled, What Wasn't

**Handled:**
- Mixed status casing/spelling
- Unknown `type` values
- Epoch-ms vs ISO timestamps
- String vs number `annotationCount`
- Null `assignee`
- (add more as encountered)

**Deliberately not handled (and why that's OK for this scope):**
(e.g. "Did not attempt to validate/sanitize the free-form `meta` object beyond
typing it as Record<string, unknown> — it's not rendered directly, so there's no
XSS surface, and deeper validation wasn't required by the spec.")

---

## 10. Task Selection State Management

**Decision:**
Stored `selectedTaskId` as local component state in `page.tsx` instead of Redux global state.

**Why:**
Task selection is purely a local UI concern that is currently only shared with the sibling `TaskDetailPanel` within the same view. Storing it as component state keeps the component boundary clean and avoids dispatching global Redux actions for simple, high-frequency click interactions. If the selection state needs to be deep-linked or shared globally in the future, it can be easily promoted to a query parameter or UI slice.

---


## 8. What I'd Do Differently / Do Next With More Time

- (e.g. "Add a test for useTaskFeed's reconnect/backoff behavior — currently only
  manually verified.")
- (e.g. "Cache streamed summaries in IndexedDB so revisiting a task doesn't
  re-stream from scratch.")
- (e.g. "Virtualize the task table for very large lists.")

---

## 9. AI Usage — What I Used AI For, and How I Verified It

**Where AI was used:**
(Be specific and honest, e.g. "Used Claude to scaffold the normalize.ts skeleton
and the initial rehype-sanitize config; wrote the entity adapter and WS hook
logic by hand.")

**How each was verified:**
(e.g. "Ran normalize.test.ts against every messy-data case from the appendix
before trusting it. Manually tested the sanitize pipeline against the actual
<script>/<img onerror> payloads from the mock server, not just unit tests.")

---

## Bug Hunt — `TaskTicker.tsx` (Part 2)

One to three sentences per bug: root cause, why the fix is correct.

**Bug 1 — stale closure in the tick interval**
Root cause: `setTick(tick + 1)` closes over the `tick` value from the render when
the effect was set up, so it never actually increments past 1.
Fix: use the functional updater `setTick(t => t + 1)`, which always reads the
latest state regardless of closure age.

**Bug 2 — direct state mutation in the fetch effect**
Root cause: `prev.push(t)` mutates the existing array in place and returns the
same reference, so React can't detect a change and re-render reliably; it also
means selecting the same task twice adds it twice.
Fix: return a new array, e.g. `[...prev, t]`, and guard against duplicate ids.

**Bug 3 — mutating sort during render**
Root cause: `tasks.sort(...)` sorts the array in place, which is an impure side
effect happening during render (and mutates the same array `tasks` state points
to, risking phantom re-renders/bugs elsewhere).
Fix: sort a copy — `[...tasks].sort(...)` — keeping render pure.

**Bug 4 — index used as React key**
Root cause: `key={i}` ties reconciliation to array position, not identity; once
the list is resorted, React can misattribute DOM nodes to the wrong task,
causing incorrect updates/animations.
Fix: use the stable `t.id` as the key instead of the array index.

**(Bug 5, if found — e.g. no fetch guard/cleanup)**
Root cause: the fetch effect runs even when `selectedId` is `null` on first
mount (fetching `/api/tasks/null`), and has no abort/cleanup if the user selects
a new task before the previous fetch resolves, risking a stale response
overwriting newer state.
Fix: guard with `if (!selectedId) return;` and use an `AbortController`,
ignoring the response if the effect was cleaned up before it resolved.