/**
 * Class helpers for components.
 *
 * - `cva()` (class-variance-authority) defines a component's variants in one place.
 * - `cn()` joins class values like Astro's `class:list`, then lets tailwind-merge drop
 *   conflicting utilities so the last one wins: `cn('px-6 bg-neutral-900', 'px-4')`
 *   → `bg-neutral-900 px-4`. That's what makes the `class` prop on atoms predictable.
 *
 * Both run while the page renders, on the real Tailwind names. The production class
 * renaming (src/integrations/obfuscate-classes.ts) runs on the finished HTML afterwards,
 * so it never interferes with merging.
 */
import { cx } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';

export { cva, type VariantProps } from 'class-variance-authority';

export function cn(...inputs: Parameters<typeof cx>): string {
  return twMerge(cx(inputs));
}
