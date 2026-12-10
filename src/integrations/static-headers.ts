/**
 * Build step: writes security headers (with a per-page CSP script hash list) for every
 * prerendered HTML page into _headers.json. @astrojs/node serves them when
 * `staticHeaders: true` is set on the adapter.
 *
 * It also writes the same headers as a Cloudflare/Netlify `_headers` file into the
 * static output (dist/client/_headers), which Cloudflare Workers static assets read
 * (see wrangler.jsonc). On other hosts, convert _headers.json to the host's format
 * (`vercel.json` headers) or put the same headers on the reverse proxy.
 *
 * And it writes the Keystatic redirects (Settings → Redirects, loaded into Astro's
 * `redirects` in astro.config.mjs) as a `_redirects` file, so Cloudflare answers old
 * URLs with a real 301 instead of Astro's meta-refresh page.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { inlineScriptHashes, securityHeaders, thirdPartyFromEnv } from '../lib/security/headers';

interface HeaderEntry {
  pathname: string;
  headers: Array<{ key: string; value: string }>;
}

function walkHtml(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full, base));
    else if (entry.name.endsWith('.html')) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

/** "index.html" → "/", "contact/index.html" → "/contact/", "404.html" → "/404" */
function toPathname(file: string): string {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return '/' + file.slice(0, -'index.html'.length);
  return '/' + file.slice(0, -'.html'.length);
}

export default function staticSecurityHeaders(opts: { production: boolean; https: boolean }): AstroIntegration {
  let outDir: URL;
  let redirects: Record<string, string | { status?: number; destination: string }> = {};
  return {
    name: 'agency:static-security-headers',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
        redirects = config.redirects as typeof redirects;
      },
      'astro:build:done': ({ dir, logger }) => {
        const clientDir = fileURLToPath(dir);
        const files = walkHtml(clientDir);

        // The adapter matches entries loosely (`entry.pathname.includes(requestPath)`), so a
        // request can pick up another page's entry. Every page therefore gets the union of
        // all inline-script hashes in the build. That's still strict: only scripts this site
        // ships are allowed.
        const scriptHashes = [
          ...new Set(files.flatMap((file) => inlineScriptHashes(fs.readFileSync(path.join(clientDir, file), 'utf8')))),
        ];
        const values = securityHeaders({
          kind: 'page',
          scriptHashes,
          production: opts.production,
          https: opts.https,
          thirdParty: thirdPartyFromEnv(process.env),
        });
        const headers = Object.entries(values).map(([key, value]) => ({ key, value }));

        const entries: HeaderEntry[] = files
          .map((file) => ({ pathname: toPathname(file), headers }))
          .sort((a, b) => (a.pathname === '/' ? -1 : b.pathname === '/' ? 1 : a.pathname.localeCompare(b.pathname)));

        const file = new URL('_headers.json', outDir);
        fs.writeFileSync(file, JSON.stringify(entries, null, 2));
        logger.info(`Wrote security headers for ${entries.length} prerendered pages to ${fileURLToPath(file)}`);

        // Cloudflare / Netlify format. Every page gets the same headers (see above), so one
        // catch-all rule also covers the 404 page served for unknown paths. Hashed build
        // assets never change, so they are cached for a year.
        const lines = ['/*', ...headers.map(({ key, value }) => `  ${key}: ${value}`), ''];
        lines.push('/_astro/*', '  Cache-Control: public, max-age=31536000, immutable', '');
        fs.writeFileSync(path.join(clientDir, '_headers'), lines.join('\n'));

        // Both spellings of each old URL (with and without the trailing slash). Astro's
        // [...rest] and [param] patterns become Cloudflare's * / :splat and :param.
        const toCloudflare = (p: string) =>
          p.replace(/\[\.\.\.[^\]]+\]/g, '*').replace(/\[([^\]]+)\]/g, ':$1');
        const toTarget = (p: string) => p.replace(/\[\.\.\.[^\]]+\]/g, ':splat').replace(/\[([^\]]+)\]/g, ':$1');
        const rules = Object.entries(redirects).flatMap(([rawFrom, rule]) => {
          const from = toCloudflare(rawFrom);
          const to = toTarget(typeof rule === 'string' ? rule : rule.destination);
          const status = typeof rule === 'string' ? 301 : (rule.status ?? 301);
          const bare = from.length > 1 ? from.replace(/\/+$/, '') : from;
          const froms = bare === '/' || bare.endsWith('*') || /\.[a-z0-9]+$/i.test(bare) ? [bare] : [bare, `${bare}/`];
          return froms.map((f) => `${f} ${to} ${status}`);
        });
        fs.writeFileSync(path.join(clientDir, '_redirects'), rules.length ? `${rules.join('\n')}\n` : '');
        if (rules.length) logger.info(`Wrote ${rules.length} redirect rules to _redirects`);
      },
    },
  };
}
