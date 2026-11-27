import type { APIRoute } from 'astro';
import { isIndexable } from '../lib/site';

export const prerender = true;

/**
 * Production: allow everything except the CMS and the API, and point to the sitemap.
 * Staging and dev: disallow everything, so preview deployments never get indexed.
 */
export const GET: APIRoute = ({ site }) => {
  const lines = isIndexable()
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /keystatic',
        'Disallow: /api/',
        '',
        ...(site ? [`Sitemap: ${new URL('sitemap-index.xml', site).href}`] : []),
      ]
    : ['User-agent: *', 'Disallow: /'];

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
