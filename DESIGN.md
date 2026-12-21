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
| Neutral | `neutral-50` to `neutral-950` | Cool grey, ink `#101828` (BBG) | Text, surfaces, borders, dark panels. `neutral-100` is the page canvas |
| Brand | `brand-50` to `brand-950` | BBG navy, `#314C79` = `brand-700` | Featured states, the facts panel, button hover |
| Accent | `accent-50` to `accent-950` | BBG mint to teal, `#57BDA2` = `accent-400`, `#2494A2` = `accent-600` | The bracketed accent word in headlines, focus rings, links on dark |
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
| Accent | `accent-600` (large text) / `accent-700` (small text) | `accent-300` |

**Re-theming a client project.** Replace the `--color-brand-*` values in `global.css` with the client's brand scale (generate 50–950 from the main brand color). Change `--color-neutral-*` only if the brand calls for a warmer or cooler grey. Components need no edits.

**Contrast.** Body text has to reach WCAG AA (4.5:1). On white, `neutral-500` is the lightest shade allowed for text. `neutral-400` on white is below AA, so keep it for non-essential decoration. `accent-600` reaches only 3:1 on the canvas, so use it for text 24px and up (the `Accent` atom in headlines). Small accent text uses `accent-700`. On the navy panel, body text is `brand-100` (`Text tone="on-brand"`).

### Typography

| Token | Value | Use |
|---|---|---|
| `font-sans` | Inter Tight (variable, 200–800) → system UI | Everything (set on `<body>`) |
| `font-mono` | System mono | Code only |

Fonts load from Google Fonts in `src/layouts/Layout.astro`. To change a font, update both the `<link>` there and the token.

### Type scale

The `Heading` atom (`src/components/atoms/Heading.astro`) provides these sizes:

| `size` | Classes | Typical use |
|---|---|---|
| `mega` | `clamp(3.25rem, 10vw, 9rem)`, medium, leading 0.88 | Hero H1 |
| `index` | `clamp(2.75rem, 7.5vw, 7rem)`, medium, leading 0.88 | Oversized list entries (services index H3) |
| `display` | `text-5xl sm:text-6xl lg:text-7xl font-medium leading-[0.92]` | Section H2 |
| `2xl` | `text-4xl sm:text-5xl lg:text-6xl font-medium leading-[0.95]` | H2 on a panel (facts) |
| `xl` | `text-3xl sm:text-4xl font-medium` | Compact section H2 |
| `lg` | `text-2xl sm:text-3xl font-medium` | Card H3 (projects) |
| `md` | `text-xl font-semibold` | Small card H3 |
| `sm` | `text-lg font-semibold leading-snug` | Small card H3 |
| `xs` | `text-base font-semibold` | Smallest H3 |

Big sizes are medium weight with negative tracking (−0.025em to −0.045em), so large type reads tight and editorial. A headline can end in a bracketed accent word: `{heading} <Accent word="brick" />`.

The `Text` atom provides body sizes: `lead` (`text-lg`), `blurb` (16px semibold, tight leading: the short copy set beside big headlines), `body` (`text-base`), `sm` (cards), and `xs` (meta). Its tones are `muted` (default, `neutral-600`), `strong` (`neutral-900`), `default`, `subtle`, `inverse`, `inverse-muted`, and `on-brand`.

### Spacing, layout, shape

| Thing | Standard |
|---|---|
| Page width | `Container`: `max-w-7xl` (page) · `max-w-5xl` (wide) · `max-w-3xl` (prose) |
| Gutters | `px-4 sm:px-6 lg:px-8`, from `Container` only |
| Section rhythm | `py-28 sm:py-40` for the homepage sections; `Section`: `py-16` (md) · `py-20` (lg, default) · `py-20 lg:py-28` (xl) |
| Section header → content | `mb-14` |
| Grid gaps | `gap-8` for card grids, `gap-6` for dense grids |
| Radius | `rounded-full` buttons, header, pills · `rounded-lg`/`rounded-xl` photos · `rounded-[1.75rem]` cards · `rounded-[2rem]` and up for panels |
| Shadow | `shadow-xs` resting cards · `shadow-md` hover lift · `shadow-xl` dark panels |
| Section divider | None by default (`Section divider` opts in) |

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
| `Button` | Pill CTA link. Variants: `primary`, `secondary`, `inverse`, `inverse-muted`, `brand`, `glass`, `link`. Sizes: `sm`, `md`, `lg`, `icon` (round, one glyph, needs an `aria-label`). `block` gives full width, `arrow` adds a →. |
| `Accent` | The bracketed accent word that ends a big headline: `(brick)`. `tone` is `default` or `inverse`. |
| `Heading` | `as` (any element, default `h2`) × `size` (see type scale) × `tone` (`default`, `inverse`, `inherit`). |
| `Text` | Body copy. `as` (any element, default `p`) × `size` × `tone`. |
| `Eyebrow` | Uppercase kicker above a heading. Always a `<p>`. |
| `Badge` | `tag`, `label`, `status` (with dot), `brand`. |
| `StatusDot` | Decorative status dot (`success`, `warning`, `danger`), optional ring. |
| `LogoMark` | Square monogram, the fallback when Site Settings has no logo. |
| `Container` | Width plus gutters. |
| `Section` | Section shell: tone (`default`, `muted`, `inverse`), spacing, divider, container. |
| `Input` | Form controls. `controlVariants` styles `input`, `select` (chevron from `/images/ui/chevron.svg`) and `textarea`; `choiceVariants` styles a pill radio or checkbox label (`has-checked:` state). |
| `Prose` | Typography for CMS-generated HTML (blog post bodies), built on `@tailwindcss/typography`. `size` (`lg`, `base`) × `tone` (`default`, `inverse`). Its colors come from the `prose-tokens` utility in `global.css`, so re-theming the tokens re-themes posts. Adjust the look with `prose-*:` modifiers in the atom, not custom CSS. |

| Molecule | Purpose |
|---|---|
| `SectionHeader` | Eyebrow, heading, and description. Renders nothing when all are empty. |
| `Card` | Panel. `outline`, `muted`, `inverse`, `glass` (frosted iOS-style glass for use over photos or motion) × padding (up to `xl`) × radius (up to `4xl`), plus `interactive` hover. |
| `Brand` | The logo image from Site Settings (`logo`, `logoInverse`), or the monogram plus name. |
| `Lightbox` | Full-screen photo viewer (native `<dialog>`). Links with `data-lightbox-for="<id>"` open it; they still open the photo without JS. Pair with `largestVariant()` from `src/lib/images.ts` for the sharpest local copy. |
| `PostCard` | Blog teaser, the whole card is one link. `featured` for the wide version, `as` for the heading level. |
| `PostMeta` | Date · reading time · author line. |
| `Photo` | Responsive photo. Keystatic image paths go through `photoSource()` (`src/lib/media.ts`) and render as a WebP `srcset` resized at build time; plain paths render as `<img>`. `sizes` is required. |
| `PhotoGallery` | Thumbnail grid that opens the `Lightbox`. `limit` shows the first N and a "+N" tile. |
| `MapEmbed` | Google map that loads only after a click on "Show map", so nothing goes to Google before that. Links to Google Maps without JS. Helpers in `src/lib/maps.ts`. |
| `ProjectCard` | Project teaser: cover, status pill, name, location, summary, first three key facts. The whole card is one link. `as` sets the heading level. |

Organisms: `Header` (floating pill; Services dropdown on desktop, popover menu below 1024px), `Footer`, `InquiryForm` (interest, budget and contact fields posting to `/api/inquiry`, with the WhatsApp fallback; see `docs/INQUIRIES.md`), `ScrollRuler` (tick ruler on the right edge), `ContactDock` (WhatsApp button), `AiAssistantBar`, `SeoHead`, `Analytics`, and `BlogIndex` (category filters, featured post, and post grid for `/blog/` and its category pages).

Sections: `hero`, `showcase`, `services`, `projects`, `facts`, `contact`, `pageHero` (H1 and intro for inner pages), `story` (text beside a photo), `steps` (numbered process), `faq` (native `<details>`, also feeds the FAQ structured data), `projectIndex` (all projects with the status filter), `inquiry` (the inquiry form with contact details). `projectIndex` and `inquiry` render an `<h1>` when they are a page's first section.

Project and service detail pages (`src/pages/projects/[slug].astro`, `src/pages/services/[slug].astro`) are built from the `projects` and `services` collections (`src/lib/projects.ts`), not from page JSON. Every one ends with the `inquiry` section, preset to that project or service.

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
- Never put a quote mark inside a class (`content-['']`, `font-['Inter']`). The obfuscator skips the whole `class` attribute but still renames those classes in the CSS, so the element loses every style. The build prints a warning when it finds one. `before:` and `after:` classes already set an empty `content`.
- To debug a renamed class, look it up in `dist/class-map.json`, or build with `OBFUSCATE_CLASSES=false`.

---

## 8. Motion

The motion layer lives in `src/lib/motion.ts`: Lenis smooth scrolling driven by GSAP's ticker, with ScrollTrigger registered once. Sections import `gsap` and `ScrollTrigger` from there, never from the packages directly.

- **Static first.** Every section renders a complete layout without JavaScript. Scripts switch a section into its animated mode with a data attribute (`data-mode="3d"`, `data-pinned`), and the animated layout is written as `group-data-[mode=…]` classes. Hidden "from" states are set by the script, never in the markup.
- **Reduced motion.** Check `motionAllowed()` (or a `gsap.matchMedia` query) before any movement. With reduced motion there is no smooth scroll, pinning, dealing, drift, orbit, flips, or intro.
- **Helpers.** `data-reveal` (fade up on enter, `data-reveal-delay`), `data-split` (headline words rise from a mask), `data-count` (numbers count up), `data-smear` (the photo gets a navy and mint split that follows scroll speed), `data-drift` (CSS float).
- **Literal classes.** Tailwind only generates classes it can read in the source, so never build a class name from a template string.
- **Separate layers.** A scrubbed scroll tween and an entrance or pointer tween never animate the same property on the same element. Nest a wrapper per motion source.

---

## 9. Checklist for a new section

1. `npm run make:section <name>` (the template already uses `Section`, `SectionHeader`, `Card`, `Heading`, and `Text`).
2. Register it in `keystatic.config.ts`, `SectionRenderer.astro`, and `src/lib/ai/prompt.ts` (see `AGENTS.md`).
3. Use only token colors and existing atom and molecule variants, or add a variant there first.
4. Use H2 for the section title and H3 for item titles. No H1 unless it's a hero.
5. `npm run build`, then check the page at 375px, 768px, and 1280px widths.
