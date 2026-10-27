import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';

export const PLACEHOLDER_KEY = 'YOUR_GEMINI_API_KEY_HERE';

function readEnvFileValue(key: string): string | undefined {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf-8');
      const lines = content.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const k = trimmed.slice(0, eqIdx).trim();
          if (k === key) {
            let val = trimmed.slice(eqIdx + 1).trim();
            if (
              (val.startsWith('"') && val.endsWith('"')) ||
              (val.startsWith("'") && val.endsWith("'"))
            ) {
              val = val.slice(1, -1);
            }
            return val;
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function getGeminiApiKey(): string | undefined {
  let envKey: string | undefined;

  try {
    envKey = (import.meta as any).env?.GEMINI_API_KEY;
  } catch {
    // ignore
  }

  if (!envKey && typeof process !== 'undefined') {
    envKey = process.env?.GEMINI_API_KEY;
  }

  if (!envKey) {
    envKey = readEnvFileValue('GEMINI_API_KEY');
  }

  if (!envKey || envKey.trim() === '' || envKey.trim() === PLACEHOLDER_KEY) {
    return undefined;
  }
  return envKey.trim();
}

export function getGeminiModel(): string {
  let model: string | undefined;

  try {
    model = (import.meta as any).env?.GEMINI_MODEL;
  } catch {
    // ignore
  }

  if (!model && typeof process !== 'undefined') {
    model = process.env?.GEMINI_MODEL;
  }

  if (!model) {
    model = readEnvFileValue('GEMINI_MODEL');
  }

  return (model && model.trim()) || 'gemini-2.5-flash';
}

export function isGeminiConfigured(): boolean {
  return !!getGeminiApiKey();
}

export function isAiCopilotEnabled(): boolean {
  let flag: string | undefined;

  try {
    flag = (import.meta as any).env?.ENABLE_AI_COPILOT;
  } catch {}

  if (!flag && typeof process !== 'undefined') {
    flag = process.env?.ENABLE_AI_COPILOT;
  }

  if (!flag) {
    flag = readEnvFileValue('ENABLE_AI_COPILOT');
  }

  if (flag === 'true' || flag === '1') {
    return true;
  }

  // Fallback: always enabled in local dev mode
  try {
    if ((import.meta as any).env?.DEV) return true;
  } catch {}

  return false;
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured. Please open .env and replace "YOUR_GEMINI_API_KEY_HERE" with your actual key from https://aistudio.google.com/app/apikey'
    );
  }
  return new GoogleGenAI({ apiKey });
}

export const SYSTEM_PAGE_BUILDER_PROMPT = `
You are the AI Design Copilot for a high-end digital agency web platform built with Astro and Keystatic.
Your role is to understand user requests to change content, rearrange section layout or position, tweak messaging, or add/remove sections or cards.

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

export async function modifyPageWithGemini({
  currentContent,
  userPrompt,
  model,
}: {
  currentContent: Record<string, any>;
  userPrompt: string;
  model?: string;
}): Promise<{ page: Record<string, any>; summary: string }> {
  const client = getGeminiClient();
  const selectedModel = model || getGeminiModel();

  const prompt = `
CURRENT PAGE CONTENT (JSON):
${JSON.stringify(currentContent, null, 2)}

USER CHANGE REQUEST:
"${userPrompt}"

INSTRUCTIONS:
1. Apply the user's requested changes: update copy, change section layouts, reorder section positions, add or remove sections or items/cards as specified.
2. If the user asks to add a card to a section (e.g. caseStudies, services, features, etc.), add the item with all required fields matching the schema so the count matches what the user wants.
3. Maintain valid Keystatic schema for all sections.
4. Respond with a JSON object containing:
   - "page": The updated full page JSON object (with "title", "description", "sections").
   - "summary": A concise 1-3 bullet explanation of what layout, position, or content changes were made.
`;

  const response = await client.models.generateContent({
    model: selectedModel,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PAGE_BUILDER_PROMPT,
      responseMimeType: 'application/json',
    },
  });

  const responseText = response.text?.trim() || '{}';
  const parsed = JSON.parse(responseText);

  if (!parsed.page || !parsed.page.sections) {
    throw new Error('Gemini did not return the expected page structure.');
  }

  return {
    page: parsed.page,
    summary: parsed.summary || 'Updated page structure.',
  };
}

export async function generateNewPageWithGemini({
  userPrompt,
  title,
  slug,
  model,
}: {
  userPrompt: string;
  title: string;
  slug: string;
  model?: string;
}): Promise<Record<string, any>> {
  const client = getGeminiClient();
  const selectedModel = model || getGeminiModel();

  const prompt = `
Create a complete landing or marketing page for:
Title: "${title}"
Slug: "${slug}"
Specification: "${userPrompt}"

Generate realistic, high-craft agency blocks (e.g. hero, services or features, stats, testimonials, ctaBanner).
Ensure every section matches the Keystatic schema exactly.
`;

  const response = await client.models.generateContent({
    model: selectedModel,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PAGE_BUILDER_PROMPT,
      responseMimeType: 'application/json',
    },
  });

  const responseText = response.text?.trim() || '{}';
  const page = JSON.parse(responseText);

  return {
    title: page.title || title,
    description: page.description || '',
    sections: page.sections || [],
  };
}
