import { config, fields, collection, singleton } from '@keystatic/core';
import { blogSingleton, postsCollection } from './src/lib/cms/blog-schema';
import { INTERESTS, inquirySingleton, projectsCollection, servicesCollection } from './src/lib/cms/projects-schema';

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

// Images are paths (/images/villa.jpg) or full URLs. Kept as text so editors can
// point at the client's existing media library while the site is rebuilt.
const photo = (label: string) =>
  fields.object(
    {
      src: fields.text({ label: 'Image path or URL' }),
      alt: fields.text({ label: 'Alt text', description: 'Describe the photo. Leave empty only for pure decoration.' }),
    },
    { label }
  );

const photoList = (label: string, description: string) =>
  fields.array(fields.text({ label: 'Image path or URL' }), {
    label,
    description,
    itemLabel: (props) => props.value.split('/').pop() || 'Photo',
  });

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
              label: 'Hero (split headline, background photo, floating photos)',
              schema: fields.object({
                kicker: fields.text({ label: 'Kicker', description: 'Small line above the headline, e.g. the company name.' }),
                titleStart: fields.text({
                  label: 'Headline, first half',
                  description: 'Set large on the left, e.g. "Building your dreams".',
                  validation: { isRequired: true },
                }),
                titleEnd: fields.text({ label: 'Headline, second half', description: 'Set on the right, e.g. "brick by".' }),
                accent: fields.text({ label: 'Accent word', description: 'Shown in brackets in the accent color after the second half, e.g. "brick".' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                detail: fields.text({ label: 'Second blurb', multiline: true }),
                note: fields.text({ label: 'Small note', description: 'One short line, e.g. "Office in Canggu, Bali".' }),
                primaryCtaText: fields.text({ label: 'Primary button text' }),
                primaryCtaLink: fields.text({ label: 'Primary button link' }),
                secondaryCtaText: fields.text({ label: 'Secondary button text' }),
                secondaryCtaLink: fields.text({ label: 'Secondary button link' }),
                background: fields.text({
                  label: 'Background photo',
                  description: 'Image path or URL. One large landscape photo (about 1920 × 1280) behind the whole hero, softened with the page colour so the headline stays readable. Decorative.',
                }),
                photos: photoList('Floating photos', 'Up to 8 photos that drift around the headline. Decorative.'),
              }),
            },
            showcase: {
              label: 'Showcase (photo stack dealt into tiles)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word', description: 'Shown in brackets after the heading.' }),
                body: fields.text({ label: 'Body', multiline: true }),
                detail: fields.text({ label: 'Second blurb', multiline: true }),
                ctaText: fields.text({ label: 'Button text' }),
                ctaLink: fields.text({ label: 'Button link' }),
                photos: photoList('Photos', '6 to 12 photos. They repeat to fill the wall. Decorative.'),
              }),
            },
            services: {
              label: 'Services (land-to-keys index, from the Services collection)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
              }),
            },
            projects: {
              label: 'Projects (horizontal gallery of the projects marked "Show on the homepage")',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                ctaText: fields.text({ label: 'Button text' }),
                ctaLink: fields.text({ label: 'Button link' }),
              }),
            },
            facts: {
              label: 'Facts (big numbers on a navy panel)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                items: fields.array(
                  fields.object({
                    value: fields.text({ label: 'Value', description: 'e.g. "20+". Digits count up on scroll.' }),
                    label: fields.text({ label: 'Label' }),
                    detail: fields.text({ label: 'Detail', multiline: true }),
                  }),
                  { label: 'Facts', itemLabel: (props) => `${props.fields.value.value} ${props.fields.label.value}` }
                ),
              }),
            },
            pageHero: {
              label: 'Page header (inner pages: big heading, intro, optional photo)',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow', description: 'Small line above the heading, e.g. "About us".' }),
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                ctaText: fields.text({ label: 'Button text' }),
                ctaLink: fields.text({ label: 'Button link' }),
                image: photo('Photo'),
              }),
            },
            story: {
              label: 'Story (heading, paragraphs and a photo)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                body: fields.text({ label: 'Text', description: 'Separate paragraphs with an empty line.', multiline: true }),
                image: photo('Photo'),
                imageSide: fields.select({
                  label: 'Photo side',
                  options: [
                    { label: 'Right', value: 'right' },
                    { label: 'Left', value: 'left' },
                  ],
                  defaultValue: 'right',
                }),
                ctaText: fields.text({ label: 'Button text' }),
                ctaLink: fields.text({ label: 'Button link' }),
              }),
            },
            steps: {
              label: 'Steps (numbered process, e.g. the buying guide)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                items: fields.array(
                  fields.object({
                    title: fields.text({ label: 'Step title', validation: { isRequired: true } }),
                    text: fields.text({ label: 'Text', description: 'Separate paragraphs with an empty line.', multiline: true }),
                    note: fields.text({ label: 'Small note', description: 'Optional, e.g. who handles this step.' }),
                    link: fields.text({ label: 'Link', description: 'Optional, e.g. the matching service page.' }),
                  }),
                  { label: 'Steps', itemLabel: (props) => props.fields.title.value || 'Step' }
                ),
              }),
            },
            faq: {
              label: 'FAQ (questions that open on click; also sent to search engines)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                items: fields.array(
                  fields.object({
                    question: fields.text({ label: 'Question', validation: { isRequired: true } }),
                    answer: fields.text({ label: 'Answer', description: 'Separate paragraphs with an empty line.', multiline: true }),
                  }),
                  { label: 'Questions', itemLabel: (props) => props.fields.question.value || 'Question' }
                ),
              }),
            },
            projectIndex: {
              label: 'Project index (all projects with a status filter)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
              }),
            },
            inquiry: {
              label: 'Inquiry form (interest, budget, contact details; WhatsApp as the fast alternative)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                intro: fields.text({ label: 'Intro', multiline: true }),
                interest: fields.select({
                  label: 'Preselected interest',
                  options: [{ label: 'Let the visitor choose', value: '' }, ...INTERESTS],
                  defaultValue: '',
                }),
                showDetails: fields.checkbox({
                  label: 'Show office, email and WhatsApp next to the form',
                  defaultValue: true,
                }),
              }),
            },
            contact: {
              label: 'Contact (closing call to action over a rising photo wall)',
              schema: fields.object({
                heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
                accent: fields.text({ label: 'Accent word' }),
                body: fields.text({ label: 'Body', multiline: true }),
                primaryCtaText: fields.text({ label: 'Primary button text' }),
                primaryCtaLink: fields.text({ label: 'Primary button link' }),
                secondaryCtaText: fields.text({ label: 'Secondary button text' }),
                secondaryCtaLink: fields.text({ label: 'Secondary button link' }),
                photos: photoList('Wall photos', '6 or more photos for the rising wall behind the heading. They repeat to fill it. Decorative.'),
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
    projects: projectsCollection,
    services: servicesCollection,
  },
  singletons: {
    siteSettings: singleton({
      label: 'Site & Company Settings',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        agencyName: fields.text({ label: 'Company Name', defaultValue: 'Bali Builders Group' }),
        logo: fields.text({ label: 'Logo (on light)', description: 'Path or URL of the full-color logo.' }),
        logoInverse: fields.text({ label: 'Logo (on dark)', description: 'Path or URL of the white logo, used in the footer.' }),
        tagline: fields.text({
          label: 'Tagline',
          defaultValue: 'Building your dreams brick by brick.',
        }),
        contactEmail: fields.text({ label: 'Contact Email', defaultValue: '' }),
        contactPhone: fields.text({ label: 'Phone', defaultValue: '', description: 'International format. Also used for the WhatsApp button.' }),
        location: fields.text({ label: 'Office Address', defaultValue: '', multiline: true }),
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
    inquiry: inquirySingleton,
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
        services: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'URL Path' }),
          }),
          {
            label: 'Services Menu',
            description: 'Listed in the menu panel and the footer.',
            itemLabel: (props) => props.fields.label.value || 'Service',
          }
        ),
        ctaButton: fields.object(
          {
            label: fields.text({ label: 'CTA Label', defaultValue: 'Contact us' }),
            href: fields.text({ label: 'CTA URL', defaultValue: '#contact' }),
          },
          { label: 'Header CTA Button' }
        ),
        footerNotice: fields.text({
          label: 'Footer Copyright & Notice',
          defaultValue: '',
        }),
      },
    }),
  },
});
