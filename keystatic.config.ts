import { config, fields, collection, singleton } from '@keystatic/core';
import { blogSingleton, postsCollection } from './src/lib/cms/blog-schema';

// Safe check for process.env in both browser and node environments
const getEnvVar = (key: string): string => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key]!;
  }
  try {
    return (import.meta as any).env?.[key] || '';
  } catch {
    return '';
  }
};

const storageMode = (getEnvVar('KEYSTATIC_STORAGE_KIND') as 'local' | 'github' | 'cloud') || 'local';
const repoOwner = getEnvVar('KEYSTATIC_REPO_OWNER');
const repoName = getEnvVar('KEYSTATIC_REPO_NAME');
const cloudProject = getEnvVar('KEYSTATIC_CLOUD_PROJECT');

export default config({
  storage:
    storageMode === 'github' && repoOwner && repoName
      ? {
          kind: 'github',
          // Keystatic edits the repo's default branch: make `staging` the default
          // branch on GitHub (docs/AGENCY_STANDARDS.md). It has no branch setting.
          repo: `${repoOwner}/${repoName}` as `${string}/${string}`,
        }
      : storageMode === 'cloud'
      ? {
          kind: 'cloud',
        }
      : {
          kind: 'local',
        },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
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
              description: 'The schema.org type search engines see for this page.',
              options: [
                { label: 'Web Page', value: 'WebPage' },
                { label: 'About Page', value: 'AboutPage' },
                { label: 'Contact Page', value: 'ContactPage' },
                { label: 'Collection / Listing Page', value: 'CollectionPage' },
                { label: 'FAQ Page', value: 'FAQPage' },
              ],
              defaultValue: 'WebPage',
            }),
            ogImage: fields.text({
              label: 'Social Share Image',
              description: 'Path or URL of a 1200×630 image, e.g. /og/about.png. Leave empty to use the site default.',
            }),
            noindex: fields.checkbox({
              label: 'Hide from search engines',
              description: 'Adds noindex and leaves the page out of the sitemap and llms.txt.',
              defaultValue: false,
            }),
            faqs: fields.array(
              fields.object({
                question: fields.text({ label: 'Question' }),
                answer: fields.text({ label: 'Answer', multiline: true }),
              }),
              {
                label: 'FAQ structured data',
                description: 'Questions and answers that appear on this page. Output as FAQPage JSON-LD.',
                itemLabel: (props) => props.fields.question.value || 'Question',
              }
            ),
          },
          { label: 'SEO & Structured Data' }
        ),
        sections: fields.blocks(
          {
            hero: {
              label: 'Hero Section',
              schema: fields.object({
                kicker: fields.text({ label: 'Kicker / Eyebrow' }),
                title: fields.text({ label: 'Headline', validation: { isRequired: true } }),
                highlightWord: fields.text({ label: 'Accent Phrase' }),
                subtitle: fields.text({ label: 'Subtitle', multiline: true }),
                layout: fields.select({
                  label: 'Layout Variant',
                  options: [
                    { label: 'Split Content (Text Left, Visual Right)', value: 'split-right' },
                    { label: 'Split Content (Visual Left, Text Right)', value: 'split-left' },
                    { label: 'Centered Hero', value: 'centered' },
                    { label: 'Minimal Editorial', value: 'minimal' },
                  ],
                  defaultValue: 'split-right',
                }),
                badgeText: fields.text({ label: 'Badge Text' }),
                primaryCtaText: fields.text({ label: 'Primary CTA Text' }),
                primaryCtaLink: fields.text({ label: 'Primary CTA Link' }),
                secondaryCtaText: fields.text({ label: 'Secondary CTA Text' }),
                secondaryCtaLink: fields.text({ label: 'Secondary CTA Link' }),
                featuredMetricNumber: fields.text({ label: 'Key Metric Number (e.g. 99.4%)' }),
                featuredMetricLabel: fields.text({ label: 'Key Metric Label' }),
              }),
            },
            services: {
              label: 'Services Section',
              schema: fields.object({
                tagline: fields.text({ label: 'Section Tagline' }),
                heading: fields.text({ label: 'Section Heading', validation: { isRequired: true } }),
                description: fields.text({ label: 'Description', multiline: true }),
                layout: fields.select({
                  label: 'Layout Style',
                  options: [
                    { label: '3-Column Grid', value: 'grid-3' },
                    { label: '2-Column Large Cards', value: 'grid-2' },
                    { label: 'Stacked List with Deliverables', value: 'stacked' },
                  ],
                  defaultValue: 'grid-3',
                }),
                items: fields.array(
                  fields.object({
                    title: fields.text({ label: 'Service Title' }),
                    summary: fields.text({ label: 'Summary', multiline: true }),
                    tag: fields.text({ label: 'Category Tag' }),
                    deliverables: fields.text({ label: 'Deliverables (comma-separated)' }),
                  }),
                  {
                    label: 'Service Offerings',
                    itemLabel: (props) => props.fields.title.value || 'Service Item',
                  }
                ),
              }),
            },
            features: {
              label: 'Features / Capabilities',
              schema: fields.object({
                tagline: fields.text({ label: 'Tagline' }),
                heading: fields.text({ label: 'Heading' }),
                description: fields.text({ label: 'Description', multiline: true }),
                columns: fields.select({
                  label: 'Columns',
                  options: [
                    { label: '2 Columns', value: '2' },
                    { label: '3 Columns', value: '3' },
                    { label: '4 Columns', value: '4' },
                  ],
                  defaultValue: '3',
                }),
                items: fields.array(
                  fields.object({
                    title: fields.text({ label: 'Title' }),
                    description: fields.text({ label: 'Description', multiline: true }),
                    badge: fields.text({ label: 'Optional Badge' }),
                  }),
                  {
                    label: 'Features List',
                    itemLabel: (props) => props.fields.title.value || 'Feature',
                  }
                ),
              }),
            },
            stats: {
              label: 'Stats / Key Metrics',
              schema: fields.object({
                heading: fields.text({ label: 'Section Heading' }),
                subtitle: fields.text({ label: 'Subtitle', multiline: true }),
                layout: fields.select({
                  label: 'Style Variant',
                  options: [
                    { label: 'Dark Surface Contrast', value: 'dark' },
                    { label: 'Bordered Clean Grid', value: 'bordered' },
                    { label: 'Minimal Flow', value: 'clean' },
                  ],
                  defaultValue: 'bordered',
                }),
                items: fields.array(
                  fields.object({
                    value: fields.text({ label: 'Value (e.g. 4.2x)' }),
                    label: fields.text({ label: 'Metric Name' }),
                    detail: fields.text({ label: 'Context / Note' }),
                  }),
                  {
                    label: 'Metrics',
                    itemLabel: (props) => `${props.fields.value.value}: ${props.fields.label.value}`,
                  }
                ),
              }),
            },
            caseStudies: {
              label: 'Case Studies / Work',
              schema: fields.object({
                tagline: fields.text({ label: 'Tagline' }),
                heading: fields.text({ label: 'Heading' }),
                subtitle: fields.text({ label: 'Subtitle', multiline: true }),
                items: fields.array(
                  fields.object({
                    client: fields.text({ label: 'Client Name' }),
                    title: fields.text({ label: 'Project Headline' }),
                    category: fields.text({ label: 'Category' }),
                    outcome: fields.text({ label: 'Measurable Outcome' }),
                    link: fields.text({ label: 'Link URL' }),
                  }),
                  {
                    label: 'Projects',
                    itemLabel: (props) => `${props.fields.client.value} - ${props.fields.title.value}`,
                  }
                ),
              }),
            },
            testimonials: {
              label: 'Testimonials',
              schema: fields.object({
                tagline: fields.text({ label: 'Tagline' }),
                heading: fields.text({ label: 'Heading' }),
                items: fields.array(
                  fields.object({
                    quote: fields.text({ label: 'Quote', multiline: true }),
                    author: fields.text({ label: 'Author Name' }),
                    role: fields.text({ label: 'Role' }),
                    company: fields.text({ label: 'Company' }),
                  }),
                  {
                    label: 'Client Quotes',
                    itemLabel: (props) => `${props.fields.author.value} (${props.fields.company.value})`,
                  }
                ),
              }),
            },
            pricing: {
              label: 'Pricing & Packages',
              schema: fields.object({
                tagline: fields.text({ label: 'Tagline' }),
                heading: fields.text({ label: 'Heading' }),
                subtitle: fields.text({ label: 'Subtitle', multiline: true }),
                layout: fields.select({
                  label: 'Layout Style',
                  options: [
                    { label: 'Auto (Adapts to items count)', value: 'auto' },
                    { label: '3-Column Inline Row', value: 'grid-3' },
                    { label: 'Compact Inline Row', value: 'inline-compact' },
                    { label: '2-Column Wide Cards', value: 'grid-2' },
                  ],
                  defaultValue: 'auto',
                }),
                items: fields.array(
                  fields.object({
                    name: fields.text({ label: 'Package Name' }),
                    price: fields.text({ label: 'Price' }),
                    period: fields.text({ label: 'Billing Period' }),
                    description: fields.text({ label: 'Description', multiline: true }),
                    isPopular: fields.checkbox({ label: 'Highlight as Featured' }),
                    featuresList: fields.text({ label: 'Features (one per line)', multiline: true }),
                    ctaLabel: fields.text({ label: 'CTA Button Text' }),
                    ctaLink: fields.text({ label: 'CTA Link' }),
                  }),
                  {
                    label: 'Plans',
                    itemLabel: (props) => props.fields.name.value || 'Plan',
                  }
                ),
              }),
            },
            ctaBanner: {
              label: 'CTA Banner',
              schema: fields.object({
                heading: fields.text({ label: 'Headline' }),
                subtitle: fields.text({ label: 'Supporting Pitch', multiline: true }),
                primaryCtaText: fields.text({ label: 'Primary Button Text' }),
                primaryCtaLink: fields.text({ label: 'Primary Button Link' }),
                secondaryCtaText: fields.text({ label: 'Secondary Button Text' }),
                secondaryCtaLink: fields.text({ label: 'Secondary Button Link' }),
                position: fields.select({
                  label: 'Style / Position',
                  options: [
                    { label: 'Dark High-Impact Panel', value: 'dark-panel' },
                    { label: 'Centered Boxed', value: 'centered' },
                    { label: 'Split Row', value: 'split' },
                  ],
                  defaultValue: 'dark-panel',
                }),
              }),
            },
            richText: {
              label: 'Rich Text / Content Block',
              schema: fields.object({
                title: fields.text({ label: 'Block Title' }),
                body: fields.text({ label: 'Body Content (Markdown or Text)', multiline: true }),
                layoutWidth: fields.select({
                  label: 'Container Width',
                  options: [
                    { label: 'Standard Prose (65ch)', value: 'prose' },
                    { label: 'Wide Container', value: 'wide' },
                    { label: 'Full Width', value: 'full' },
                  ],
                  defaultValue: 'prose',
                }),
              }),
            },
          },
          {
            label: 'Page Layout Sections (Drag to re-order)',
          }
        ),
      },
    }),
    posts: postsCollection,
  },
  singletons: {
    siteSettings: singleton({
      label: 'Site & Agency Settings',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        agencyName: fields.text({ label: 'Agency Name', defaultValue: 'Standard Agency' }),
        tagline: fields.text({
          label: 'Tagline',
          defaultValue: 'Digital systems and bespoke product engineering.',
        }),
        contactEmail: fields.text({ label: 'Contact Email', defaultValue: 'hello@standardagency.dev' }),
        contactPhone: fields.text({ label: 'Phone', defaultValue: '+1 (555) 234-5678' }),
        location: fields.text({ label: 'Office Location', defaultValue: 'San Francisco & Remote' }),
        siteDescription: fields.text({
          label: 'Site Description',
          description: 'One or two sentences about the business. Used in llms.txt and Organization structured data.',
          multiline: true,
        }),
        defaultOgImage: fields.text({
          label: 'Default Social Share Image',
          description: 'Path or URL of a 1200×630 image used when a page has none, e.g. /og-image.png.',
        }),
        socialProfiles: fields.array(fields.url({ label: 'Profile URL' }), {
          label: 'Social Profiles',
          description: 'LinkedIn, Instagram, etc. Output as Organization sameAs links.',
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
            from: fields.text({
              label: 'From path',
              description: 'Old path starting with /, e.g. /old-services. Supports [param] and [...rest] patterns.',
              validation: { isRequired: true, pattern: { regex: /^\//, message: 'Must start with /' } },
            }),
            to: fields.text({
              label: 'To path or URL',
              description: 'New path (/services) or full URL.',
              validation: { isRequired: true },
            }),
            permanent: fields.checkbox({
              label: 'Permanent (301)',
              description: 'Uncheck for a temporary 302 redirect.',
              defaultValue: true,
            }),
          }),
          {
            label: 'Redirect rules',
            description: 'Applied on the next build/deploy.',
            itemLabel: (props) => `${props.fields.from.value || '?'} → ${props.fields.to.value || '?'}`,
          }
        ),
      },
    }),
    blog: blogSingleton,
    navigation: singleton({
      label: 'Header & Footer Navigation',
      path: 'src/content/settings/navigation',
      format: { data: 'json' },
      schema: {
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'URL Path' }),
          }),
          {
            label: 'Header Links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          }
        ),
        ctaButton: fields.object(
          {
            label: fields.text({ label: 'CTA Label', defaultValue: 'Start a Project' }),
            href: fields.text({ label: 'CTA URL', defaultValue: '#contact' }),
          },
          { label: 'Header CTA Button' }
        ),
        footerNotice: fields.text({
          label: 'Footer Copyright & Notice',
          defaultValue: '© 2026 Standard Agency Framework. Built for speed and craftsmanship.',
        }),
      },
    }),
  },
});
