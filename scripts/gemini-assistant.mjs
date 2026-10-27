#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Simple .env loader
function loadEnv() {
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

const PLACEHOLDER_KEY = 'YOUR_GEMINI_API_KEY_HERE';
const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function checkApiKey() {
  if (!apiKey || apiKey.trim() === '' || apiKey.trim() === PLACEHOLDER_KEY) {
    console.error('\n\x1b[31m[!] Gemini API Key Missing or Unconfigured.\x1b[0m');
    console.error('Please open .env in your editor and replace YOUR_GEMINI_API_KEY_HERE with your key:');
    console.error('  1. Get a key at: \x1b[36mhttps://aistudio.google.com/app/apikey\x1b[0m');
    console.error('  2. Put it in .env: GEMINI_API_KEY="AIzaSy..."\n');
    process.exit(1);
  }
}

const SYSTEM_PAGE_BUILDER_PROMPT = `
You are the AI Design Copilot for a high-end digital agency web platform built with Astro and Keystatic.
Your role is to understand user requests to change content, rearrange section layout or position, tweak messaging, or add/remove sections.

THE KEYSTATIC SCHEMA ARCHITECTURE:
A page is a JSON object with:
{
  "title": string,
  "description": string,
  "sections": Array<SectionBlock>
}

Each section block in "sections" must have the exact structure:
{
  "discriminant": string, // One of: "hero" | "services" | "features" | "stats" | "caseStudies" | "testimonials" | "pricing" | "ctaBanner" | "richText"
  "value": { ... } // Matching fields for that discriminant
}

SECTION TYPES AND SCHEMAS:
1. hero:
   {
     "kicker": string,
     "title": string,
     "highlightWord": string,
     "subtitle": string,
     "layout": "split-right" | "split-left" | "centered" | "minimal",
     "badgeText": string,
     "primaryCtaText": string,
     "primaryCtaLink": string,
     "secondaryCtaText": string,
     "secondaryCtaLink": string,
     "featuredMetricNumber": string,
     "featuredMetricLabel": string
   }

2. services:
   {
     "tagline": string,
     "heading": string,
     "description": string,
     "layout": "grid-3" | "grid-2" | "stacked",
     "items": [
       { "title": string, "summary": string, "tag": string, "deliverables": string }
     ]
   }

3. features:
   {
     "tagline": string,
     "heading": string,
     "description": string,
     "columns": "2" | "3" | "4",
     "items": [
       { "title": string, "description": string, "badge": string }
     ]
   }

4. stats:
   {
     "heading": string,
     "subtitle": string,
     "layout": "dark" | "bordered" | "clean",
     "items": [
       { "value": string, "label": string, "detail": string }
     ]
   }

5. caseStudies:
   {
     "tagline": string,
     "heading": string,
     "subtitle": string,
     "items": [
       { "client": string, "title": string, "category": string, "outcome": string, "link": string }
     ]
   }

6. testimonials:
   {
     "tagline": string,
     "heading": string,
     "items": [
       { "quote": string, "author": string, "role": string, "company": string }
     ]
   }

7. pricing:
   {
     "tagline": string,
     "heading": string,
     "subtitle": string,
     "layout": "auto" | "grid-3" | "inline-compact" | "grid-2",
     "items": [
       {
         "name": string,
         "price": string,
         "period": string,
         "description": string,
         "isPopular": boolean,
         "featuresList": string,
         "ctaLabel": string,
         "ctaLink": string
       }
     ]
   }

8. ctaBanner:
   {
     "heading": string,
     "subtitle": string,
     "primaryCtaText": string,
     "primaryCtaLink": string,
     "secondaryCtaText": string,
     "secondaryCtaLink": string,
     "position": "dark-panel" | "centered" | "split"
   }

9. richText:
   {
     "title": string,
     "body": string,
     "layoutWidth": "prose" | "wide" | "full"
   }

QUALITY AND COPYWRITING RULES (ANTI-SLOP):
- Never use generic AI buzzwords: avoid "unlock", "elevate", "delve", "testament", "seamless", "cutting-edge", "game-changer", "revolutionary".
- Make copy punchy, direct, concrete, and grounded in real business outcomes.
- If re-ordering or moving positions, preserve existing good copy while adjusting the array order as requested.
- Return ONLY valid JSON with no markdown backticks or commentary so it can be written directly to the filesystem.
`;

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
\x1b[1m\x1b[34mStandard Agency Framework - Gemini AI Copilot\x1b[0m
Easily prompt Gemini to modify page content, section positions, and layouts.

\x1b[1mUsage:\x1b[0m
  node scripts/gemini-assistant.mjs "Your instruction here"
  npm run ai:prompt "Move testimonials above pricing and make hero layout centered"

\x1b[1mOptions:\x1b[0m
  --page=<slug>        Specify which page to modify (defaults to 'home')
  --list               List all existing pages
  --status             Verify Gemini API connection and model availability
  --new="<slug>"       Create a brand new page with prompt instructions
  --title="<Title>"    Title for new page (used with --new)

\x1b[1mExamples:\x1b[0m
  npm run ai:prompt "Make hero split-right, rewrite headline for a fintech consultancy"
  npm run ai:prompt "Move CTA section to the top below hero, change stats layout to dark"
  npm run ai:prompt --page=about "Add an agency history rich text section and 3 core features"
    `);
    process.exit(0);
  }

  const pagesDir = path.join(rootDir, 'src', 'content', 'pages');

  if (args.includes('--list')) {
    if (!fs.existsSync(pagesDir)) {
      console.log('No pages directory found.');
      return;
    }
    const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.json'));
    console.log('\n\x1b[1mAvailable Pages:\x1b[0m');
    for (const f of files) {
      const slug = f.replace('.json', '');
      const data = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'));
      console.log(`- \x1b[32m${slug}\x1b[0m (${data.title || 'Untitled'}) [${data.sections?.length || 0} sections]`);
    }
    console.log('');
    return;
  }

  if (args.includes('--status')) {
    checkApiKey();
    console.log('\x1b[33mConnecting to Google Gemini API...\x1b[0m');
    try {
      const client = new GoogleGenAI({ apiKey });
      const test = await client.models.generateContent({
        model: modelName,
        contents: 'Ping: reply with pong only',
      });
      console.log(`\x1b[32m[✓] Successfully connected to Gemini! Model: ${modelName}\x1b[0m`);
      console.log(`Response: ${test.text?.trim()}`);
    } catch (err) {
      console.error('\x1b[31m[!] Gemini Connection Failed:\x1b[0m', err.message);
    }
    return;
  }

  checkApiKey();

  // Extract flags
  let targetSlug = 'home';
  let isNew = false;
  let newTitle = '';
  const promptParts = [];

  for (const arg of args) {
    if (arg.startsWith('--page=')) {
      targetSlug = arg.slice(7);
    } else if (arg.startsWith('--new=')) {
      isNew = true;
      targetSlug = arg.slice(6);
    } else if (arg.startsWith('--title=')) {
      newTitle = arg.slice(8);
    } else if (!arg.startsWith('--')) {
      promptParts.push(arg);
    }
  }

  const userPrompt = promptParts.join(' ').trim();
  if (!userPrompt) {
    console.error('\x1b[31mPlease provide a prompt instruction for Gemini.\x1b[0m');
    process.exit(1);
  }

  const pagePath = path.join(pagesDir, `${targetSlug}.json`);
  const client = new GoogleGenAI({ apiKey });

  if (isNew) {
    console.log(`\n\x1b[34m[Gemini]\x1b[0m Generating new page '\x1b[32m${targetSlug}\x1b[0m' with model \x1b[33m${modelName}\x1b[0m...`);
    const prompt = `
Create a complete landing or marketing page for:
Title: "${newTitle || targetSlug}"
Slug: "${targetSlug}"
User Specification: "${userPrompt}"

Generate realistic, high-craft agency blocks (e.g. hero, services or features, stats, testimonials, ctaBanner).
Ensure every section matches the Keystatic schema exactly.
Respond with JSON only:
{
  "title": string,
  "description": string,
  "sections": [...]
}
    `;

    try {
      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_PAGE_BUILDER_PROMPT,
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      if (!fs.existsSync(pagesDir)) {
        fs.mkdirSync(pagesDir, { recursive: true });
      }
      fs.writeFileSync(pagePath, JSON.stringify(parsed, null, 2), 'utf8');
      console.log(`\x1b[32m[✓] Successfully created page: ${pagePath}\x1b[0m`);
      console.log(`Sections created: ${parsed.sections?.map((s) => s.discriminant).join(' -> ')}`);
    } catch (err) {
      console.error('\x1b[31mError generating page:\x1b[0m', err.message);
    }
    return;
  }

  // Modifying existing page
  if (!fs.existsSync(pagePath)) {
    console.error(`\x1b[31mPage file not found: ${pagePath}\x1b[0m`);
    console.error('Use --list to see existing pages, or --new to create one.');
    process.exit(1);
  }

  const currentContent = JSON.parse(fs.readFileSync(pagePath, 'utf8'));
  console.log(`\n\x1b[34m[Gemini]\x1b[0m Reading '\x1b[32m${targetSlug}\x1b[0m' (${currentContent.sections?.length || 0} sections)...`);
  console.log(`Current section flow: ${currentContent.sections?.map((s) => s.discriminant).join(' -> ')}`);
  console.log(`Applying instruction: "\x1b[1m${userPrompt}\x1b[0m"`);

  const prompt = `
CURRENT PAGE CONTENT (JSON):
${JSON.stringify(currentContent, null, 2)}

USER CHANGE REQUEST:
"${userPrompt}"

INSTRUCTIONS:
1. Apply the user's requested changes: update copy, change section layouts, reorder section positions, add or remove sections as specified.
2. Maintain valid Keystatic schema for all sections.
3. Respond with a JSON object containing:
   - "page": The updated full page JSON object (with "title", "description", "sections").
   - "summary": A concise 1-3 bullet explanation of what layout, position, or content changes were made.
`;

  try {
    const response = await client.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PAGE_BUILDER_PROMPT,
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    if (!parsed.page || !parsed.page.sections) {
      throw new Error('Unexpected JSON structure returned from Gemini.');
    }

    // Backup previous content
    const backupPath = `${pagePath}.bak`;
    fs.writeFileSync(backupPath, JSON.stringify(currentContent, null, 2), 'utf8');

    // Write updated content
    fs.writeFileSync(pagePath, JSON.stringify(parsed.page, null, 2), 'utf8');

    console.log(`\n\x1b[32m[✓] Page '${targetSlug}' successfully updated!\x1b[0m`);
    console.log(`\x1b[1mNew section order:\x1b[0m ${parsed.page.sections.map((s) => s.discriminant).join(' -> ')}`);
    console.log(`\x1b[36mChange Summary:\x1b[0m\n${parsed.summary || 'Content updated.'}`);
    console.log(`(Backup saved to ${path.basename(backupPath)})`);
  } catch (err) {
    console.error('\x1b[31mError updating page with Gemini:\x1b[0m', err.message);
  }
}

main().catch(console.error);
