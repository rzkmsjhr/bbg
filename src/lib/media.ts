/**
 * Photos uploaded through Keystatic (fields.image) are stored in src/assets/… and
 * saved as "/src/assets/…" paths. This maps such a path to Astro image metadata, so
 * <Photo> can serve resized WebP/AVIF. Plain /public paths and URLs pass through.
 */
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const assets = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
});

export type PhotoSource = ImageMetadata | string;

/** Image metadata for an uploaded asset, the path itself for anything else, undefined when empty. */
export function photoSource(path: string | null | undefined): PhotoSource | undefined {
  if (!path) return undefined;
  return assets[path]?.default ?? (path.startsWith('/src/') ? undefined : path);
}

/**
 * Social preview image (WhatsApp, Instagram, Facebook): a 1200x630 JPEG cut from an
 * uploaded asset, the format every app reads. Plain paths pass through.
 */
export async function socialImage(source: PhotoSource | undefined): Promise<string | undefined> {
  if (!source || typeof source === 'string') return source;
  const image = await getImage({ src: source, width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 82 });
  return image.src;
}
