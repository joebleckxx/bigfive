import { SITE_URL, AUDIT_UPDATED } from '@/lib/site';
import type { SeoPage } from '@/lib/seo-metadata';

// Add only public profiles confirmed as owned by tellmejoe.; omit until supplied.
export const organizationProfiles: string[] = [];

export function organizationSchema() {
  return {
    '@type': 'Organization', '@id': `${SITE_URL}/#organization`,
    name: 'tellmejoe.', url: SITE_URL, logo: `${SITE_URL}/images/brand-j-green.png`,
    email: 'support@hellotmj.com',
    ...(organizationProfiles.length > 0 && {sameAs: organizationProfiles}),
  };
}

export function pageSchema({page, locale, url, name, description}: {
  page: Exclude<SeoPage, 'home' | 'how'>; locale: string; url: string; name: string; description: string;
}) {
  const legal = page === 'privacy' || page === 'terms';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema(),
      {
        '@type': page === 'about' ? 'AboutPage' : 'WebPage',
        '@id': `${url}#webpage`, url, name, description,
        inLanguage: legal ? 'en' : locale,
        dateModified: legal ? '2026-02-12' : AUDIT_UPDATED,
        publisher: {'@id': `${SITE_URL}/#organization`},
        ...(page === 'about' && {about: {'@id': `${SITE_URL}/#organization`}}),
      },
    ],
  };
}

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
