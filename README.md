# The Archive

A personal portfolio built as a desk of working files. Replace the `TODO` content with your own project facts, contact links, résumé, and live domain before publishing.

## Setup

1. Install Node.js 20.19+ (or 22.12+).
2. Run `npm install`, then `npm run dev`.
3. Replace the TODO content in `src/content/*.ts`, add `public/resume.pdf`, and update the URLs in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `public/og-image.svg`.
4. Optional guestbook backend: copy `.env.example` to `.env`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then apply `supabase/schema.sql` in Supabase. Without credentials, notes persist in local storage.
5. Run `npm run build`, `npm run lint`, and `npm test` before deploying to Vercel.

## Project structure

- `src/content/`: typed profile, project, guestbook seed, and quest content.
- `src/components/FileStack.tsx`: shared Work/Sandbox stack.
- `src/components/Snake.tsx`: lazy loaded keyboard/touch Snake mini-game.
- `src/lib/`: stack math, drawing serialization, and optional Supabase guestbook client.
- `public/covers/`: typographic placeholder cover SVGs.
- `docs/design/`: supplied visual references, preserved in place.

## Status and implementation notes

The content stubs are visibly marked `TODO`; the portfolio is a working starting point, not ready to publish with its placeholder contact/project data. The wall supports local persistence and optional Supabase reads, inserts, and realtime inserts; apply the supplied schema to enable it.

The prompt ended with `[PASTE THE ENTIRE LANYARD DOC YOU SENT ME HERE]`, so the requested React Bits source was not present. The Contact area uses an accessible CSS visitor badge with a static flip interaction. It does not load Three.js. The QR destination and all personal URLs still need a real public site/contact address.

The implementation uses one global stylesheet rather than CSS Modules. Playwright/browser tooling was not available, so viewport screenshots and visual Lighthouse scores were not produced. Build, lint, and unit tests were run locally.
