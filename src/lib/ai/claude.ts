import Anthropic from '@anthropic-ai/sdk';
import { readEnv } from './env.ts';
import type { AiProvider } from './types.ts';

export const CLAUDE_PLACEHOLDER_KEY = 'YOUR_ANTHROPIC_API_KEY_HERE';
const DEFAULT_MODEL = 'claude-opus-5-5';
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'] as const;
type Effort = (typeof EFFORTS)[number];

function apiKey(): string | undefined {
  const key = readEnv('ANTHROPIC_API_KEY');
  return key && key !== CLAUDE_PLACEHOLDER_KEY ? key : undefined;
}

function effort(): Effort {
  const value = readEnv('CLAUDE_EFFORT') as Effort | undefined;
  return value && EFFORTS.includes(value) ? value : 'medium';
}

export const claudeProvider: AiProvider = {
  id: 'claude',
  label: 'Claude',
  keyEnv: 'ANTHROPIC_API_KEY',
  get model() {
    return readEnv('CLAUDE_MODEL') || DEFAULT_MODEL;
  },
  isConfigured: () => !!apiKey(),
  async generate({ system, prompt, json }) {
    const key = apiKey();
    if (!key) throw new Error('ANTHROPIC_API_KEY is not set. Get a key at https://platform.claude.com/settings/keys');

    const client = new Anthropic({ apiKey: key });
    // A full page of JSON can be long: stream so the request doesn't hit the HTTP timeout.
    const stream = client.beta.messages.stream({
      model: this.model,
      max_tokens: 64000,
      output_config: { effort: effort() },
      // If a safety classifier declines the request, the API retries it on a fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [
        {
          role: 'user',
          content: json ? `${prompt}\n\nReply with the JSON object only: no markdown fence, no commentary.` : prompt,
        },
      ],
    });

    let message;
    try {
      message = await stream.finalMessage();
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) throw new Error('Claude rejected ANTHROPIC_API_KEY.');
      if (error instanceof Anthropic.RateLimitError) throw new Error('Claude rate limit reached. Try again in a minute.');
      if (error instanceof Anthropic.APIError) throw new Error(`Claude API error ${error.status ?? ''}: ${error.message}`.trim());
      throw error;
    }

    if (message.stop_reason === 'refusal') {
      throw new Error(`Claude declined this request${message.stop_details?.category ? ` (${message.stop_details.category})` : ''}.`);
    }
    if (message.stop_reason === 'max_tokens') {
      throw new Error('Claude ran out of output tokens before finishing the page.');
    }

    return message.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('')
      .trim();
  },
};
