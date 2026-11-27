/**
 * Low-level HTTP helpers for API routes: JSON responses, safe body parsing,
 * same-origin checks, and client IP lookup.
 */

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    /** Safe to show to the client. Never put internal details here. */
    public readonly publicMessage: string,
    public readonly headers: Record<string, string> = {}
  ) {
    super(publicMessage);
  }
}

export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

/**
 * Reads a JSON body with a hard size cap. It rejects non-JSON content types,
 * a declared Content-Length over the cap, and bodies that exceed the cap while streaming.
 */
export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const type = request.headers.get('content-type') ?? '';
  if (!type.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > maxBytes) throw new HttpError(413, 'Request body is too large.');

  if (!request.body) throw new HttpError(400, 'Request body is required.');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'Request body is too large.');
    }
    chunks.push(value);
  }

  const text = new TextDecoder().decode(Buffer.concat(chunks));
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'Request body is not valid JSON.');
  }
}

/**
 * CSRF protection for JSON APIs. Browsers always send Origin on cross-origin POSTs,
 * so the request is allowed only if Origin matches this site's own origin (or SITE_URL
 * behind a proxy). Requests with no Origin header are allowed only when
 * Sec-Fetch-Site says "same-origin". Otherwise (e.g. curl) they are rejected.
 */
export function assertSameOrigin(request: Request, requestUrl: URL, site: URL | undefined): void {
  const origin = request.headers.get('origin');
  const allowed = new Set([requestUrl.origin]);
  if (site) allowed.add(site.origin);

  if (origin) {
    if (!allowed.has(origin)) throw new HttpError(403, 'Cross-origin request blocked.');
    return;
  }
  if (request.headers.get('sec-fetch-site') !== 'same-origin') {
    throw new HttpError(403, 'Cross-origin request blocked.');
  }
}

/**
 * Client IP for rate limiting. Astro's clientAddress is the socket address. Behind
 * a reverse proxy (Nginx, Cloudflare, a load balancer) set TRUST_PROXY=true so the
 * first X-Forwarded-For entry is used instead. Never trust that header without a proxy.
 */
export function clientIp(request: Request, clientAddress: string | undefined): string {
  if (process.env.TRUST_PROXY === 'true') {
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
    const cf = request.headers.get('cf-connecting-ip');
    if (cf) return cf;
  }
  return clientAddress || 'unknown';
}
