/**
 * The CMS entry point, registered at the exact CMS_PATH by the `agency:cms-gate`
 * integration in astro.config.mjs. Sets the gate cookie and sends the editor to /keystatic.
 */
import type { APIRoute } from 'astro';
import { CMS_GATE_COOKIE, CMS_GATE_MAX_AGE, cmsGateToken, cmsMode, cmsSecretPath } from '../lib/security/cms';

export const prerender = false;

export const GET: APIRoute = (ctx) => {
  // Runtime check too: the route exists only if CMS_PATH was set at build time,
  // but the server's runtime env must agree before the gate opens.
  if (cmsMode() !== 'gated' || ctx.url.pathname.replace(/\/+$/, '') !== cmsSecretPath()) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  ctx.cookies.set(CMS_GATE_COOKIE, cmsGateToken(), {
    path: '/',
    httpOnly: true,
    secure: ctx.url.protocol === 'https:',
    sameSite: 'lax', // must survive the top-level redirect back from GitHub OAuth
    maxAge: CMS_GATE_MAX_AGE,
  });
  return new Response(null, {
    status: 302,
    headers: { Location: '/keystatic', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  });
};
