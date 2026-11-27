/**
 * T15: production build step that renames Tailwind classes to short names, e.g.
 * `md:grid-cols-3` → `b7`, in the built HTML and CSS.
 *
 * It runs in `astro:build:done`, so the dev server keeps readable class names. Classes
 * built dynamically (class:list, CMS values) are already plain strings in the
 * prerendered HTML, so they are renamed like any other class.
 *
 * A class is renamed only if it is (1) used in a class attribute, (2) styled by a
 * class selector in our CSS, and (3) not mentioned in any script. That keeps hooks for
 * third-party scripts (`cf-turnstile`) and classes toggled from JS working. Script
 * contents are never changed, so CSP script hashes stay valid.
 *
 * Only safe when every page that uses Tailwind is prerendered: HTML rendered on
 * request would still carry the original names. The integration checks this and
 * skips itself otherwise (e.g. staging builds with ENABLE_AI_COPILOT=true).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

const SCRIPT_OR_STYLE = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
const CLASS_ATTR = /(\sclass=)(?:"([^"]*)"|'([^']*)')/gi;
// In CSS: skip strings and url(...); capture class selectors. A dot after a digit is a number (2.5rem).
const CSS_TOKENS = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\))|(?<![0-9])\.((?:[A-Za-z0-9_-]|\\[0-9a-fA-F]{1,6} ?|\\[^0-9a-fA-F])+)/g;

function walk(dir: string, ext: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

function cssUnescape(name: string): string {
  return name.replace(/\\([0-9a-fA-F]{1,6}) ?|\\(.)/g, (_, hex, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));
}

/** Rewrite class selectors in a stylesheet. `rename` returns undefined to keep a class. */
function rewriteCss(css: string, rename: (cls: string) => string | undefined): string {
  return css.replace(CSS_TOKENS, (match, skipped, escaped) => {
    if (skipped) return match;
    const next = rename(cssUnescape(escaped));
    return next ? `.${next}` : match;
  });
}

function cssClasses(css: string): Set<string> {
  const found = new Set<string>();
  rewriteCss(css, (cls) => {
    found.add(cls);
    return undefined;
  });
  return found;
}

/** Split HTML into markup, which we may edit, and <script>/<style> blocks. */
function eachPart(html: string, onMarkup: (s: string) => string, onStyle: (css: string) => string, onScript: (js: string) => void): string {
  let out = '';
  let last = 0;
  for (const m of html.matchAll(SCRIPT_OR_STYLE)) {
    out += onMarkup(html.slice(last, m.index));
    const [whole, tag, attrs, body] = m;
    if (tag.toLowerCase() === 'style') {
      out += `<${tag}${attrs}>${onStyle(body)}</${tag}>`;
    } else {
      // JSON-LD and other data blocks never touch the DOM, so their words can't be class hooks.
      if (!/type=["']?application\/(ld\+)?json/i.test(attrs)) onScript(body);
      out += whole;
    }
    last = m.index! + whole.length;
  }
  return out + onMarkup(html.slice(last));
}

function* shortNames(): Generator<string> {
  const first = 'abcdefghijklmnopqrstuvwxyz';
  const rest = first + '0123456789';
  for (let len = 1; ; len++) {
    const idx = new Array(len).fill(0);
    while (true) {
      yield first[idx[0]] + idx.slice(1).map((i) => rest[i]).join('');
      let pos = len - 1;
      while (pos >= 0) {
        idx[pos]++;
        if (idx[pos] < (pos === 0 ? first.length : rest.length)) break;
        idx[pos] = 0;
        pos--;
      }
      if (pos < 0) break;
    }
  }
}

export default function obfuscateClasses(opts: { enabled: boolean }): AstroIntegration {
  let onDemandPages: string[] = [];
  let outDir: URL;

  return {
    name: 'agency:obfuscate-classes',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
      },
      'astro:routes:resolved': ({ routes }) => {
        onDemandPages = routes
          .filter((r) => r.type === 'page' && r.origin !== 'internal' && !r.isPrerendered && !r.pattern.startsWith('/keystatic'))
          .map((r) => r.pattern);
      },
      'astro:build:done': ({ dir, logger }) => {
        if (!opts.enabled) return;
        if (onDemandPages.length) {
          logger.warn(`Skipped: these pages render on request and would keep the original class names: ${onDemandPages.join(', ')}`);
          return;
        }

        const clientDir = fileURLToPath(dir);
        const htmlFiles = walk(clientDir, '.html');
        const cssFiles = walk(clientDir, '.css');
        const html = new Map(htmlFiles.map((f) => [f, fs.readFileSync(f, 'utf8')]));
        const css = new Map(cssFiles.map((f) => [f, fs.readFileSync(f, 'utf8')]));

        // 1. Collect: classes used in markup (with counts), classes styled in CSS, words in scripts.
        const used = new Map<string, number>();
        const styled = new Set<string>();
        const scriptWords = new Set<string>();
        const collectCss = (text: string) => cssClasses(text).forEach((c) => styled.add(c));
        css.forEach(collectCss);
        for (const page of html.values()) {
          eachPart(
            page,
            (markup) => {
              for (const m of markup.matchAll(CLASS_ATTR)) {
                for (const cls of (m[2] ?? m[3]).split(/\s+/).filter(Boolean)) used.set(cls, (used.get(cls) ?? 0) + 1);
              }
              return markup;
            },
            (style) => (collectCss(style), style),
            (js) => js.split(/[^\w:\/\[\]\.\-!%#()]+/).forEach((w) => scriptWords.add(w)),
          );
        }

        // 2. Map: most-used classes get the shortest names. Never reuse an existing class name.
        const taken = new Set([...used.keys(), ...styled]);
        const candidates = [...used.entries()]
          .filter(([cls]) => styled.has(cls) && !scriptWords.has(cls))
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        const map = new Map<string, string>();
        const names = shortNames();
        for (const [cls] of candidates) {
          let name = names.next().value!;
          while (taken.has(name)) name = names.next().value!;
          map.set(cls, name);
        }
        const rename = (cls: string) => map.get(cls);

        // 3. Rewrite.
        let before = 0;
        let after = 0;
        for (const [file, text] of css) {
          const next = rewriteCss(text, rename);
          before += text.length;
          after += next.length;
          fs.writeFileSync(file, next);
        }
        for (const [file, page] of html) {
          const next = eachPart(
            page,
            (markup) =>
              markup.replace(CLASS_ATTR, (_, pre, dq: string | undefined, sq: string | undefined) => {
                const quote = dq !== undefined ? '"' : "'";
                const value = (dq ?? sq ?? '').replace(/\S+/g, (c) => map.get(c) ?? c);
                return `${pre}${quote}${value}${quote}`;
              }),
            (style) => rewriteCss(style, rename),
            () => {},
          );
          before += page.length;
          after += next.length;
          fs.writeFileSync(file, next);
        }

        // Kept out of the public client dir: handy for debugging a renamed class.
        fs.writeFileSync(new URL('class-map.json', outDir), JSON.stringify(Object.fromEntries(map), null, 2));
        const kept = [...used.keys()].filter((c) => !map.has(c));
        logger.info(
          `Renamed ${map.size} classes in ${htmlFiles.length} HTML and ${cssFiles.length} CSS files ` +
            `(${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB). Kept ${kept.length}: ${kept.slice(0, 12).join(' ')}${kept.length > 12 ? ' …' : ''}`,
        );
      },
    },
  };
}
