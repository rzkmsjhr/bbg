// @ts-check
import fs from 'node:fs';
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Read .env (Node >= 20.12). Real environment variables take precedence.
try {
  process.loadEnvFile();
} catch {
  // no .env file
}
const copilotEnabled = ['true', '1'].includes(process.env.ENABLE_AI_COPILOT ?? '');

// Public origin of the deployment, e.g. https://client.com. Used for canonical
// URLs, the sitemap, robots.txt, llms.txt and JSON-LD.
const siteUrl = process.env.SITE_URL?.trim() || undefined;
if (!siteUrl) {
  console.warn('[agency] SITE_URL is not set: canonical URLs fall back to localhost and no sitemap is generated.');
}

// Content pages built from src/content/pages/*.json.
const CONTENT_ROUTES = new Set(['src/pages/index.astro', 'src/pages/[...slug].astro']);

/**
 * Static by default. When ENABLE_AI_COPILOT is on (staging), render the content
 * pages on demand instead, so Copilot and Keystatic edits show without a rebuild.
 * @returns {import('astro').AstroIntegration}
 */
const contentRenderMode = () => ({
  name: 'agency:content-render-mode',
  hooks: {
    'astro:route:setup': ({ route }) => {
      if (copilotEnabled && CONTENT_ROUTES.has(route.component)) {
        route.prerender = false;
      }
    },
  },
});

/**
 * Redirects managed in Keystatic (Settings → Redirects), stored in
 * src/content/settings/redirects.json. Applied at build time.
 * @returns {Record<string, { status: 301 | 302 | 307 | 308; destination: string }>}
 */
function loadRedirects() {
  const file = new URL('./src/content/settings/redirects.json', import.meta.url);
  if (!fs.existsSync(file)) return {};
  /** @type {{ rules?: Array<{ from?: string; to?: string; permanent?: boolean }> }} */
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  /** @type {Record<string, { status: 301 | 302; destination: string }>} */
  const redirects = {};
  for (const rule of data.rules ?? []) {
    const from = rule.from?.trim();
    const to = rule.to?.trim();
    if (!from?.startsWith('/') || !to || from === to) {
      console.warn(`[agency] Skipping invalid redirect: ${JSON.stringify(rule)}`);
      continue;
    }
    redirects[from] = { status: rule.permanent === false ? 302 : 301, destination: to };
  }
  return redirects;
}

/**
 * Pages ticked "Hide from search engines" in Keystatic. They are left out of the sitemap.
 * @returns {Set<string>} URL paths such as "/thank-you"
 */
function loadNoindexPaths() {
  const dir = new URL('./src/content/pages/', import.meta.url);
  const paths = new Set();
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const page = JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
    if (page.seo?.noindex) {
      const slug = file.replace(/\.json$/, '');
      paths.add(slug === 'home' ? '/' : `/${slug}`);
    }
  }
  return paths;
}
const noindexPaths = loadNoindexPaths();

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  // Prerender everything by default. Routes that need a server
  // (/api/*, /keystatic) opt out with `export const prerender = false`.
  output: 'static',
  adapter: node({
    mode: 'standalone',
  }),
  redirects: loadRedirects(),
  integrations: [
    react(),
    keystatic(),
    contentRenderMode(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '') || '/';
        return !/^\/(keystatic|api)(\/|$)|^\/404$/.test(path) && !noindexPaths.has(path);
      },
    }),
  ],
  env: {
    // Typed, validated environment variables. Import them from 'astro:env/server'
    // or 'astro:env/client'. All are optional, and features switch off when unset.
    schema: {
      SITE_URL: envField.string({ context: 'server', access: 'public', optional: true, url: true }),
      SITE_ENV: envField.enum({
        context: 'server',
        access: 'public',
        optional: true,
        values: ['production', 'staging', 'development'],
      }),
      PUBLIC_GA_ID: envField.string({ context: 'client', access: 'public', optional: true, startsWith: 'G-' }),
      PUBLIC_COOKIEYES_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_GSC_VERIFICATION: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
