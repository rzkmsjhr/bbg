import fs from 'node:fs';
import path from 'node:path';
import { z } from 'astro/zod';
import { isAiCopilotEnabled } from '../../../lib/gemini';
import { popHistorySnapshot } from '../../../lib/history';
import { defineJsonEndpoint, slugSchema } from '../../../lib/security/endpoint';
import { HttpError, json } from '../../../lib/security/http';

export const prerender = false;

export const { POST, ALL } = defineJsonEndpoint({
  name: 'gemini-undo',
  enabled: isAiCopilotEnabled,
  rateLimit: { limit: 30, windowMs: 60_000 },
  schema: z.object({
    page: slugSchema.default('home'),
  }),
  async handler({ page }) {
    const pagePath = path.resolve(process.cwd(), 'src/content/pages', `${page}.json`);
    if (!fs.existsSync(pagePath)) throw new HttpError(404, `Page "${page}" was not found.`);

    const snapshot = popHistorySnapshot(page);
    if (!snapshot) throw new HttpError(404, 'No previous versions available to undo.');

    fs.writeFileSync(pagePath, JSON.stringify(snapshot.content, null, 2), 'utf8');

    return json(200, {
      success: true,
      page,
      remaining: snapshot.remaining,
      revertedPrompt: snapshot.prompt,
      message: `Restored previous version! (${snapshot.remaining} previous step${snapshot.remaining === 1 ? '' : 's'} remaining)`,
    });
  },
});
