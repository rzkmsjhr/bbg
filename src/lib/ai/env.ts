/**
 * Env reading shared by the AI layer. Works in three runtimes:
 * Astro/Vite (import.meta.env), the Node server (process.env), and the CLI scripts
 * (plain Node, which also reads .env from the project root).
 */
import fs from 'node:fs';
import path from 'node:path';

let envFileCache: Record<string, string> | undefined;

function envFile(): Record<string, string> {
  if (envFileCache) return envFileCache;
  envFileCache = {};
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) return envFileCache;
    for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      envFileCache[trimmed.slice(0, eq).trim()] = val;
    }
  } catch {
    // no readable .env: fall through to empty
  }
  return envFileCache;
}

/** First non-empty value from import.meta.env, process.env, then the .env file. */
export function readEnv(key: string): string | undefined {
  let value: string | undefined;
  try {
    value = (import.meta as any).env?.[key];
  } catch {
    // not running under Vite
  }
  if (!value && typeof process !== 'undefined') value = process.env?.[key];
  if (!value) value = envFile()[key];
  const trimmed = typeof value === 'string' ? value.trim() : undefined;
  return trimmed || undefined;
}

function isDev(): boolean {
  try {
    return !!(import.meta as any).env?.DEV;
  } catch {
    return false;
  }
}

/** Copilot bar, AI endpoints and CMS links. Always on in the dev server. */
export function isAiCopilotEnabled(): boolean {
  const flag = readEnv('ENABLE_AI_COPILOT');
  if (flag === 'true' || flag === '1') return true;
  return isDev();
}
