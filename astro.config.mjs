// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// Read .env (Node >= 20.12). Real environment variables take precedence.
try {
  process.loadEnvFile();
} catch {
  // no .env file
}
const copilotEnabled = ['true', '1'].includes(process.env.ENABLE_AI_COPILOT ?? '');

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

// https://astro.build/config
export default defineConfig({
  // Prerender everything by default. Routes that need a server
  // (/api/*, /keystatic) opt out with `export const prerender = false`.
  output: 'static',
  adapter: node({
    mode: 'standalone',
  }),
  integrations: [react(), keystatic(), contentRenderMode()],
  vite: {
    plugins: [tailwindcss()],
  },
});
