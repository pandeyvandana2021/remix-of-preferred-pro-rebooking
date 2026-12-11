# Project memory

## Product intent & audience

- **ProConnect**: existing React application imported from GitHub; user's priority is preserving the original app exactly — no new features, redesigns, or placeholder/mockup replacements.

## Brand personality & voice

- Journey-focused service app: homepage features a journey panel with named personas (Asha, Raja) and imagery.

## Visual design & UX direction

- Framework inferred from source: **TanStack Start** (React 19 + Vite), file-based routing with a root route; prototype lives on the `/` route.
- Uses a Lovable-style preconfigured build setup and a **Bun lockfile**.

## Decisions, constraints & rationale

- **Repair-only mandate**: minimum changes to make the app run; preserve architecture, components, styling, navigation, and user journeys. Do not rebuild, simplify, or delete files/features.
- Diagnosis on 2025-06 turn: build, typecheck, and all 22 tests passed; built server rendered `/` correctly (200, full HTML). Root cause judged to be stale/incomplete dependency install in the preview environment post-import — resolved by refreshing installed dependencies (no source files changed; a generated lockfile was added from that install).
- Verification pattern used: install → build → typecheck → tests → invoke built server handler directly to confirm runtime rendering.

## Open questions & assumptions

- User has not yet confirmed the preview loads after the dependency refresh; a blank screen/error report would need follow-up diagnosis.
- Assumed the Bun lockfile-driven install was the only environment issue; no app-level defect was found.
- "ProConnect" full feature set is unknown — no feature work has been started per user instruction.