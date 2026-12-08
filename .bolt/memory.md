# Project memory

## Product intent & audience

- Hindi-language news website with a full admin CMS (public site + admin panel).
- Public features: home page, news articles, location-based "zones" (e.g., Jabalpur zones), admin login.
- Admin CMS screens: dashboard (stats, charts, top articles, review queue, quick actions), article list with filters/bulk actions, Hindi article editor (sticky sidebar, SEO checklist, links table), locations tree, menu manager, footer builder, page builder, categories/tags, media library, redirects, ads, users, settings, audit log.
- Roles: admin, editor, reporter — navigation is role-based.

## Brand personality & voice

- Communicates with the user in Hindi; content is Hindi-first.
- News-oriented, formal/civic tone implied by announcement bar and structured sections.

## Visual design & UX direction

- Dark red theme: deep red color tokens applied as the primary palette.
- Red announcement bar at very top of header with label + ticker.
- Admin shell: sidebar navigation, topbar, role badge, notifications, user menu.
- Article editor pattern: form on left, sticky sidebar for meta/actions; SEO checklist included.

## Decisions, constraints & rationale

- Repo split into `frontend/` + `backend/`; startup scripts originally pointed to an old root-level `bun` setup expecting `src/` at root — this was the cause of blank preview. Fixed to serve from `frontend/src`.
- Frontend uses SSR route tree generation (build succeeds, SSR bundle produced).
- Dependencies must be installed inside `frontend/` (not root) — TypeScript/tsc run from `frontend/`.
- Missing server-imported file (Hindi error page) was created to unblock the server.
- Verification baseline: typecheck 0 errors, build passes, 2/2 tests pass.

## Open questions & assumptions

- Backend/dev-server details (API endpoints, DB, auth flow) not yet verified in memory — assume backend exists under `backend/`.
- Zone data model: `zone` param treated as a string (a typecheck bug where it was used as an object was fixed in `jabalpur.$zone.tsx`).
- Whether user wants further UI changes or additional screens is unconfirmed.