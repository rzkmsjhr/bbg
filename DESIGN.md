# Design Standard

The design rules for every site built from this starter. The tokens are defined in `src/styles/global.css` (`@theme`), and the components that apply them live in `src/components/`. If this document and the code disagree, fix one of them so they match again.

---

## 1. Principles

1. **Tokens only.** Every color and font comes from a token. The default Tailwind palette is switched off, so `bg-slate-900` or `text-indigo-600` generate no CSS.
2. **Compose, don't restyle.** Sections are assembled from atoms and molecules. If a section needs a button or heading style that doesn't exist yet, add a variant to the atom. Don't hand-write the classes in the section.
3. **Semantics before looks.** Heading level (`as`) and visual size (`size`) are separate props. Pick the level from the document outline and the size from the design.
4. **Concrete over generic.** Real copy, real contrast, deliberate whitespace. No lorem ipsum or placeholder buzzwords in shipped content.

---

## 2. Tokens

### Color

| Scale | Utility prefix | Default | Use for |
|---|---|---|---|
| Neutral | `neutral-50` to `neutral-950` | Tailwind slate | Text, surfaces, borders, dark panels |
| Brand | `brand-50` to `brand-950` | Tailwind indigo | Accents, highlighted words, featured states, links on dark |
| Success | `success-*` | Tailwind emerald | Status dots, positive states |
| Warning | `warning-*` | Tailwind amber | Warnings, "action needed" notices |
| Danger | `danger-*` | Tailwind rose | Errors, destructive states |
| Base | `white`, `black` | | Pure surfaces |

`transparent` and `current` always work.

**Roles.** Use these shades by default so pages stay consistent:

| Role | Light surface | Dark surface (`neutral-900`) |
|---|---|---|
| Heading text | `neutral-900` | `white` |
| Body text | `neutral-600` (muted) / `neutral-700` | `neutral-300` / `neutral-400` |
| Subtle text, labels | `neutral-500` / `neutral-400` | `neutral-400` / `neutral-500` |
| Surface | `white`, `neutral-50` | `neutral-900`, `neutral-800` |
| Border | `neutral-200` (`/80` for section dividers) | `neutral-800` |
| Accent | `brand-600` | `brand-400` |

**Re-theming a client project.** Replace the `--color-brand-*` values in `global.css` with the client's brand scale (generate 50–950 from the main brand color). Change `--color-neutral-*` only if the brand calls for a warmer or cooler grey. Components need no edits.

**Contrast.** Body text has to reach WCAG AA (4.5:1). On white, `neutral-500` is the lightest shade allowed for text. `neutral-400` on white is below AA, so keep it for non-essential decoration. Known gap: the demo index numbers ("01") and the `LabeledValue` labels use `neutral-400`. Switch them to `neutral-500` when a client needs strict AA.

### Typography

| Token | Value | Use |
|---|---|---|
| `font-sans` | Plus Jakarta Sans → system UI | Everything (set on `<body>`) |
| `font-mono` | JetBrains Mono → system mono | Numbers, indexes, technical labels, code |

Fonts load from Google Fonts in `src/layouts/Layout.astro`. To change a font, update both the `<link>` there and the token.

### Type scale

The `Heading` atom (`src/components/atoms/Heading.astro`) provides these sizes:

| `size` | Classes | Typical use |
|---|---|---|
| `display` | `text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1]` | Hero H1 |
| `2xl` | `text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight` | Minimal hero H1, dark CTA panel |
| `xl` | `text-3xl sm:text-4xl font-extrabold` | Section H2 (default) |
| `lg` | `text-2xl sm:text-3xl font-extrabold` | Compact section H2 (stats, split CTA, rich text) |
| `md` | `text-xl font-bold` | Card H3 (services) |
| `sm` | `text-lg font-bold leading-snug` | Card H3 (case studies, pricing) |
| `xs` | `text-base font-bold` | Small card H3 (features) |

All heading sizes use `tracking-tight` where they are extrabold.

The `Text` atom provides body sizes: `lead` (`text-lg`, the intro under a section heading), `body` (`text-base`), `sm` (cards), and `xs` (meta). Its tones are `muted` (default, `neutral-600`), `default`, `subtle`, `inverse`, and `inverse-muted`.

### Spacing, layout, shape

| Thing | Standard |
|---|---|
| Page width | `Container`: `max-w-7xl` (page) · `max-w-5xl` (wide) · `max-w-3xl` (prose) |
| Gutters | `px-4 sm:px-6 lg:px-8`, from `Container` only |
| Section rhythm | `Section`: `py-16` (md) · `py-20` (lg, default) · `py-20 lg:py-28` (xl, hero) |
| Section header → content | `mb-14` |
| Grid gaps | `gap-8` for card grids, `gap-6` for dense grids |
| Radius | `rounded-lg` buttons · `rounded-xl` cards · `rounded-2xl` feature cards and panels · `rounded-3xl` hero-scale panels · `rounded-full` pills, dots, avatars |
| Shadow | `shadow-xs` resting cards · `shadow-md` hover lift · `shadow-xl` dark panels |
| Section divider | `border-b border-neutral-200/80`, applied by `Section` |

### Breakpoints

These are Tailwind's defaults: `sm` 640px · `md` 768px · `lg` 1024px · `xl` 1280px. Design mobile-first. Grids collapse to one column below `md` (or `sm` for stats).

---

## 3. Component architecture (atomic design)

```
src/components/
├── atoms/        Single-purpose primitives. No data fetching, no other components except atoms.
├── molecules/    Small combinations of atoms with one job (a card, a section header, a CTA pair).
├── organisms/    Site chrome built from molecules and atoms (Header, Footer, AiAssistantBar).
├── sections/     Page-level CMS blocks rendered by SectionRenderer. Built from all of the above.
└── SectionRenderer.astro   Maps Keystatic block discriminants to sections.
```

**Import direction.** A level may only import from levels below it:
`atoms ← molecules ← organisms / sections ← layouts / pages`. An atom never imports a molecule, and a molecule never imports a section.

**What goes where:**

| If it… | It is a… |
|---|---|
| Renders one HTML element with variants (button, heading, badge, dot) | Atom |
| Groups 2+ atoms into a reusable unit with its own props (card, stat, section header) | Molecule |
| Is site chrome that appears on every page or fetches site-wide data | Organism |
| Is a Keystatic block a page is built from | Section |

### Inventory

| Atom | Purpose |
|---|---|
| `Button` | CTA link. Variants: `primary`, `secondary`, `inverse`, `inverse-muted`, `brand`, `link`. Sizes: `sm`, `md`. `block` gives full width. |
| `Heading` | `as` (any element, default `h2`) × `size` (see type scale) × `tone` (`default`, `inverse`, `inherit`). |
| `Text` | Body copy. `as` (any element, default `p`) × `size` × `tone`. |
| `Eyebrow` | Uppercase kicker above a heading. Always a `<p>`. |
| `Badge` | `tag`, `label`, `status` (with dot), `brand`. |
| `StatusDot` | Decorative status dot (`success`, `warning`, `danger`), optional ring. |
| `LogoMark` | Square monogram. Replace with the client's SVG logo. |
| `Container` | Width plus gutters. |
| `Section` | Section shell: tone (`default`, `muted`, `inverse`), spacing, divider, container. |
| `Prose` | Typography for CMS-generated HTML (blog post bodies), built on `@tailwindcss/typography`. `size` (`lg`, `base`) × `tone` (`default`, `inverse`). Its colors come from the `prose-tokens` utility in `global.css`, so re-theming the tokens re-themes posts. Adjust the look with `prose-*:` modifiers in the atom, not custom CSS. |

| Molecule | Purpose |
|---|---|
| `SectionHeader` | Eyebrow, heading, and description. Renders nothing when all are empty. |
| `CtaGroup` | Primary and secondary buttons. `tone="dark"` switches to the inverse variants. |
| `Card` | Panel. `outline`, `muted`, `inverse` × padding × radius, plus `interactive` hover. |
| `StatItem` | Big value, label, and detail. |
| `LabeledValue` | Small uppercase label above a value ("Scope", "Key Outcome"). |
| `Brand` | Logo mark plus site name. |
| `PostCard` | Blog teaser, the whole card is one link. `featured` for the wide version, `as` for the heading level. |
| `PostMeta` | Date · reading time · author line. |

Organisms: `Header`, `Footer`, `AiAssistantBar`, `SeoHead`, `Analytics`, and `BlogIndex` (category filters, featured post, and post grid for `/blog/` and its category pages).

### Typography: `Heading`, `Text`, `Eyebrow`

There's no single MUI-style `Typography` component on purpose. Picking `Heading` says "this is a heading", and its level is always explicit. Both atoms are polymorphic, so look and element are independent:

| You want | Write |
|---|---|
| An H2 that looks smaller | `<Heading as="h2" size="lg">` |
| H2 styling on something that isn't a heading (a metric, a price) | `<Heading as="span" size="xl">` or `as="p"` |
| Body styling on another element | `<Text as="li">`, `<Text as="time" datetime="…">`, `<Text as="a" href="…">`, `<Text as="label" for="…">` |
| The styling on an element you render yourself | `class={headingVariants({ size: 'xl' })}` or `textVariants(…)`, both exported from the atoms |

`as` accepts any HTML element, and the element's own attributes are typed and passed through (`href` on `as="time"` is a type error).

### Variants (`cva`) and class merging (`cn`)

Variants are defined with [`cva`](https://cva.style) and classes are joined with `cn()`, both from `src/lib/cn.ts`:

```astro
---
import { cn, cva, type VariantProps } from '../../lib/cn';

export const badgeVariants = cva('inline-flex items-center', {
  variants: { variant: { tag: '…', brand: '…' } },
  defaultVariants: { variant: 'tag' },
});

interface Props extends VariantProps<typeof badgeVariants> { class?: string }
const { variant, class: className } = Astro.props;
---
<span class={cn(badgeVariants({ variant }), className)}><slot /></span>
```

- One `cva()` per component, exported as `<name>Variants`, so the variant names double as the prop types. Use `compoundVariants` when a class depends on two props (a hover style only on interactive cards, a ring color per tone).
- Astro hoists `export` statements out of the frontmatter. Anything an exported `cva()` refers to must be exported too, or the build fails with "x is not defined".
- `cn()` runs [tailwind-merge](https://github.com/dcastil/tailwind-merge), so of two conflicting utilities the later one wins: `cn('px-6 bg-neutral-900', 'px-4')` gives `bg-neutral-900 px-4`.

### Class overrides

Atoms and molecules accept a `class` prop, merged last with `cn()`, so a conflicting class in it wins over the variant. Still use it for **layout only**: margin, width, grid placement, order, and responsive size bumps such as `sm:text-xl`. If you find yourself overriding a background, padding, or radius, add a variant or prop instead.

---

## 4. Heading rules (SEO and accessibility)

1. **Exactly one `<h1>` per page.** On CMS pages it comes from the first hero section. Pages without a hero need their own H1.
2. **No skipped levels.** H1 → H2 (section) → H3 (card). Never jump to H4.
3. **Chrome is not content.** Header, footer, newsletter, and widget titles are **not** headings. Use `<p>` (for example `Eyebrow` or a styled `<p>`) so they stay out of the outline. The footer column titles follow this rule.
4. **Kickers, taglines, and badges are never headings.** Use `Eyebrow` or `Badge`.
5. **Don't repeat the H1 as an H2** directly below it. Use `Text size="lead"` for an intro under the H1.
6. **Metric values** (`99.8%`) are `<p>`, not headings.

---

## 5. Accessibility

- Decorative elements (status dots, check marks, avatar initials) are `aria-hidden="true"`.
- Landmarks: `<header>`, `<nav aria-label="…">`, `<main>`, `<footer>`. Each `<nav>` gets a distinct label.
- Testimonials use `<figure>` / `<blockquote>` / `<figcaption>`. Key and value lists use `<dl>`.
- Interactive elements are real `<a href>` or `<button>`. Never a clickable `<div>`.
- Every color pair meets WCAG AA. Check new tokens before shipping.
- Focus styles are never removed. If a component needs a custom focus style, use `focus-visible:ring-2 ring-brand-500`.

---

## 6. Do and don't

| Do | Don't |
|---|---|
| `<Button href="/contact">Book a call</Button>` | `<a class="px-6 py-3.5 bg-neutral-900 …">` in a section |
| `<Heading as="h2" size="lg">` for a smaller H2 | `<h3>` because "it looks the right size" |
| `text-brand-600` | `text-indigo-600` (generates nothing) |
| Add a `Card` variant when a new panel style recurs | Copy-paste a card's classes into a third section |
| `<p class="…">Newsletter</p>` in the footer | `<h3>Newsletter</h3>` in the footer |
| Real client copy in `src/content/pages/*.json` | Lorem ipsum or buzzword filler |

---

## 7. Class names in production

Production builds rename Tailwind classes to short names (`md:grid-cols-3` → a random 4-character name like `k3vz`) with [`tailwindcss-obfuscator`](https://github.com/josedacosta/tailwindcss-obfuscator), run on the finished HTML and CSS by `src/integrations/obfuscate-classes.ts`. Its options (`prefix`, `randomLength`, `content`, `exclude`) are set in `astro.config.mjs`. Classes matching `exclude` (`prose*`, `not-prose`, `note-content`, `cky-*`) keep their names. Pages render first, so `cn()` always merges real class names. Dev keeps the real names, and so do staging builds with the Copilot on. What this means for your code:

- Don't target Tailwind classes from CSS files or `querySelector`. Use an `id`, a `data-*` attribute, or a semantic class that Tailwind doesn't style.
- Classes that appear in a script (e.g. `el.classList.add('hidden')`) are detected and kept automatically.
- To debug a renamed class, look it up in `dist/class-map.json`, or build with `OBFUSCATE_CLASSES=false`.

---

## 8. Checklist for a new section

1. `npm run make:section <name>` (the template already uses `Section`, `SectionHeader`, `Card`, `Heading`, and `Text`).
2. Register it in `keystatic.config.ts`, `SectionRenderer.astro`, and `src/lib/ai/prompt.ts` (see `AGENTS.md`).
3. Use only token colors and existing atom and molecule variants, or add a variant there first.
4. Use H2 for the section title and H3 for item titles. No H1 unless it's a hero.
5. `npm run build`, then check the page at 375px, 768px, and 1280px widths.
