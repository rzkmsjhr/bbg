import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { isAiCopilotEnabled } from '../../../lib/gemini';
import { popHistorySnapshot, getHistoryCount } from '../../../lib/history';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    if (!isAiCopilotEnabled()) {
      return new Response(
        JSON.stringify({ error: 'AI Copilot is disabled on this deployment.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json().catch(() => ({}));
    const pageSlug = body.page || 'home';

    const pagesDir = path.resolve(process.cwd(), 'src/content/pages');
    const pagePath = path.join(pagesDir, `${pageSlug}.json`);

    if (!fs.existsSync(pagePath)) {
      return new Response(
        JSON.stringify({ error: `Page "${pageSlug}" not found.` }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Pop the previous snapshot from the history stack
    const snapshot = popHistorySnapshot(pageSlug);

    if (!snapshot) {
      return new Response(
        JSON.stringify({ error: 'No previous versions available to undo.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Restore page to previous snapshot
    fs.writeFileSync(pagePath, JSON.stringify(snapshot.content, null, 2), 'utf8');

    return new Response(
      JSON.stringify({
        success: true,
        page: pageSlug,
        remaining: snapshot.remaining,
        revertedPrompt: snapshot.prompt,
        message: `Restored previous version! (${snapshot.remaining} previous step${
          snapshot.remaining === 1 ? '' : 's'
        } remaining)`,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('API undo error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
