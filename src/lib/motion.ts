/**
 * Client-side motion layer: Lenis smooth scrolling driven by GSAP's ticker, so
 * ScrollTrigger and the scroll position never disagree. Import it only from
 * <script> tags (it touches window). Sections import `gsap` and `ScrollTrigger`
 * from here so the plugin is registered exactly once.
 *
 * Every effect checks `motionAllowed()` first. With reduced motion the page keeps
 * its static layout (no smooth scroll, no pinning, no 3D).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export function motionAllowed(): boolean {
  return !window.matchMedia(REDUCED_MOTION).matches;
}

let lenis: Lenis | null = null;

/**
 * Starts smooth scrolling once per page. Also publishes the scroll velocity (−1…1) as
 * the `--scroll-v` custom property, which `[data-smear]` photos use for their
 * brand-colored motion split.
 *
 * The raw velocity jumps from frame to frame (every wheel tick), which made the
 * split flash on and off. It is eased toward its target and decays to 0, so the
 * split swells and fades smoothly.
 *
 * The value is written on the smear photos themselves, never on <html>: a custom
 * property on the root is inherited by every element, so each write made the
 * browser recompute styles for the whole page on every frame of scrolling.
 */
export function initSmoothScroll(): Lenis | null {
  if (lenis || !motionAllowed()) return lenis;

  lenis = new Lenis({ lerp: 0.09, anchors: { offset: -24 }, autoRaf: false });
  const smears = [...document.querySelectorAll<HTMLElement>('[data-smear]')];
  let target = 0;
  let current = 0;

  lenis.on('scroll', (instance: Lenis) => {
    ScrollTrigger.update();
    target = Math.max(-1, Math.min(1, instance.velocity / 40));
  });

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
    if (!smears.length) return;
    target *= 0.9;
    const next = current + (target - current) * 0.12;
    const settled = Math.abs(next) < 0.002;
    if (settled && current === 0) return;
    current = settled ? 0 : next;
    const value = current.toFixed(3);
    for (const el of smears) el.style.setProperty('--scroll-v', value);
  });
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/**
 * Fades and lifts `[data-reveal]` elements into place as they enter the viewport.
 * `data-reveal-delay="0.1"` staggers siblings. Content is visible without JS:
 * the hidden state is only applied here.
 */
export function initReveals(): void {
  if (!motionAllowed()) return;
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    const delay = Number(el.dataset.revealDelay ?? 0);
    gsap.from(el, {
      y: 36,
      autoAlpha: 0,
      duration: 1.1,
      delay,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}

/**
 * Splits `[data-split]` headings into words and rises them up from a mask.
 * Words keep their spaces as text nodes, so the accessible name is unchanged.
 */
export function initSplitHeadings(): void {
  if (!motionAllowed()) return;
  gsap.utils.toArray<HTMLElement>('[data-split]').forEach((heading) => {
    const words = splitWords(heading);
    if (!words.length) return;
    gsap.from(words, {
      yPercent: WORD_HIDDEN,
      duration: 1.2,
      stagger: 0.06,
      ease: 'expo.out',
      scrollTrigger: { trigger: heading, start: 'top 85%', once: true },
      onComplete: () => unmaskWords(words),
    });
  });
}

/** How far below its mask a split word starts (percent of its own height), clear of the descender room. */
export const WORD_HIDDEN = 145;

/** Removes the clipping masks once words have landed, so nothing stays cut off. */
export function unmaskWords(words: HTMLElement[]): void {
  for (const word of words) {
    if (word.parentElement) word.parentElement.style.overflow = 'visible';
  }
}

/** Wraps each word of an element's text nodes in a masked span. Returns the inner spans. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
  el.dataset.splitDone = 'true';
  const out: HTMLElement[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const parts = (node.textContent ?? '').split(/(\s+)/);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.append(document.createTextNode(part));
        continue;
      }
      const mask = document.createElement('span');
      mask.style.display = 'inline-block';
      mask.style.overflow = 'clip';
      mask.style.verticalAlign = 'top';
      // Room for descenders (g, y, p): tight display leading puts them below the line box.
      mask.style.paddingBottom = '0.25em';
      mask.style.marginBottom = '-0.25em';
      const word = document.createElement('span');
      word.dataset.word = '';
      word.style.display = 'inline-block';
      word.textContent = part;
      mask.append(word);
      frag.append(mask);
      out.push(word);
    }
    node.replaceWith(frag);
  }
  return out;
}

/** Counts `[data-count]` numbers up from 0 when they scroll into view ("20+" keeps its "+"). */
export function initCounters(): void {
  if (!motionAllowed()) return;
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const match = /^(\D*)(\d+)(.*)$/.exec(el.textContent?.trim() ?? '');
    if (!match) return;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits);
    const state = { n: 0 };
    el.textContent = `${prefix}0${suffix}`;
    gsap.to(state, {
      n: target,
      duration: 1.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onUpdate: () => {
        el.textContent = `${prefix}${Math.round(state.n)}${suffix}`;
      },
    });
  });
}
