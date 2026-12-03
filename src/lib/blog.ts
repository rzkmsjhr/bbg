/**
 * Blog posts from the Keystatic `posts` collection (src/content/posts/*.mdoc).
 * Pages read posts only through these helpers, so draft and sort rules live in one place.
 */
import Markdoc, { type Node, type Schema } from '@markdoc/markdoc';
import { reader } from './keystatic';
import { isAiCopilotEnabled } from './ai/env';

export const BLOG_PATH = '/blog/';

export const CATEGORIES = {
  engineering: 'Engineering',
  design: 'Design',
  strategy: 'Strategy',
  'case-notes': 'Case Notes',
} as const;
export type CategoryKey = keyof typeof CATEGORIES;

type Entry = NonNullable<Awaited<ReturnType<typeof reader.collections.posts.read>>>;
export type Post = Omit<Entry, 'content'> & {
  slug: string;
  url: string;
  categoryLabel: string;
  readingMinutes: number;
  content: Entry['content'];
};

export const postUrl = (slug: string) => `${BLOG_PATH}${slug}/`;
export const categoryUrl = (category: string) => `${BLOG_PATH}category/${category}/`;

/** Drafts show on staging and in dev (Copilot on), never in a production build. */
const showDrafts = () => isAiCopilotEnabled();

function countWords(node: Node): number {
  let words = 0;
  for (const child of node.walk()) {
    if (child.type === 'text' || child.type === 'code') {
      words += String(child.attributes.content ?? '').split(/\s+/).filter(Boolean).length;
    }
  }
  return words;
}

/** `content` is a loader unless the entry was read with resolveLinkedFiles. */
async function contentNode(content: Entry['content']): Promise<Node> {
  return typeof content === 'function' ? (await content()).node : content.node;
}

async function toPost(slug: string, entry: Entry): Promise<Post> {
  const node = await contentNode(entry.content);
  return {
    ...entry,
    slug,
    url: postUrl(slug),
    categoryLabel: CATEGORIES[entry.category as CategoryKey] ?? entry.category,
    readingMinutes: Math.max(1, Math.round(countWords(node) / 225)),
  };
}

/** Published posts, newest first. */
export async function getAllPosts(): Promise<Post[]> {
  const entries = await reader.collections.posts.all();
  const posts = await Promise.all(
    entries.filter(({ entry }) => showDrafts() || !entry.draft).map(({ slug, entry }) => toPost(slug, entry)),
  );
  return posts.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.title.localeCompare(b.title));
}

export async function getPost(slug: string): Promise<Post | null> {
  const entry = await reader.collections.posts.read(slug);
  if (!entry || (entry.draft && !showDrafts())) return null;
  return toPost(slug, entry);
}

/** Up to `limit` other posts, same category first, then the newest. */
export function relatedPosts(post: Post, all: Post[], limit = 3): Post[] {
  const others = all.filter((p) => p.slug !== post.slug);
  return [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(
    0,
    limit,
  );
}

export function formatDate(date: string | null | undefined, locale = 'en-US'): string {
  if (!date) return '';
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

/**
 * Headings: the post title is the page's only H1, so a `#` in the body becomes an H2.
 * Every heading gets an id, so sections can be linked (#why-static).
 */
const heading: Schema = {
  children: ['inline'],
  attributes: { level: { type: Number, required: true } },
  transform(node, config) {
    const children = node.transformChildren(config);
    const text = children.filter((c) => typeof c === 'string').join(' ');
    const level = Math.min(Math.max(node.attributes.level, 2), 6);
    return new Markdoc.Tag(`h${level}`, { id: slugify(text) }, children);
  },
};

/** Render a post body to HTML. Markdoc doesn't pass raw HTML through, so CMS text can't inject markup. */
export async function renderPost(post: Post): Promise<{ html: string; headings: Array<{ id: string; text: string }> }> {
  const node = await contentNode(post.content);
  const tree = Markdoc.transform(node, { nodes: { heading } });
  const headings: Array<{ id: string; text: string }> = [];
  const collect = (t: unknown) => {
    if (!Markdoc.Tag.isTag(t)) return;
    if (t.name === 'h2') headings.push({ id: String(t.attributes.id), text: t.children.filter((c) => typeof c === 'string').join(' ') });
    t.children.forEach(collect);
  };
  collect(tree);
  // The root is an <article> tag. The page already provides one, so render only its children.
  return { html: Markdoc.renderers.html(Markdoc.Tag.isTag(tree) ? tree.children : tree), headings };
}

/** Plain markdown of a post, for llms-full.txt. */
export async function postMarkdown(post: Post): Promise<string> {
  const node = await contentNode(post.content);
  return Markdoc.format(node).trim();
}
