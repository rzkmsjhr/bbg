# AI Coding Agent Instructions & Architecture Guide

## Project Overview
This repository is an agency standard starter for client websites using **Astro 5 (Node SSR)**, **Keystatic CMS (Git-backed)**, **Tailwind CSS v4**, and **Google Gemini AI Copilot**.

---

## Custom NPM Commands
Always use these standardized project scripts:

```bash
npm run dev                    # Start local development server (port 4321)
npm run build                  # Production build verification (@astrojs/node)
npm run preview                # Preview production build locally
npm run make:section <name>    # Scaffold a new modular section component + print schema integrations
npm run reset:blank            # Wipe agency demo content & reset to blank canvas
npm run ai:prompt "<prompt>"   # Prompt Gemini to reorder/modify content and layout
npm run ai:status              # Verify Gemini API key connection & active model
npm run ai:list                # List all pages and their active sections
```

---

## Core Architecture Rules for AI Agents

1. **Zero Database Architecture**:
   - Do NOT introduce or configure SQL/NoSQL databases (Prisma, Drizzle, PostgreSQL, SQLite).
   - Content is stored strictly as Git-backed JSON in `src/content/pages/*.json` and managed via Keystatic CMS at `/keystatic`.

2. **Section Component Contract**:
   - Modular section blocks live in `src/components/sections/`.
   - Each section block must be registered in three places:
     1. `keystatic.config.ts` (inside `sections: fields.blocks`)
     2. `src/components/SectionRenderer.astro` (mapped to its Astro component)
     3. `src/lib/gemini.ts` (so Gemini knows how to generate it)
   - To add a section, run: `npm run make:section <name>`.

3. **Keystatic Browser Safety**:
   - `keystatic.config.ts` is imported into client-side browser bundles for `/keystatic`.
   - Never reference bare `process.env` directly in `keystatic.config.ts`. Always use browser-safe guards (`typeof process !== 'undefined'`).

4. **Multi-Page AI Scoping & Undo Stack**:
   - Pages use `<Layout pageSlug="<slug>">`.
   - When Gemini modifies page content, full snapshots are pushed to `src/content/pages/.history/<slug>-history.json`.
   - The in-browser undo bar pops from this stack, providing unlimited multi-step undo.

5. **Staging vs. Production**:
   - `ENABLE_AI_COPILOT="false"` on production (hides AI bar and CMS links from live visitors).
   - `ENABLE_AI_COPILOT="true"` on staging and dev.

---

## Astro Documentation & Guides
- [Adding pages and dynamic routes](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Keystatic Documentation](https://keystatic.com/docs)
