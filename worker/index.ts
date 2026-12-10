/**
 * Cloudflare Worker for production. Static files in dist/client are served by
 * Cloudflare before this script runs (wrangler.jsonc), so it only sees requests
 * that match no file: POST /api/inquiry, and anything else falls through to the
 * static assets (which answer with the 404 page).
 *
 * Same checks as defineJsonEndpoint() on Node: same origin, rate limit (per Worker
 * instance), size cap, strict schema, optional Turnstile, generic errors.
 * Secrets are set in the Cloudflare dashboard (docs/INQUIRIES.md).
 */
import {
  FAILED_MESSAGE,
  NOT_CONNECTED_MESSAGE,
  deliverInquiry,
  inquirySchema,
  isDeliveryConfigured,
  isSpam,
  type InquiryEnv,
} from '../src/lib/inquiry';
import { HttpError, assertSameOrigin, json, readJsonBody } from '../src/lib/security/http';
import { rateLimit } from '../src/lib/security/rate-limit';
import { verifyTurnstileToken } from '../src/lib/security/turnstile-core';
import { z } from 'astro/zod';

interface Env extends InquiryEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  TURNSTILE_SECRET_KEY?: string;
  SITE_URL?: string;
}

const bodySchema = inquirySchema.extend({ turnstileToken: z.string().max(2048).optional() }).strict();

async function handleInquiry(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';

  try {
    const site = env.SITE_URL ? new URL(env.SITE_URL) : undefined;
    assertSameOrigin(request, new URL(request.url), site);

    const limit = rateLimit(`inquiry:${ip}`, { limit: 5, windowMs: 10 * 60_000 });
    if (!limit.ok) throw new HttpError(429, 'Too many requests. Please slow down.', { 'Retry-After': String(limit.retryAfter) });

    const parsed = bodySchema.safeParse(await readJsonBody(request, 16 * 1024));
    if (!parsed.success) throw new HttpError(400, 'Please check the form and try again.');
    const { turnstileToken, ...inquiry } = parsed.data;

    if (env.TURNSTILE_SECRET_KEY && !(await verifyTurnstileToken(env.TURNSTILE_SECRET_KEY, turnstileToken, ip))) {
      throw new HttpError(403, 'Human verification failed. Please try again.');
    }
    if (isSpam(inquiry)) return json(200, { ok: true });
    if (!isDeliveryConfigured(env)) throw new HttpError(503, NOT_CONNECTED_MESSAGE);

    try {
      await deliverInquiry(inquiry, env);
    } catch (err) {
      console.error('[inquiry] Delivery failed:', err);
      throw new HttpError(502, FAILED_MESSAGE);
    }
    return json(200, { ok: true });
  } catch (err) {
    if (err instanceof HttpError) return json(err.status, { error: err.publicMessage }, err.headers);
    console.error('[inquiry]', err);
    return json(500, { error: 'Something went wrong. Please try again.' });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/inquiry' || pathname === '/api/inquiry/') return handleInquiry(request, env);
    return env.ASSETS.fetch(request);
  },
};
