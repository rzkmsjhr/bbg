/**
 * Projects and services from Keystatic (src/content/projects, src/content/services).
 * Pages read them only through these helpers, so sorting and URLs live in one place.
 */
import { reader } from './keystatic';
import { PROJECT_STATUSES } from './cms/projects-schema';
import { photoSource, type PhotoSource } from './media';

export const PROJECTS_PATH = '/projects/';
export const SERVICES_PATH = '/services/';
export const projectUrl = (slug: string) => `${PROJECTS_PATH}${slug}/`;
export const serviceUrl = (slug: string) => `${SERVICES_PATH}${slug}/`;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]['value'];
export const statusLabel = (value: string) => PROJECT_STATUSES.find((s) => s.value === value)?.label ?? value;

type ProjectEntry = NonNullable<Awaited<ReturnType<typeof reader.collections.projects.read>>>;
type ServiceEntry = NonNullable<Awaited<ReturnType<typeof reader.collections.services.read>>>;

export type Project = ProjectEntry & {
  slug: string;
  url: string;
  statusLabel: string;
  coverSrc?: PhotoSource;
  photos: Array<{ src: PhotoSource; alt: string }>;
};

export type Service = ServiceEntry & {
  slug: string;
  url: string;
  coverSrc?: PhotoSource;
  photos: Array<{ src: PhotoSource; alt: string }>;
};

const byOrder = <T extends { order: number | null }>(a: T, b: T) => (a.order ?? 10) - (b.order ?? 10);

const galleryPhotos = (items: ReadonlyArray<{ image: string | null; alt: string }>) =>
  items
    .map((g) => ({ src: photoSource(g.image), alt: g.alt }))
    .filter((g): g is { src: PhotoSource; alt: string } => !!g.src);

function toService(slug: string, entry: ServiceEntry): Service {
  return { ...entry, slug, url: serviceUrl(slug), coverSrc: photoSource(entry.cover), photos: galleryPhotos(entry.gallery) };
}

function toProject(slug: string, entry: ProjectEntry): Project {
  const coverSrc = photoSource(entry.cover);
  const gallery = galleryPhotos(entry.gallery);
  return {
    ...entry,
    slug,
    url: projectUrl(slug),
    statusLabel: statusLabel(entry.status),
    coverSrc,
    // The cover leads the gallery, so the lightbox shows every photo of the project.
    photos: coverSrc ? [{ src: coverSrc, alt: entry.coverAlt || entry.name }, ...gallery] : gallery,
  };
}

export async function getProjects(): Promise<Project[]> {
  const all = await reader.collections.projects.all();
  return all
    .map(({ slug, entry }) => toProject(slug, entry))
    .sort((a, b) => byOrder(a, b) || a.name.localeCompare(b.name));
}

export async function getProject(slug: string): Promise<Project | null> {
  const entry = await reader.collections.projects.read(slug);
  return entry ? toProject(slug, entry) : null;
}

export async function getServices(): Promise<Service[]> {
  const all = await reader.collections.services.all();
  return all
    .map(({ slug, entry }) => toService(slug, entry))
    .sort((a, b) => byOrder(a, b) || a.title.localeCompare(b.title));
}

export async function getService(slug: string): Promise<Service | null> {
  const entry = await reader.collections.services.read(slug);
  return entry ? toService(slug, entry) : null;
}

/** Statuses that at least one project has, in the filter's order. */
export function usedStatuses(projects: Project[]) {
  return PROJECT_STATUSES.filter((s) => projects.some((p) => p.status === s.value));
}

export async function getInquirySettings() {
  try {
    return await reader.singletons.inquiry.read();
  } catch {
    return null;
  }
}
