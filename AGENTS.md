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

## Project rules
- Public catalogue and map data load through `src/lib/catalog.functions.ts` (publishable-key client, RLS) and `src/lib/queries.ts`; signed-in portal/admin screens read and write with the browser Supabase client under RLS. Why: public pages must server-render; private data must never pass through an unauthenticated server function.
- Guest enquiries are inserted only by `submitEnquiry` (service role, zod-validated by `src/lib/enquiry-schema.ts`); signed-in buyers insert directly with `user_id`. The reference comes from the database default. Why: anonymous visitors get no table access.
- Admin access = `user_roles.role = 'admin'`, granted at signup to emails in `admin_emails`. Never check admin status from client storage or profile fields.
- Product copy, specs, origins, certificates and markets come from the database and are never invented in code; empty values render as "confirmed with your quotation". Why: the owner requires only verified claims.
- Styling uses the tokens in `src/styles.css` (deep, gold, ivory, beige, primary) and the helpers in `src/components/site/ui.tsx`; no raw colour utilities. The Google sign-in button is the one exception (brand-mandated colours).
- The world map fetches `world-atlas` outlines by URL in the browser (`src/lib/world.ts`); never import that JSON into server code. Market `country` values must match atlas country names.
- No app emails are wired: no email domain exists. Do not add sends until one is verified.
- Website contact email links and labels share `src/lib/company-contact.ts`; administrator signup eligibility remains in `admin_emails`. Why: keep public contact details consistent without exposing protected account settings.
