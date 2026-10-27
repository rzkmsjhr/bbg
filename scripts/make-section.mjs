#!/usr/bin/env node

/**
 * ==============================================================================
 * Agency Section Scaffolder (CLI)
 * ==============================================================================
 * Usage:
 *   npm run make:section <name>
 *   node scripts/make-section.mjs team
 *   node scripts/make-section.mjs faq
 *   node scripts/make-section.mjs logoCloud
 * ==============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';

const rawArg = process.argv[2];

if (!rawArg) {
  console.log(`
\x1b[33mAgency Section Scaffolder\x1b[0m
Usage:
  npm run make:section <name>

Examples:
  npm run make:section faq
  npm run make:section team
  npm run make:section logoCloud
  npm run make:section timeline
`);
  process.exit(1);
}

// Convert input to standardized formats
// e.g. "logo-cloud" or "logoCloud" or "LogoCloud" -> base = "logoCloud", Pascal = "LogoCloud", kebab = "logo-cloud"
const cleanName = rawArg.replace(/[^a-zA-Z0-9_-]/g, '');
const words = cleanName.split(/[-_]+|(?=[A-Z])/).map((w) => w.toLowerCase()).filter(Boolean);

const camelName = words.map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1))).join('');
const pascalName = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const humanLabel = words.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const componentFileName = `${pascalName}Section.astro`;
const componentPath = path.resolve(process.cwd(), 'src/components/sections', componentFileName);

if (fs.existsSync(componentPath)) {
  console.error(`\x1b[31mError: Section component already exists at ${componentPath}\x1b[0m`);
  process.exit(1);
}

// Generate boilerplate Astro component
const componentTemplate = `---
interface Props {
  badge?: string;
  title?: string;
  subtitle?: string;
  items?: Array<{
    title: string;
    description: string;
  }>;
}

const {
  badge = '${humanLabel}',
  title = 'Engineered for Performance and Craft',
  subtitle = 'Discover how our team crafts bespoke solutions tailored to modern digital demands.',
  items = [
    {
      title: 'First Key Capability',
      description: 'Clear, high-impact description explaining the exact value delivered to the client.',
    },
    {
      title: 'Second Key Capability',
      description: 'Concrete details and deliverables without unnecessary agency buzzwords.',
    },
    {
      title: 'Third Key Capability',
      description: 'Scalable architecture ready for enterprise deployment.',
    },
  ],
} = Astro.props;
---

<section class="py-20 md:py-28 bg-white text-slate-900 border-t border-slate-100">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="max-w-3xl mb-14">
      {badge && (
        <span class="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-4">
          {badge}
        </span>
      )}
      <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-4">
        {title}
      </h2>
      {subtitle && (
        <p class="text-lg text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>

    {items && items.length > 0 && (
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((item, index) => (
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200/60 hover:border-slate-300 transition-all">
            <span class="text-xs font-mono font-bold text-indigo-500 mb-3 block">
              0{index + 1}
            </span>
            <h3 class="text-lg font-bold text-slate-900 mb-2">
              {item.title}
            </h3>
            <p class="text-sm text-slate-600 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    )}
  </div>
</section>
`;

fs.writeFileSync(componentPath, componentTemplate, 'utf8');

console.log(`
\x1b[32m✔ Created component:\x1b[0m src/components/sections/${componentFileName}

\x1b[36mNext steps to complete registration across the agency framework:\x1b[0m

\x1b[1m1. Add block schema to keystatic.config.ts (inside sections: fields.blocks):\x1b[0m
--------------------------------------------------------------------------------
${camelName}: {
  label: '${humanLabel} Section',
  schema: fields.object({
    badge: fields.text({ label: 'Badge', defaultValue: '${humanLabel}' }),
    title: fields.text({ label: 'Title', defaultValue: '${humanLabel} Overview' }),
    subtitle: fields.text({ label: 'Subtitle', multiline: true }),
    items: fields.array(
      fields.object({
        title: fields.text({ label: 'Title' }),
        description: fields.text({ label: 'Description', multiline: true }),
      }),
      {
        label: 'Items',
        itemLabel: (props) => props.fields.title.value || 'Item',
      }
    ),
  }),
},

\x1b[1m2. Register in src/components/SectionRenderer.astro:\x1b[0m
--------------------------------------------------------------------------------
import ${pascalName}Section from './sections/${pascalName}Section.astro';

// Inside switch(section.discriminant):
case '${camelName}':
  return <${pascalName}Section {...section.value} />;

\x1b[1m3. Add to src/lib/gemini.ts (so Gemini Copilot knows how to prompt it):\x1b[0m
--------------------------------------------------------------------------------
- ${camelName}: { badge?, title, subtitle?, items: [{ title, description }] }
`);
