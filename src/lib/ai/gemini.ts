import { GoogleGenAI } from '@google/genai';
import { readEnv } from './env.ts';
import type { AiProvider } from './types.ts';

export const GEMINI_PLACEHOLDER_KEY = 'YOUR_GEMINI_API_KEY_HERE';
const DEFAULT_MODEL = 'gemini-2.5-flash';

function apiKey(): string | undefined {
  const key = readEnv('GEMINI_API_KEY');
  return key && key !== GEMINI_PLACEHOLDER_KEY ? key : undefined;
}

export const geminiProvider: AiProvider = {
  id: 'gemini',
  label: 'Gemini',
  keyEnv: 'GEMINI_API_KEY',
  get model() {
    return readEnv('GEMINI_MODEL') || DEFAULT_MODEL;
  },
  isConfigured: () => !!apiKey(),
  async generate({ system, prompt, json }) {
    const key = apiKey();
    if (!key) throw new Error('GEMINI_API_KEY is not set. Get a key at https://aistudio.google.com/app/apikey');

    const client = new GoogleGenAI({ apiKey: key });
    const response = await client.models.generateContent({
      model: this.model,
      contents: prompt,
      config: {
        systemInstruction: system,
        ...(json ? { responseMimeType: 'application/json' } : {}),
      },
    });
    return response.text?.trim() || '';
  },
};
