import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { modifyPageWithGemini, isGeminiConfigured, isAiCopilotEnabled } from '../../../lib/gemini';
import { pushHistorySnapshot } from '../../../lib/history';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    // Only allow when AI Copilot is enabled (dev mode or staging with ENABLE_AI_COPILOT="true")
    if (!isAiCopilotEnabled()) {
      return new Response(
        JSON.stringify({ error: 'AI Copilot prompt API is disabled on this deployment.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!isGeminiConfigured()) {
      return new Response(
        JSON.stringify({
          error:
            'Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file with a key from https://aistudio.google.com/app/apikey',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const body = await request.json();
    const pageSlug = body.page || 'home';
    const userPrompt = body.prompt;

    if (!userPrompt || typeof userPrompt !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Please provide a valid "prompt" string.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const pagesDir = path.resolve(process.cwd(), 'src/content/pages');
    const pagePath = path.join(pagesDir, `${pageSlug}.json`);

    if (!fs.existsSync(pagePath)) {
      return new Response(
        JSON.stringify({ error: `Page "${pageSlug}" was not found.` }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const currentContent = JSON.parse(fs.readFileSync(pagePath, 'utf8'));
    const result = await modifyPageWithGemini({
      currentContent,
      userPrompt,
    });

    // Save to multi-step history stack for unlimited Undo
    const historyCount = pushHistorySnapshot(pageSlug, currentContent, userPrompt);

    // Write updated page
    fs.writeFileSync(pagePath, JSON.stringify(result.page, null, 2), 'utf8');

    return new Response(
      JSON.stringify({
        success: true,
        page: pageSlug,
        canUndo: true,
        historyCount,
        summary: result.summary,
        sections: result.page.sections?.map((s: any) => s.discriminant),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('API prompt error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
