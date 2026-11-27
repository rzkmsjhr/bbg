import fs from 'node:fs';
import path from 'node:path';
import { z } from 'astro/zod';
import { modifyPageWithGemini, isGeminiConfigured, isAiCopilotEnabled } from '../../../lib/gemini';
import { pushHistorySnapshot } from '../../../lib/history';
import { defineJsonEndpoint, slugSchema } from '../../../lib/security/endpoint';
import { HttpError, json } from '../../../lib/security/http';

export const prerender = false;

export const { POST, ALL } = defineJsonEndpoint({
  name: 'gemini-prompt',
  enabled: isAiCopilotEnabled,
  // Each prompt is a paid LLM call: keep the per-IP budget tight.
  rateLimit: { limit: 10, windowMs: 60_000 },
  turnstile: true,
  schema: z.object({
    page: slugSchema.default('home'),
    prompt: z.string().trim().min(3).max(2000),
  }),
  async handler({ page, prompt }) {
    if (!isGeminiConfigured()) {
      throw new HttpError(503, 'The AI Copilot is not configured on this deployment.');
    }

    const pagePath = path.resolve(process.cwd(), 'src/content/pages', `${page}.json`);
    if (!fs.existsSync(pagePath)) throw new HttpError(404, `Page "${page}" was not found.`);

    const currentContent = JSON.parse(fs.readFileSync(pagePath, 'utf8'));
    const result = await modifyPageWithGemini({ currentContent, userPrompt: prompt });

    // Save to the multi-step history stack for unlimited Undo
    const historyCount = pushHistorySnapshot(page, currentContent, prompt);
    fs.writeFileSync(pagePath, JSON.stringify(result.page, null, 2), 'utf8');

    return json(200, {
      success: true,
      page,
      canUndo: true,
      historyCount,
      summary: result.summary,
      sections: result.page.sections?.map((s: { discriminant: string }) => s.discriminant),
    });
  },
});
