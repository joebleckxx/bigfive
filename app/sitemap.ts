import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/routing';
import { AUDIT_UPDATED, CONTENT_PATHS, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  // Result/pay pages depend on a visitor's saved test and are not discovery destinations.
  const localized = locales.flatMap(locale => ['', '/privacy', '/terms'].map(path => ({url:`${SITE_URL}/${locale}${path}`})));
  return [...localized, ...locales.flatMap(locale => CONTENT_PATHS.map(path => ({url:`${SITE_URL}/${locale}/${path}`,lastModified:AUDIT_UPDATED})))];
}
