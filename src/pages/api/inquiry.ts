/**
 * POST /api/inquiry on the Node server (dev, staging). Production on Cloudflare runs
 * the same logic in worker/index.ts. Shared code: src/lib/inquiry.ts.
 */
import { INQUIRY_FROM, INQUIRY_TO, INQUIRY_WEBHOOK_URL, RESEND_API_KEY } from 'astro:env/server';
import {
  FAILED_MESSAGE,
  NOT_CONNECTED_MESSAGE,
  deliverInquiry,
  inquirySchema,
  isDeliveryConfigured,
  isSpam,
} from '../../lib/inquiry';
import { defineJsonEndpoint } from '../../lib/security/endpoint';
import { HttpError, json } from '../../lib/security/http';
import { getSiteEnv } from '../../lib/site';

export const prerender = false;

const env = { RESEND_API_KEY, INQUIRY_TO, INQUIRY_FROM, INQUIRY_WEBHOOK_URL };

export const { POST, ALL } = defineJsonEndpoint({
  name: 'inquiry',
  schema: inquirySchema,
  rateLimit: { limit: 5, windowMs: 10 * 60_000 },
  turnstile: true,
  async handler(inquiry) {
    // Bots that fill the hidden field get a normal answer, so they don't retry.
    if (isSpam(inquiry)) return json(200, { ok: true });

    if (!isDeliveryConfigured(env)) {
      if (getSiteEnv() === 'development') {
        console.info('[inquiry] Delivery not configured; logged only:\n', inquiry);
        return json(200, { ok: true });
      }
      throw new HttpError(503, NOT_CONNECTED_MESSAGE);
    }

    try {
      await deliverInquiry(inquiry, env);
    } catch (err) {
      console.error('[inquiry] Delivery failed:', err);
      throw new HttpError(502, FAILED_MESSAGE);
    }
    return json(200, { ok: true });
  },
});
