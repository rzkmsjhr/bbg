/**
 * Cloudflare Turnstile server-side verification.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 *
 * Turnstile is on when TURNSTILE_SECRET_KEY is set. When it is not set (local dev),
 * verification is skipped so you don't need Cloudflare keys to work on the site.
 */
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { verifyTurnstileToken } from './turnstile-core';

export function isTurnstileEnabled(): boolean {
  return !!TURNSTILE_SECRET_KEY;
}

export async function verifyTurnstile(token: unknown, ip?: string): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY) return true;
  return verifyTurnstileToken(TURNSTILE_SECRET_KEY, token, ip);
}
