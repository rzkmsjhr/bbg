/**
 * The page-builder prompt shared by every AI provider. This is the one place that
 * describes the section schemas to the model: when you add a section, add it here
 * (rule 2 in AGENTS.md).
 */

export const SECTION_TYPES = [
  'hero',
  'services',
  'features',
  'stats',
  'caseStudies',
  'testimonials',
  'pricing',
  'ctaBanner',
  'richText',
] as const;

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

Pages may also carry other top-level fields (for example "seo"). Keep them unchanged unless the user asks to change them.

Each section block in "sections" must have the exact structure:
{
  "discriminant": string, // One of: ${SECTION_TYPES.map((t) => `"${t}"`).join(' | ')}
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

export function modifyPagePrompt(currentContent: unknown, userPrompt: string): string {
  return `
CURRENT PAGE CONTENT (JSON):
${JSON.stringify(currentContent, null, 2)}

USER CHANGE REQUEST:
${JSON.stringify(userPrompt)}

INSTRUCTIONS:
1. Apply the user's requested changes: update copy, change section layouts, reorder section positions, add or remove sections or items/cards as specified.
2. If the user asks to add a card to a section (e.g. caseStudies, services, features, etc.), add the item with all required fields matching the schema so the count matches what the user wants.
3. Maintain valid Keystatic schema for all sections.
4. Respond with a JSON object containing:
   - "page": The updated full page JSON object (with "title", "description", "sections").
   - "summary": A concise 1-3 bullet explanation of what layout, position, or content changes were made.
`;
}

export function newPagePrompt({ title, slug, userPrompt }: { title: string; slug: string; userPrompt: string }): string {
  return `
Create a complete landing or marketing page for:
Title: ${JSON.stringify(title)}
Slug: ${JSON.stringify(slug)}
Specification: ${JSON.stringify(userPrompt)}

Generate realistic, high-craft agency blocks (e.g. hero, services or features, stats, testimonials, ctaBanner).
Ensure every section matches the Keystatic schema exactly.
Respond with a JSON object: { "title": string, "description": string, "sections": [...] }
`;
}

/**
 * Parse a model reply as JSON. Tolerates a markdown fence or a sentence around the
 * object, since only Gemini has a hard JSON response mode.
 */
export function parseJsonReply(text: string): any {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error('The AI reply was not valid JSON.');
  }
}

export type Section = { discriminant: string; value: Record<string, unknown> };

/** Reject replies that would break SectionRenderer before they are written to disk. */
export function assertValidSections(sections: unknown): asserts sections is Section[] {
  if (!Array.isArray(sections)) throw new Error('The AI reply has no "sections" array.');
  for (const [i, section] of sections.entries()) {
    const s = section as Partial<Section>;
    if (!s || typeof s !== 'object' || !SECTION_TYPES.includes(s.discriminant as any)) {
      throw new Error(`Section ${i + 1} has an unknown type "${s?.discriminant}".`);
    }
    if (!s.value || typeof s.value !== 'object' || Array.isArray(s.value)) {
      throw new Error(`Section ${i + 1} (${s.discriminant}) has no "value" object.`);
    }
  }
}
