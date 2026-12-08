# Project memory

## Product intent & audience

- Hindi-language news website with a full admin CMS (public site + admin panel).
- Public features: home page, news articles, location-based "zones" (e.g., Jabalpur zones), admin login, search results page (`/search?q=`).
- Live TV feature removed per user request (header button + `/live` route deleted; old `/live` links redirect to home).
- Admin CMS screens: dashboard (stats, charts, top articles, review queue, quick actions), article list with filters/bulk actions, Hindi article editor (sticky sidebar, SEO checklist, links table), locations tree, menu manager, footer builder, page builder, categories/tags, media library, redirects, ads, users, settings, audit log.
- Roles: admin, editor, reporter — navigation is role-based.

## Brand personality & voice

- Communicates with the user in Hindi; content is Hindi-first.
- News-oriented, formal/civic tone implied by announcement bar and structured sections.

## Visual design & UX direction

- Dark red theme: deep red color tokens as primary palette.
- Red announcement bar at very top of header with label + ticker.
- Header must use a single stable layout — no DOM swap between scroll states and no nested/duplicate `PublicLayout` wrappers (both caused flicker; fixed).
- Navbar search: icon toggles a search box; submitting navigates to search results page; same search box duplicated in mobile menu.
- Home hero responsive pattern: mobile = big story on top, then fresh/popular blocks; tablet = balanced 2-column; desktop = 4-column newsroom layout. Logo appears once (not duplicated across breakpoints).
- Search page filters stack as 2-column on mobile.
- Admin shell: sidebar navigation, topbar, role badge, notifications, user menu.
- Article editor pattern: form on left, sticky sidebar for meta/actions; SEO checklist included.
- Prefer polished, mobile-first treatment for future screens; avoid empty spacing/content jumps.

## Decisions, constraints & rationale

- Repo split into `frontend/` + `backend/`; startup scripts originally pointed to an old root-level `bun` setup expecting `src/` at root — cause of blank preview. Fixed to serve from `frontend/src`.
- Dependencies must be installed inside `frontend/` (not root); tsc run from `frontend/`.
- Missing server-imported file (Hindi error page) was created to unblock the server.
- Zone data model: `zone` param treated as string (typecheck bug fixed in `jabalpur.$zone.tsx`).
- Search and static pages had nested `PublicLayout` wrappers → duplicate header/navbar and scroll flicker; wrappers removed so shared header/footer render once.
- Search reads query from URL on the results page; mobile menu search mirrors navbar behavior.
- Verification baseline: typecheck 0 errors, build passes, 2/2 tests pass.

## Open questions & assumptions

- Backend/dev-server details (API endpoints, DB, auth flow) not yet verified — assume backend exists under `backend/`; search results may be mock/frontend-driven.
- Whether user wants further UI changes or additional screens is unconfirmed.