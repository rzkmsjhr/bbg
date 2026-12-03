#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('\n\x1b[1m\x1b[34mAgency Starter: Reset to Blank Canvas\x1b[0m');
console.log('This will reset demo agency sections to a clean, minimal foundation.\n');

const backupDir = path.join(rootDir, '.backup-agency-demo');

// 1. Backup current components & config
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    for (const file of fs.readdirSync(src)) {
      copyRecursive(path.join(src, file), path.join(dest, file));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

copyRecursive(path.join(rootDir, 'keystatic.config.ts'), path.join(backupDir, 'keystatic.config.ts'));
copyRecursive(path.join(rootDir, 'src', 'content'), path.join(backupDir, 'content'));
console.log(`\x1b[32m[✓] Backed up agency demo to .backup-agency-demo/\x1b[0m`);

// 2. Write minimal keystatic.config.ts
const minimalKeystaticConfig = `import { config, fields, collection, singleton } from '@keystatic/core';
import { blogSingleton, postsCollection } from './src/lib/cms/blog-schema';

export default config({
  storage: {
    kind: 'local',
  },
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'slug',
      path: 'src/content/pages/*',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Slug' } }),
        title: fields.text({ label: 'Page Title', validation: { isRequired: true } }),
        description: fields.text({ label: 'Meta Description', multiline: true }),
        seo: fields.object(
          {
            schemaType: fields.select({
              label: 'Page Type (structured data)',
              options: [
                { label: 'Web Page', value: 'WebPage' },
                { label: 'About Page', value: 'AboutPage' },
                { label: 'Contact Page', value: 'ContactPage' },
                { label: 'Collection / Listing Page', value: 'CollectionPage' },
                { label: 'FAQ Page', value: 'FAQPage' },
              ],
              defaultValue: 'WebPage',
            }),
            ogImage: fields.text({ label: 'Social Share Image' }),
            noindex: fields.checkbox({ label: 'Hide from search engines', defaultValue: false }),
            faqs: fields.array(
              fields.object({
                question: fields.text({ label: 'Question' }),
                answer: fields.text({ label: 'Answer', multiline: true }),
              }),
              { label: 'FAQ structured data', itemLabel: (props) => props.fields.question.value || 'Question' }
            ),
          },
          { label: 'SEO & Structured Data' }
        ),
        sections: fields.blocks(
          {
            hero: {
              label: 'Hero',
              schema: fields.object({
                title: fields.text({ label: 'Headline', validation: { isRequired: true } }),
                subtitle: fields.text({ label: 'Subtitle', multiline: true }),
                ctaText: fields.text({ label: 'CTA Button Text' }),
                ctaLink: fields.text({ label: 'CTA Link' }),
              }),
            },
            content: {
              label: 'Rich Content Block',
              schema: fields.object({
                title: fields.text({ label: 'Title' }),
                body: fields.text({ label: 'Body', multiline: true }),
              }),
            },
          },
          {
            label: 'Page Sections',
          }
        ),
      },
    }),
    // The blog stays available (empty). Delete this line, the blog line below, and src/pages/blog/ to drop it.
    posts: postsCollection,
  },
  singletons: {
    blog: blogSingleton,
    siteSettings: singleton({
      label: 'Site Settings',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        agencyName: fields.text({ label: 'Website Name', defaultValue: 'New Project' }),
        tagline: fields.text({ label: 'Tagline' }),
        contactEmail: fields.text({ label: 'Contact Email' }),
        contactPhone: fields.text({ label: 'Phone' }),
        location: fields.text({ label: 'Location' }),
        siteDescription: fields.text({ label: 'Site Description', multiline: true }),
        defaultOgImage: fields.text({ label: 'Default Social Share Image' }),
        socialProfiles: fields.array(fields.url({ label: 'Profile URL' }), {
          label: 'Social Profiles',
          itemLabel: (props) => props.value || 'Profile',
        }),
      },
    }),
    redirects: singleton({
      label: 'Redirects',
      path: 'src/content/settings/redirects',
      format: { data: 'json' },
      schema: {
        rules: fields.array(
          fields.object({
            from: fields.text({ label: 'From path', validation: { isRequired: true } }),
            to: fields.text({ label: 'To path or URL', validation: { isRequired: true } }),
            permanent: fields.checkbox({ label: 'Permanent (301)', defaultValue: true }),
          }),
          {
            label: 'Redirect rules',
            itemLabel: (props) => (props.fields.from.value || '?') + ' → ' + (props.fields.to.value || '?'),
          }
        ),
      },
    }),
  },
});
`;

fs.writeFileSync(path.join(rootDir, 'keystatic.config.ts'), minimalKeystaticConfig, 'utf8');
console.log('\x1b[32m[✓] Generated minimal keystatic.config.ts\x1b[0m');

// 3. Write minimal home.json
const minimalHomeJson = {
  title: 'Welcome to Your New Project',
  description: 'Built with Astro 7 and Keystatic CMS.',
  sections: [
    {
      discriminant: 'hero',
      value: {
        title: 'New Client Project',
        subtitle: 'Start building custom components or add collections in keystatic.config.ts.',
        ctaText: 'Open Keystatic Admin',
        ctaLink: '/keystatic',
      },
    },
  ],
};

const pagesDir = path.join(rootDir, 'src', 'content', 'pages');
if (!fs.existsSync(pagesDir)) fs.mkdirSync(pagesDir, { recursive: true });
fs.writeFileSync(path.join(pagesDir, 'home.json'), JSON.stringify(minimalHomeJson, null, 2), 'utf8');
console.log('\x1b[32m[✓] Reset src/content/pages/home.json to minimal baseline\x1b[0m');

// 4. Clear demo redirects (keeps the file so the Keystatic Redirects screen works)
const settingsDir = path.join(rootDir, 'src', 'content', 'settings');
if (!fs.existsSync(settingsDir)) fs.mkdirSync(settingsDir, { recursive: true });
fs.writeFileSync(path.join(settingsDir, 'redirects.json'), JSON.stringify({ rules: [] }, null, 2) + '\n', 'utf8');
console.log('\x1b[32m[✓] Cleared demo redirects\x1b[0m');

// 5. Remove demo blog posts (backed up above). The blog pages show their empty state.
const postsDir = path.join(rootDir, 'src', 'content', 'posts');
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (file.endsWith('.mdoc')) fs.rmSync(path.join(postsDir, file));
  }
}
fs.writeFileSync(
  path.join(settingsDir, 'blog.json'),
  JSON.stringify({ seoTitle: 'Blog', eyebrow: 'Blog', heading: 'Blog', intro: '' }, null, 2) + '\n',
  'utf8'
);
console.log('\x1b[32m[✓] Removed demo blog posts\x1b[0m');

console.log(`
\x1b[1m\x1b[32mSuccessfully reset to a clean blank canvas!\x1b[0m
Next steps:
1. Open \x1b[36mkeystatic.config.ts\x1b[0m to define your new client's schema.
2. Build custom components in \x1b[36msrc/components/\x1b[0m.
3. Visit \x1b[36mhttp://localhost:4321/keystatic\x1b[0m to manage content.
(To restore agency demo anytime: check files in .backup-agency-demo/)
`);
