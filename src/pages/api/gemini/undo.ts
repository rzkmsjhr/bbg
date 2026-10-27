import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { isAiCopilotEnabled } from '../../../lib/gemini';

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
    const backupPath = path.join(pagesDir, `${pageSlug}.bak.json`);

    if (!fs.existsSync(backupPath)) {
      return new Response(
        JSON.stringify({ error: 'No previous version available to undo.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const backupContent = fs.readFileSync(backupPath, 'utf8');

    // Restore page
    fs.writeFileSync(pagePath, backupContent, 'utf8');

    // Remove backup file after undoing
    try {
      fs.unlinkSync(backupPath);
    } catch {}

    return new Response(
      JSON.stringify({
        success: true,
        page: pageSlug,
        message: 'Successfully restored previous version.',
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
