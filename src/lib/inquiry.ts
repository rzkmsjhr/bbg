/**
 * The inquiry form's server side, shared by two runtimes:
 *   - src/pages/api/inquiry.ts   (Astro on Node: dev and staging), via defineJsonEndpoint()
 *   - worker/index.ts            (Cloudflare Worker: production on Cloudflare)
 * so it must not import anything from `astro:*`.
 *
 * A qualified inquiry (the brief) says what the person wants (buy, build, invest)
 * and their rough budget. Both are required. Delivery goes to whatever is
 * configured: an email through Resend, a webhook (CRM, Zapier, Make, Google Sheets),
 * or both. See docs/INQUIRIES.md.
 */
import { z } from 'astro/zod';

export const INTEREST_VALUES = ['buy', 'build', 'invest'] as const;
export type Interest = (typeof INTEREST_VALUES)[number];

const text = (max: number) => z.string().trim().max(max);


/** The request body. Strict: unknown fields are rejected by the endpoint wrappers. */
export const inquirySchema = z.object({
  interest: z.enum(INTEREST_VALUES),
  budget: text(80).min(1),
  name: text(120).min(1),
  email: z.email().max(200),
  phone: text(40).optional(),
  message: text(3000).optional(),
  /** Project name when the form sits on a project page. */
  project: text(120).optional(),
  /** Page the form was sent from, and the campaign it came from (utm_* or referrer). */
  page: text(300).optional(),
  source: text(300).optional(),
  /** Honeypot: hidden from people. Anything in it means a bot. */
  website: z.string().max(300).optional(),
});

export type Inquiry = z.infer<typeof inquirySchema>;

export interface InquiryEnv {
  RESEND_API_KEY?: string;
  /** Comma-separated recipients, e.g. "sales@balibuildersgroup.com". */
  INQUIRY_TO?: string;
  /** Verified sender in Resend, e.g. "BBG Website <website@balibuildersgroup.com>". */
  INQUIRY_FROM?: string;
  /** Optional: POST the inquiry as JSON to a CRM or automation. */
  INQUIRY_WEBHOOK_URL?: string;
}

export const isSpam = (inquiry: Inquiry) => !!inquiry.website;

export const isDeliveryConfigured = (env: InquiryEnv) =>
  !!((env.RESEND_API_KEY && env.INQUIRY_TO && env.INQUIRY_FROM) || env.INQUIRY_WEBHOOK_URL);

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

const INTEREST_LABEL: Record<Interest, string> = { buy: 'Buy', build: 'Build', invest: 'Invest' };

export function inquirySubject(inquiry: Inquiry): string {
  const parts = [INTEREST_LABEL[inquiry.interest], inquiry.budget, inquiry.project].filter(Boolean).map((p) => oneLine(p!));
  return `New inquiry: ${parts.join(' · ')} (${oneLine(inquiry.name)})`;
}

/** Plain text, so nothing a visitor types can become markup in the email. */
export function inquiryText(inquiry: Inquiry): string {
  const rows: Array<[string, string | undefined]> = [
    ['Interest', INTEREST_LABEL[inquiry.interest]],
    ['Budget', inquiry.budget],
    ['Project', inquiry.project],
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Phone / WhatsApp', inquiry.phone],
    ['Sent from', inquiry.page],
    ['Source', inquiry.source],
  ];
  const head = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${oneLine(v!)}`)
    .join('\n');
  return `${head}\n\nMessage:\n${inquiry.message || '(none)'}\n`;
}

async function sendEmail(inquiry: Inquiry, env: InquiryEnv): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.INQUIRY_FROM,
      to: env.INQUIRY_TO!.split(',').map((s) => s.trim()).filter(Boolean),
      reply_to: inquiry.email,
      subject: inquirySubject(inquiry),
      text: inquiryText(inquiry),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function sendWebhook(inquiry: Inquiry, env: InquiryEnv): Promise<void> {
  const { website: _honeypot, ...data } = inquiry;
  const res = await fetch(env.INQUIRY_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, subject: inquirySubject(inquiry), receivedAt: new Date().toISOString() }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Inquiry webhook responded ${res.status}`);
}

/**
 * Sends the inquiry to every configured destination. Throws if any of them fails,
 * so the visitor is told to use WhatsApp instead of believing it arrived.
 */
export async function deliverInquiry(inquiry: Inquiry, env: InquiryEnv): Promise<void> {
  const jobs: Promise<void>[] = [];
  if (env.RESEND_API_KEY && env.INQUIRY_TO && env.INQUIRY_FROM) jobs.push(sendEmail(inquiry, env));
  if (env.INQUIRY_WEBHOOK_URL) jobs.push(sendWebhook(inquiry, env));
  await Promise.all(jobs);
}

/** Shown when the form can't deliver: WhatsApp is the fast alternative (the brief). */
export const NOT_CONNECTED_MESSAGE = 'Our form is not connected yet. Please message us on WhatsApp and we will reply there.';
export const FAILED_MESSAGE = 'Your message could not be sent. Please try again, or message us on WhatsApp.';
