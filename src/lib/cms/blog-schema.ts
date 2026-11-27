/**
 * Keystatic schema for the blog: the `posts` collection and the `blog` overview singleton.
 * Kept in its own module so keystatic.config.ts and the blank-canvas config written by
 * scripts/reset-to-blank.mjs share one definition. Browser-safe: no process.env here.
 */
import { collection, fields, singleton } from '@keystatic/core';

export const postsCollection = collection({
  label: 'Blog Posts',
  slugField: 'title',
  path: 'src/content/posts/*',
  format: { contentField: 'content' },
  entryLayout: 'content',
  columns: ['title', 'publishedAt', 'category'],
  previewUrl: '/blog/{slug}/',
  schema: {
    title: fields.slug({
      name: { label: 'Title', validation: { isRequired: true } },
      slug: { label: 'URL slug', description: 'Lowercase words and dashes. Changing it breaks old links: add a redirect.' },
    }),
    excerpt: fields.text({
      label: 'Excerpt',
      description: 'One or two sentences. Shown on the blog overview and used as the meta description.',
      multiline: true,
      validation: { isRequired: true, length: { max: 220 } },
    }),
    publishedAt: fields.date({ label: 'Publish date', validation: { isRequired: true } }),
    updatedAt: fields.date({ label: 'Last updated', description: 'Set only for a meaningful revision.' }),
    category: fields.select({
      label: 'Category',
      options: [
        { label: 'Engineering', value: 'engineering' },
        { label: 'Design', value: 'design' },
        { label: 'Strategy', value: 'strategy' },
        { label: 'Case Notes', value: 'case-notes' },
      ],
      defaultValue: 'engineering',
    }),
    tags: fields.array(fields.text({ label: 'Tag' }), {
      label: 'Tags',
      itemLabel: (props) => props.value || 'Tag',
    }),
    author: fields.object(
      {
        name: fields.text({ label: 'Name', validation: { isRequired: true } }),
        role: fields.text({ label: 'Role' }),
      },
      { label: 'Author' }
    ),
    coverImage: fields.image({
      label: 'Cover image',
      description: 'Optional. 1200×630 works for both the page and social sharing.',
      directory: 'public/images/blog',
      publicPath: '/images/blog/',
    }),
    coverAlt: fields.text({ label: 'Cover image alt text' }),
    featured: fields.checkbox({
      label: 'Feature on the blog overview',
      description: 'The newest featured post is shown large at the top.',
      defaultValue: false,
    }),
    draft: fields.checkbox({
      label: 'Draft',
      description: 'Drafts are visible on staging and in dev, never on the production site.',
      defaultValue: false,
    }),
    noindex: fields.checkbox({
      label: 'Hide from search engines',
      defaultValue: false,
    }),
    content: fields.markdoc({
      label: 'Content',
      options: {
        image: { directory: 'public/images/blog', publicPath: '/images/blog/' },
      },
    }),
  },
});

export const blogSingleton = singleton({
  label: 'Blog Overview',
  path: 'src/content/settings/blog',
  format: { data: 'json' },
  schema: {
    seoTitle: fields.text({ label: 'Page title (browser tab and search results)', defaultValue: 'Blog' }),
    eyebrow: fields.text({ label: 'Eyebrow', defaultValue: 'Journal' }),
    heading: fields.text({ label: 'Heading', defaultValue: 'Notes from the studio' }),
    intro: fields.text({ label: 'Intro', multiline: true }),
  },
});
