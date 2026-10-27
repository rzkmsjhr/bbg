# Agency Standardization Framework: Astro + Keystatic + Gemini AI

A production-grade, standardized digital agency framework built with **Astro 5**, **Keystatic CMS**, **Tailwind CSS v4**, and **Google Gemini 2.5 AI Copilot**.

Engineered for rapid client delivery, zero database maintenance, drag-and-drop CMS management, and instant prompt-driven content and layout adaptation.

---

## Key Highlights

- **Astro 5 Architecture**: Ultra-fast island architecture with server & static capabilities and 100/100 Core Web Vitals targets.
- **Git-Backed Keystatic CMS**: Local and visual CMS mounted at `/keystatic` with zero database dependencies. All content is stored directly in repository JSON files.
- **Block-Based Modular Page Engine**: Modular section system (`hero`, `services`, `features`, `stats`, `caseStudies`, `testimonials`, `pricing`, `ctaBanner`, `richText`) rendered dynamically.
- **Gemini AI Copilot Integration**: Official `@google/genai` integration with:
  - `.env` placeholder for your Gemini API key.
  - Interactive terminal CLI: `npm run ai:prompt "..."`.
  - In-browser floating AI Copilot widget with instant live reload.
  - REST endpoint: `POST /api/gemini/prompt`.
- **Anti-Slop Craft Standards**: Purposeful typography, balanced contrast, concrete copywriting, and strict elimination of generic AI fluff.

> 💡 **Agency Standards & Developer Onboarding**
> - Read [AGENCY_STANDARDS.md](file:///d:/RND/astro-keystatic/AGENCY_STANDARDS.md) for team Git branching, client handoff, and multi-page conventions.
> - Read [START_FROM_SCRATCH.md](file:///d:/RND/astro-keystatic/START_FROM_SCRATCH.md) to wipe the demo and start a blank client project (`npm run reset:blank`).
> - Use `npm run make:section <name>` to scaffold new modular blocks with zero boilerplate.

---

## Quick Start

### 1. Configure Your Gemini Key

Open `.env` and replace the placeholder with your free key from [Google AI Studio](https://aistudio.google.com/app/apikey):

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"
GEMINI_MODEL="gemini-2.5-flash"
```

Verify the key connection:
```bash
npm run ai:status
```

### 2. Start the Development Server

Following our agency rules, run:
```bash
npm run dev
```

Visit:
- **Website**: [http://localhost:4321](http://localhost:4321)
- **Keystatic CMS Admin**: [http://localhost:4321/keystatic](http://localhost:4321/keystatic)

---

## Modifying Layout, Position & Content with AI

Whenever you finish a client site or want to adapt content for a new project, use simple natural language prompts:

```bash
# Reorder sections
npm run ai:prompt "Move stats above services and make hero layout centered"

# Switch layout styles
npm run ai:prompt "Change services to stacked list with deliverables, and change stats to dark"

# Rewrite copy for a specific niche
npm run ai:prompt "Rewrite the home page for a high-end fintech cybersecurity consultancy"

# Create a new page
node scripts/gemini-assistant.mjs --new="careers" --title="Join Our Team" "Agency careers page with open engineering roles, perks, and application CTA"
```

For complete instructions, block schemas, and prompt examples, see [GEMINI_PROMPTING_GUIDE.md](file:///d:/RND/astro-keystatic/GEMINI_PROMPTING_GUIDE.md).

---

## Project Structure

```
├── .env                       # Local environment variables (with Gemini placeholder)
├── .env.example               # Committed template
├── keystatic.config.ts        # Keystatic collections & singletons schema
├── GEMINI_PROMPTING_GUIDE.md  # Detailed prompting guide
├── scripts/
│   └── gemini-assistant.mjs   # CLI tool for AI content & layout prompts
└── src/
    ├── components/            # Astro components & section blocks
    ├── content/               # Git-backed JSON content
    ├── lib/                   # Keystatic reader & Gemini SDK helpers
    └── pages/                 # Routing & API endpoints
```

---

## Production Build

```bash
npm run build
npm run preview
```
Deploy to Node.js, Vercel, Netlify, Cloudflare, or Docker with zero configuration changes.
