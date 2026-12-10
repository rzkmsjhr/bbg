import { existsSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

/**
 * The widest local copy of a resized image, for full-screen previews.
 *
 * Images copied from WordPress carry their size in the name (`villa-768x512.jpg`),
 * and the bigger sizes sit next to them in `public/` (`villa-1536x1024.jpg`). Returns
 * the original when it is there, else the widest size, else `src` unchanged. Runs at
 * build time; remote URLs and names without a size come back as they are.
 */
export function largestVariant(src: string): string {
  const match = src.match(/^(\/.+)-(\d+)x\d+(\.\w+)$/);
  if (!match) return src;
  const [, stem, , ext] = match;
  const publicDir = join(process.cwd(), 'public');

  try {
    if (existsSync(join(publicDir, `${stem}${ext}`))) return `${stem}${ext}`;
    const dir = posix.dirname(stem);
    const base = posix.basename(stem);
    const sized = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-(\\d+)x\\d+${ext.replace('.', '\\.')}$`);
    let best = src;
    let bestWidth = Number(match[2]);
    for (const name of readdirSync(join(publicDir, dir))) {
      const width = Number(name.match(sized)?.[1] ?? 0);
      if (width > bestWidth) {
        bestWidth = width;
        best = `${dir}/${name}`;
      }
    }
    return best;
  } catch {
    // No public/ folder (for example a server started outside the project): keep the original.
    return src;
  }
}
