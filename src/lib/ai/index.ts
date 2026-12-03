/**
 * AI provider layer. Pick the provider with AI_PROVIDER=gemini|claude (default gemini).
 * Used by the Copilot API routes, the Copilot bar, and scripts/ai-assistant.mjs.
 */
import { claudeProvider } from './claude.ts';
import { readEnv } from './env.ts';
import { geminiProvider } from './gemini.ts';
import { assertValidSections, modifyPagePrompt, newPagePrompt, parseJsonReply, SYSTEM_PAGE_BUILDER_PROMPT, type Section } from './prompt.ts';
import type { AiProvider, AiProviderId } from './types.ts';

export { isAiCopilotEnabled } from './env.ts';
export type { AiProvider, AiProviderId } from './types.ts';

const PROVIDERS: Record<AiProviderId, AiProvider> = {
  gemini: geminiProvider,
  claude: claudeProvider,
};

export function getAiProvider(id?: string): AiProvider {
  const wanted = (id || readEnv('AI_PROVIDER') || 'gemini').toLowerCase();
  const provider = PROVIDERS[wanted as AiProviderId];
  if (!provider) throw new Error(`Unknown AI_PROVIDER "${wanted}". Use one of: ${Object.keys(PROVIDERS).join(', ')}.`);
  return provider;
}

export type PageContent = { title?: string; description?: string; sections: Section[]; [key: string]: unknown };

export async function modifyPage({
  currentContent,
  userPrompt,
  provider = getAiProvider(),
}: {
  currentContent: Record<string, unknown>;
  userPrompt: string;
  provider?: AiProvider;
}): Promise<{ page: PageContent; summary: string }> {
  const reply = await provider.generate({
    system: SYSTEM_PAGE_BUILDER_PROMPT,
    prompt: modifyPagePrompt(currentContent, userPrompt),
    json: true,
  });
  const parsed = parseJsonReply(reply);
  if (!parsed?.page || typeof parsed.page !== 'object') {
    throw new Error(`${provider.label} did not return the expected page structure.`);
  }
  assertValidSections(parsed.page.sections);

  // Keep fields the model doesn't know about (e.g. seo) if it dropped them.
  const page: PageContent = { ...currentContent, ...parsed.page };
  const summary = Array.isArray(parsed.summary) ? parsed.summary.join('\n') : String(parsed.summary || 'Updated page structure.');
  return { page, summary };
}

export async function generateNewPage({
  userPrompt,
  title,
  slug,
  provider = getAiProvider(),
}: {
  userPrompt: string;
  title: string;
  slug: string;
  provider?: AiProvider;
}): Promise<PageContent> {
  const reply = await provider.generate({
    system: SYSTEM_PAGE_BUILDER_PROMPT,
    prompt: newPagePrompt({ title, slug, userPrompt }),
    json: true,
  });
  const parsed = parseJsonReply(reply);
  const page = parsed?.page && typeof parsed.page === 'object' ? parsed.page : parsed;
  assertValidSections(page?.sections);
  return { title: page.title || title, description: page.description || '', sections: page.sections };
}

/** One tiny request to confirm the key and model work. */
export async function pingProvider(provider = getAiProvider()): Promise<string> {
  return provider.generate({ system: 'You are a health check.', prompt: 'Reply with the single word: pong', json: false });
}
