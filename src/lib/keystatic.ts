import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export type PageSection = {
  discriminant:
    | 'hero'
    | 'services'
    | 'features'
    | 'stats'
    | 'caseStudies'
    | 'testimonials'
    | 'pricing'
    | 'ctaBanner'
    | 'richText';
  value: Record<string, any>;
};

export type PageData = {
  slug: string;
  title: string;
  description?: string;
  sections?: PageSection[];
};

export async function getPage(slug: string) {
  try {
    const page = await reader.collections.pages.read(slug);
    return page;
  } catch (error) {
    console.error(`Error reading page ${slug}:`, error);
    return null;
  }
}

export async function getAllPages() {
  try {
    const pages = await reader.collections.pages.all();
    return pages;
  } catch (error) {
    console.error('Error reading all pages:', error);
    return [];
  }
}

export async function getSiteSettings() {
  try {
    const settings = await reader.singletons.siteSettings.read();
    return settings;
  } catch (error) {
    console.error('Error reading site settings:', error);
    return null;
  }
}

export async function getNavigation() {
  try {
    const nav = await reader.singletons.navigation.read();
    return nav;
  } catch (error) {
    console.error('Error reading navigation:', error);
    return null;
  }
}
