# Project memory

## Product intent & audience

- Hindi-language news website with a full admin CMS (public site + admin panel).
- Public features: home page, news articles, location-based "zones" (e.g., Jabalpur zones), admin login, search results page (`/search?q=`).
- Live TV feature was removed per user request (header button + `/live` route deleted; old `/live` links redirect to home).
- Admin CMS screens: dashboard (stats, charts, top articles, review queue, quick actions), article list with filters/bulk actions, Hindi article editor (sticky sidebar, SEO checklist, links table), locations tree, menu manager, footer builder, page builder, categories/tags, media library, redirects, ads, users, settings, audit log.
- Roles: admin, editor, reporter — navigation is role-based.

## Brand personality & voice

- Communicates with the user in Hindi; content is Hindi-first.
- News-oriented, formal/civic tone implied by announcement bar and structured sections.

## Visual design & UX direction

- Dark red theme: deep red color tokens as primary palette.
- Red announcement bar at very top of header with label + ticker.
- Header must use a single stable layout — no DOM swap between scroll states (two-layout header caused flicker; fixed).
- Navbar search: icon toggles a search box; submitting navigates to search results page with query; same search box duplicated in mobile menu.
- Home layout: mobile-first — big hero story at top on mobile, 4-column newsroom layout on desktop; logo appears once (not duplicated across breakpoints).
- Search page filters stack as 2-column on mobile (responsive).
- Admin shell: sidebar navigation, topbar, role badge, notifications, user menu.
- Article editor pattern: form on left, sticky sidebar for meta/actions; SEO checklist included.
- User wants generally improved, responsive layouts — prefer polished, mobile-first treatment for future screens.

## Decisions, constraints & rationale

- Repo split into `frontend/` + `backend/`; startup scripts originally pointed to an old root-level `bun` setup expecting `src/` at root — this was the cause of blank preview. Fixed to serve from `frontend/src`.
- Frontend uses SSR route tree generation (build succeeds, SSR bundle produced).
- Dependencies must be installed inside `frontend/` (not root) — TypeScript/tsc run from `frontend/`.
- Missing server-imported file (Hindi error page) was created to unblock the server.
- Zone data model: `zone` param treated as a string (a typecheck bug where it was used as an object was fixed in `jabalpur.$zone.tsx`).
- Search reads query from URL on the search results page; mobile menu search mirrors navbar search behavior.
- Verification baseline: typecheck 0 errors, build passes, 2/2 tests pass.

## Open questions & assumptions

- Backend/dev-server details (API endpoints, DB, auth flow) not yet verified in memory — assume backend exists under `backend/`; search results may currently be mock/frontend-driven.
- Whether user wants further UI changes or additional screens is unconfirmed.