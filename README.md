# Agency Standardization Framework: Astro + Keystatic + Gemini AI

A production-grade, standardized digital agency framework built with **Astro 5**, **Keystatic CMS**, **Tailwind CSS v4**, and **Google Gemini 2.5 AI Copilot**.

Engineered for rapid client delivery, zero database maintenance, drag-and-drop CMS management, and instant prompt-driven content and layout adaptation.

---

## Agency Documentation Index

| Guide | Description |
|---|---|
| [**AGENCY_STANDARDS.md**](file:///d:/RND/astro-keystatic/AGENCY_STANDARDS.md) | SOP for 30+ developers: Git branching, staging vs. production, client handoff, and multi-page rules. |
| [**START_FROM_SCRATCH.md**](file:///d:/RND/astro-keystatic/START_FROM_SCRATCH.md) | How to wipe the demo and build a new client project from scratch (`npm run reset:blank`). |
| [**GEMINI_PROMPTING_GUIDE.md**](file:///d:/RND/astro-keystatic/GEMINI_PROMPTING_GUIDE.md) | Comprehensive prompt reference, section schemas, and sample prompts for layouts and copywriting. |

---

## All NPM Scripts & Custom Commands

| Command | Purpose | Example / Notes |
|---|---|---|
| `npm run dev` | Starts local Astro dev server with hot reload | Runs on `http://localhost:4321` |
| `npm run build` | Builds production-ready SSR bundle | Fast compile (~1.8s) via `@astrojs/node` |
| `npm run preview` | Previews the compiled production build locally | Tests production SSR before deployment |
| `npm run make:section <name>` | **Scaffolds a new modular section** | Generates component + prints Keystatic, renderer & AI schemas |
| `npm run reset:blank` | **Wipes demo & resets to blank canvas** | Prepares clean boilerplate for a new client project |
| `npm run ai:prompt "<prompt>"` | Prompts Gemini to modify content & layouts | `npm run ai:prompt "Move stats above services"` |
| `npm run ai:status` | Validates Gemini API key connection & model | Checks `.env` key and displays current active model |
| `npm run ai:list` | Lists all pages and their active sections | Quick terminal overview of content structure |

---

## Quick Start (For Developers)

### 1. Configure Local Environment
Copy `.env.example` to `.env` and provide your Google Gemini API key:
```bash
cp .env.example .env
```
Add your free key from [Google AI Studio](https://aistudio.google.com/app/apikey):
```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"
GEMINI_MODEL="gemini-2.5-flash"
ENABLE_AI_COPILOT="true" # Enable in-browser AI widget on dev/staging
```

Verify your setup:
```bash
npm run ai:status
```

### 2. Start Dev Server
```bash
npm run dev
```
Open:
* **Website**: [http://localhost:4321](http://localhost:4321)
* **Keystatic Admin**: [http://localhost:4321/keystatic](http://localhost:4321/keystatic)

---

## The Modular Section Engine

All pages are assembled from modular section blocks stored as JSON in `src/content/pages/*.json`.

### Available Standard Blocks:
* `hero`: Split or centered hero banner with CTA buttons.
* `services`: Grid or stacked list of agency capabilities.
* `features`: 2/3-column card features with iconography.
* `stats`: Light, dark, or bordered metric callouts.
* `caseStudies`: Portfolio cards with tags, metrics, and case study links.
* `testimonials`: Client quotes with star ratings and author badges.
* `pricing`: Dynamic 2/3-column pricing tier cards.
* `ctaBanner`: High-conversion lead-gen banner.
* `richText`: Clean typography block for long-form content.

### Adding a New Custom Section:
Run the agency scaffolder:
```bash
npm run make:section faq
```
This automatically creates `src/components/sections/FaqSection.astro` and outputs the exact copy-paste snippets for:
1. `keystatic.config.ts` (CMS schema)
2. `src/components/SectionRenderer.astro` (Renderer switch case)
3. `src/lib/gemini.ts` (AI Copilot prompt schema)

---

## Gemini AI Copilot & Unlimited Undo

### 1. In-Browser Floating Widget
When `ENABLE_AI_COPILOT="true"`, a floating Copilot bar appears on the bottom-right of the screen.
* Enter natural language instructions (e.g. *"Change hero layout to centered and make services stacked"*).
* Click **Prompt Gemini** &rarr; the page updates and hot-reloads within 1-2 seconds.
* **Unlimited Multi-Step Undo**: Every prompt snapshot is saved to disk in `src/content/pages/.history/`. The bar dynamically displays `↶ Undo (3)`, `↶ Undo (2)`, `↶ Undo (1)` allowing complete rollback step-by-step.

### 2. Terminal CLI
You can also prompt from your terminal:
```bash
npm run ai:prompt "Move stats above services and rewrite copy for a dental clinic"
```

### 3. Multi-Page Scoping
The AI Copilot automatically scopes to whichever page is being viewed via the `pageSlug` prop in `Layout.astro`:
```astro
<Layout title="About Us" pageSlug="about">
  <!-- Modifying or undoing in the AI bar targets about.json -->
</Layout>
```

---

## Staging vs. Production Architecture

```
   [ Developers ]                           [ Clients & PMs ]
         |                                          |
  Local / feature/*                         Staging Site (staging.client.com)
  npm run dev                               - Visual Keystatic CMS (/keystatic)
                                            - In-Browser Gemini AI Copilot
                                            - ENABLE_AI_COPILOT="true"
                                            - Commits content to 'staging' branch
                                                    |
                                                    v
                                        [ Pull Request / Approval ]
                                                    |
                                                    v
                                        Production (client.com)
                                        - Zero CMS / AI scripts loaded
                                        - ENABLE_AI_COPILOT="false"
                                        - Edge-fast & 100/100 Web Vitals
```

---

## Instructions for AI Coding Agents

When an AI agent (Antigravity, Claude Code, Cursor, Copilot, Codex) works in this repository:

1. **Zero Database Assumption**: Never install SQLite, Prisma, Drizzle, or PostgreSQL. Content is strictly stored in `src/content/pages/*.json` and managed via Keystatic.
2. **Page Content Mutations**:
   - To alter page structure or copy programmatically, edit `src/content/pages/<slug>.json` directly or invoke `scripts/gemini-assistant.mjs`.
   - Never break the `discriminant` and `value` structure expected by `SectionRenderer.astro`.
3. **Adding Sections**:
   - Always run `npm run make:section <name>` or follow the 4-file contract:
     1. `src/components/sections/<Name>Section.astro`
     2. `keystatic.config.ts`
     3. `src/components/SectionRenderer.astro`
     4. `src/lib/gemini.ts`
4. **Browser-Safe Keystatic Config**:
   - `keystatic.config.ts` is imported in client-side bundles for `/keystatic`. Never reference bare `process.env` without safe guards (`typeof process !== 'undefined'`).
5. **Anti-Slop Craft Standards**:
   - Maintain purposeful typography, real contrast, concrete copy, and clean layout whitespace. Avoid generic AI placeholder clichés.
