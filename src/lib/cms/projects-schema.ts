/**
 * Keystatic schema for projects, services and the inquiry form settings.
 * Browser-safe (imported by keystatic.config.ts): no process.env here.
 *
 * Photos are uploaded through the CMS into src/assets/<collection>/<slug>/, so the
 * build can resize them and serve WebP/AVIF (src/lib/media.ts).
 */
import { collection, fields, singleton } from '@keystatic/core';

/** Project statuses, in the order the projects filter shows them. */
export const PROJECT_STATUSES = [
  { label: 'For sale', value: 'for-sale' },
  { label: 'Under construction', value: 'under-construction' },
  { label: 'Coming soon', value: 'coming-soon' },
  { label: 'Sold out', value: 'sold-out' },
  { label: 'Completed', value: 'completed' },
  // For projects whose status the team has not confirmed yet. Visitors are asked to inquire.
  { label: 'Ask for availability', value: 'on-request' },
] as const;

/** What a visitor wants. The brief's three answers; labels are editable in Inquiry Form settings. */
export const INTERESTS = [
  { label: 'Buy', value: 'buy' },
  { label: 'Build', value: 'build' },
  { label: 'Invest', value: 'invest' },
] as const;

const image = (label: string, dir: string, description?: string) =>
  fields.image({ label, description, directory: `src/assets/${dir}`, publicPath: `/src/assets/${dir}/` });

const gallery = (dir: string) =>
  fields.array(
    fields.object({
      image: image('Photo', dir),
      alt: fields.text({ label: 'Alt text', description: 'What the photo shows, e.g. "Pool deck of villa 2 at dusk".' }),
    }),
    { label: 'Gallery', itemLabel: (props) => props.fields.alt.value || 'Photo' },
  );

const interestSelect = (label: string, description: string) =>
  fields.select({
    label,
    description,
    options: [{ label: 'Let the visitor choose', value: '' }, ...INTERESTS],
    defaultValue: '',
  });

export const projectsCollection = collection({
  label: 'Projects',
  slugField: 'name',
  path: 'src/content/projects/*',
  format: { contentField: 'description' },
  entryLayout: 'content',
  columns: ['name', 'status', 'location'],
  previewUrl: '/projects/{slug}/',
  schema: {
    name: fields.slug({
      name: { label: 'Project name', validation: { isRequired: true } },
      slug: { label: 'URL slug', description: 'Lowercase words and dashes. Changing it breaks old links: add a redirect.' },
    }),
    status: fields.select({ label: 'Status', options: [...PROJECT_STATUSES], defaultValue: 'on-request' }),
    location: fields.text({ label: 'Location', description: 'Area, e.g. "Bingin, Uluwatu".' }),
    mapPlace: fields.text({
      label: 'Map: place',
      description:
        'What to look up on Google Maps: an area ("Bingin, Uluwatu, Bali"), an address, or coordinates. Leave empty to show no map.',
    }),
    mapExact: fields.checkbox({
      label: 'Map: this is the exact location',
      description: 'Leave off when the place is only the area. The page then says the map shows the area.',
      defaultValue: false,
    }),
    summary: fields.text({
      label: 'Summary',
      description: 'One or two sentences. Shown on project cards and used as the meta description.',
      multiline: true,
      validation: { length: { max: 240 } },
    }),
    facts: fields.array(
      fields.object({
        label: fields.text({ label: 'Label', description: 'e.g. "Bedrooms", "Land", "Ownership", "Handover".' }),
        value: fields.text({ label: 'Value', description: 'As stated by the team. Never estimate.' }),
      }),
      {
        label: 'Key facts',
        description: 'Shown at a glance at the top of the project page. Only confirmed facts.',
        itemLabel: (props) => `${props.fields.label.value || 'Fact'}: ${props.fields.value.value || ''}`,
      },
    ),
    highlights: fields.array(fields.text({ label: 'Highlight' }), {
      label: 'Highlights',
      description: 'Short features, e.g. "Private pool".',
      itemLabel: (props) => props.value || 'Highlight',
    }),
    cover: image('Cover photo', 'projects', 'Landscape, at least 1600px wide. Used on cards, the page header and social previews.'),
    coverAlt: fields.text({ label: 'Cover alt text' }),
    gallery: gallery('projects'),
    inquiryInterest: interestSelect(
      'Inquiry: preselected interest',
      'The project page ends with an inquiry about this project. Preselect what most visitors want here.',
    ),
    featured: fields.checkbox({ label: 'Show on the homepage', defaultValue: true }),
    order: fields.integer({ label: 'Order', description: 'Lower numbers come first.', defaultValue: 10 }),
    description: fields.markdoc({
      label: 'Description',
      options: { image: { directory: 'src/assets/projects', publicPath: '/src/assets/projects/' } },
    }),
  },
});

export const servicesCollection = collection({
  label: 'Services',
  slugField: 'title',
  path: 'src/content/services/*',
  format: { contentField: 'body' },
  entryLayout: 'content',
  columns: ['title', 'order'],
  previewUrl: '/services/{slug}/',
  schema: {
    title: fields.slug({
      name: { label: 'Service name', validation: { isRequired: true } },
      slug: { label: 'URL slug', description: 'Lowercase words and dashes. Changing it breaks old links: add a redirect.' },
    }),
    stage: fields.text({
      label: 'Stage in the journey',
      description: 'Where this service sits between land and keys, e.g. "The land". Shown above the name.',
    }),
    summary: fields.text({
      label: 'Summary',
      description: 'One or two sentences. Shown in lists and used as the meta description.',
      multiline: true,
      validation: { length: { max: 240 } },
    }),
    includes: fields.array(
      fields.object({
        title: fields.text({ label: 'Title' }),
        text: fields.text({ label: 'Text', multiline: true }),
      }),
      { label: 'What is included', itemLabel: (props) => props.fields.title.value || 'Item' },
    ),
    cover: image('Cover photo', 'services', 'Landscape, at least 1600px wide.'),
    coverAlt: fields.text({ label: 'Cover alt text' }),
    gallery: gallery('services'),
    inquiryInterest: interestSelect('Inquiry: preselected interest', 'The service page ends with an inquiry. Preselect the usual interest.'),
    order: fields.integer({ label: 'Order', description: 'Position in the land-to-keys journey. Lower comes first.', defaultValue: 10 }),
    body: fields.markdoc({
      label: 'Body',
      options: { image: { directory: 'src/assets/services', publicPath: '/src/assets/services/' } },
    }),
  },
});

export const inquirySingleton = singleton({
  label: 'Inquiry Form',
  path: 'src/content/settings/inquiry',
  format: { data: 'json' },
  schema: {
    interests: fields.object(
      {
        buy: fields.text({ label: 'Label for "buy"', defaultValue: 'Buy a villa' }),
        build: fields.text({ label: 'Label for "build"', defaultValue: 'Build on my land' }),
        invest: fields.text({ label: 'Label for "invest"', defaultValue: 'Invest' }),
      },
      { label: 'Interest options', description: 'The three answers stay buy, build and invest; only the labels change.' },
    ),
    budgets: fields.array(fields.text({ label: 'Budget range' }), {
      label: 'Budget ranges',
      description: 'Shown as the budget options, in this order.',
      itemLabel: (props) => props.value || 'Range',
    }),
    successTitle: fields.text({ label: 'Thank-you heading', defaultValue: 'Thank you, we have your message' }),
    successText: fields.text({ label: 'Thank-you text', multiline: true }),
    privacyNote: fields.text({ label: 'Privacy note under the button', multiline: true }),
  },
});
