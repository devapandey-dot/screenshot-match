# Project memory

## Product intent & audience

- "Jabalpur Breaking" (जबलपुर ब्रेकिंग): Hindi hyperlocal news site for Jabalpur city, styled after Aaj Tak / The Lallantop.
- One React 18 + Vite + TypeScript project containing both the public site and an admin CMS.
- Audience: Hindi-speaking Jabalpur readers; hyperlocal zone/area coverage plus nearby towns.
- Framework specifics: uses TanStack Router (file-based/generated route tree), not React Router; package manager is bun (bun.lock present; npm install has lockfile/peer-dep issues — use bun or `--legacy-peer-deps`).

## Brand personality & voice

- Bold, high-energy news-channel feel; deep red brand with white/black, "JB" badge + bold italic "JABALPUR BREAKING".
- All visible UI/content in Hindi (Devanagari); English-only URL slugs (e.g. `/apradh`, `/news/...-a1b2c3`). Category/Location/Tag always = { name: Hindi, slug: English }.

## Visual design & UX direction

- CSS variables mapped in Tailwind: `--primary #D10000`, `--primary-dark #8F0000`, `--primary-soft #FDECEC`, `--ink #111`, `--muted #6B6B6B`, `--line #E5E5E5`, `--surface #FFF`, `--bg #F6F6F6`. Dark mode: bg `#0E0E10`, cards `#17171A`.
- Sharp corners: 4px radius public site, 8px admin. Red underline accents on section headings; high contrast, bold Hindi typography.
- Fonts (Google Fonts): Mukta (body/UI), Tiro Devanagari Hindi (big headlines).
- Reusable `<Logo />` (red JB badge + text) designed to be replaced by a real logo image via settings later.
- Layouts accept `children` (not `<Outlet />`) — chosen convention for placeholder pages.

## Decisions, constraints & rationale

- No Supabase. All data via typed API layer `src/lib/api/` returning mock data from `src/mocks/` with small delay; every function shaped for easy swap to real fetch() against a future Node/Express REST API (e.g. `api.articles.list`, `api.locations.tree()`, `api.layout.get()`).
- All TS types in `src/types/`. Stack: Tailwind, shadcn/ui, TanStack Query, TipTap, dnd-kit, react-hook-form + zod, lucide-react, recharts, sonner.
- Data models: Article (status draft→archived, flags, SEO object, oldSlugs), Location hierarchy (city→zone→area + nearby), Category, Menu/MenuItem (header/footer), FooterConfig, Page (block builder), SiteSettings.
- Seed mocks done: 10 categories, full Jabalpur zone/area tree (west/north/east/cantt/south + 7 nearby), 40 Hindi articles with picsum.photos images.
- Completed foundation: theme/fonts, Logo, PublicLayout + AdminLayout shells, all public and `/admin/*` routes as placeholder pages, build passes, tests pass.
- Statuses include pending (moderation) and scheduled — implies future workflow/roles needs.

## Open questions & assumptions

- Next phase: actual page UIs (homepage, article listing/detail, admin editors, block builder) — layouts are empty shells.
- No auth yet; admin login is a placeholder. Real backend API contract TBD.
- Real logo/favicon to come via settings; current Logo is a temporary component.
- Old lockfile was reset during install — verify dependency reproducibility on fresh clones.