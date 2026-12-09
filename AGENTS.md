<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Prototype screens are a client-side state machine in src/components/uc/Prototype.tsx on the / route; why: single-route clickable prototype, no backend.
- Reminder scheduling lives in src/lib/freeze.ts with tests in src/test/freeze.test.ts; why: keeps the cycle rule testable.
- Keep reviewer journey navigation and reminder controls in src/components/uc/Presentation.tsx, passing state from Prototype; why: preserves the single phone journey without duplicating its business state.
- Reference optimized portraits and service photography through src/assets/*.asset.json pointers; why: consistent, lightweight images served by project asset storage.
- Keep independent per-journey state and booking rules in src/lib/proconnect.ts and separate catalogues in src/lib/proconnect-catalogue.ts; why: prevents preference leakage and makes booking cutoffs testable without rendering.
- Post-service chat and 24-hour check-in rules (canSendCheckin, answerCheckin) live in src/lib/proconnect.ts, chat copy in SUPPORT in proconnect-catalogue.ts; why: keeps support rules testable and per-journey.
