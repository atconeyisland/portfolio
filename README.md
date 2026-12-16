# Anvi Trivedi — Portfolio

A recruiter-first portfolio with an editorial archive visual language. The opening leads with the candidate and selected work; optional field notes hold a few small interactions for visitors who want to explore.

## Run locally

1. Use Node.js 20.19+ or 22.12+.
2. Run `npm install` and `npm run dev`.
3. Update `src/content/profile.ts` with the public email, LinkedIn URL, résumé path, availability, location, and any preferred wording before publishing.
4. Review project facts in `src/content/projects.ts`; add verified role, team, timeline, and repository links where available.
5. Set the production domain in the sitemap and crawler configuration when the final domain is known.

## Structure

- `src/content/`: profile and project copy.
- `src/components/WorkShelf.tsx`: fast-scan project index.
- `src/components/ProjectWindow.tsx`: accessible project detail dialog.
- `src/components/FieldNotes.tsx`: color, constellation, memory, and crossword interactions.
- `src/components/Contact.tsx`: direct contact links and optional Snake detour.
- `src/styles.css`: responsive layout, paper-and-ink palette, and motion styling.

The email, LinkedIn, résumé, location, education, and availability fields are intentionally blank until the owner supplies the details to publish. The current page only links to the verified GitHub profile and the Indic NMT repository. The project outcomes are included only where a source provides them. No canonical URL or sitemap is configured yet because the final domain is unknown.

## Build

Run `npm run build` to type-check and create the production bundle.
