# The Archive — implementation plan

## Existing workspace
`portfolio-website` contains only the supplied design references under `docs/design/`. Preserve them. There is no starter app or Git history in this folder, so create a fresh Vite + React + strict TypeScript application here and initialize Git to support the requested milestone commits.

## Milestones
1. Scaffold Vite/React/TypeScript, design tokens, local fonts, grain, layout shell, navigation, loader, Lenis, lint/format/test setup.
2. Add typed profile content, hero collage, and receipt-style About section.
3. Build reusable pinned FileStack with typed content, responsive scroll math, keyboard navigation, and reduced-motion behavior.
4. Add accessible project window, URL hash/back handling, and the Sandbox stack with UNINDEXED game entry.
5. Add Wall composer with writing/drawing, local persistence, seed notes, filtering/throttle, and optional Supabase wiring/schema.
6. Add contact badge and accessible HTML contact details; document that the source requested for the third-party Lanyard component was not included and provide static badge fallback.
7. Add persistent side quests, terminal, bug hunt, Konami mode, Snake, badge flip, and finale.
8. Polish responsive/reduced-motion behavior, metadata/SEO, README, deploy config, and run build/lint/tests if dependencies are available.

## Implementation notes
- Use the requested palette and archive material language; preserve asymmetric editorial composition and restrained motion.
- Every content stub is explicitly marked TODO in typed `src/content/*.ts` files.
- Lazy-load heavier interactive features where practical. Keep fallback behavior functional without Supabase credentials or WebGL.
- Commit each completed milestone when Git is available.
