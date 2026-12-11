# Project memory

## Product intent & audience

- **ProConnect**: existing React application imported from GitHub (originally a Lovable project); user's priority is preserving the original app exactly — no new features, redesigns, or placeholder/mockup replacements.

## Brand personality & voice

- Journey-focused service app: homepage features a journey panel with named personas (Asha, Raja) and imagery.

## Visual design & UX direction

- Framework inferred from source: **TanStack Start** (React 19 + Vite), file-based routing with a root route; prototype lives on the `/` route.
- Uses a Lovable-style preconfigured build setup and a **Bun lockfile**.

## Decisions, constraints & rationale

- **Repair-only mandate**: minimum changes to make the app run; preserve architecture, components, styling, navigation, and user journeys. Do not rebuild, simplify, or delete files/features.
- **Issue 1 (2025-06)**: build/typecheck/tests all passed (22 tests) but preview was blank — stale/incomplete dependency install post-import. Resolved by refreshing dependencies (no source changes; generated lockfile added).
- **Issue 2**: preview stuck on "working on it" — dev server bound to port 8080 (Lovable default) while this environment's preview proxy expects port 9091 (`PORT` env var). Fixed with a single Vite config change: listen on `PORT`/9091 with strict port binding, falling back to 8080 elsewhere. No app code touched.
- Verification pattern used: install → build → typecheck → tests → resolved-config check or invoking built server handler directly to confirm runtime rendering.

## Open questions & assumptions

- User has not yet confirmed the preview loads after the port fix; if it still fails, next diagnosis is needed based on what the preview shows.
- Assumed environment issues (dependency install, port binding) were the only defects; no app-level defect found so far.
- "ProConnect" full feature set is unknown — no feature work has been started per user instruction.