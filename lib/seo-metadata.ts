import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/i18n/routing';
import { SITE_URL } from '@/lib/site';
import overrides from './seo-copy.json';

export const SEO_PAGES = {
  home: '', pricing: 'pricing', how: 'how-it-works', sample: 'sample-report',
  about: 'about', compare16: 'vs/16personalities', compareMind: 'vs/mindtypo',
  privacy: 'privacy', terms: 'terms',
} as const;
export type SeoPage = keyof typeof SEO_PAGES;
const copy = overrides as Record<Locale, Partial<Record<SeoPage, {title?: string; description?: string}>>>;

// Keep search snippets separate from the visible headings and introductory copy.
export async function getPageSeo(locale: string, page: SeoPage) {
  if (!locales.some(value => value === locale)) notFound();
  const t = await getTranslations({locale, namespace: 'Website'});
  const custom = copy[locale as Locale][page];
  const legal = page === 'privacy' || page === 'terms';
  const title = custom?.title ?? (page === 'home' ? t('home.title') : `${t(`titles.${page}`)} | tellmejoe.`);
  const description = custom?.description ?? (page === 'home' ? t('home.description') : t(`descriptions.${page}`));
  const suffix = SEO_PAGES[page] ? `/${SEO_PAGES[page]}` : '';
  const url = `${SITE_URL}/${locale}${suffix}`;
  return {title, description, url, legal, suffix};
}

export async function pageMetadata(locale: string, page: SeoPage): Promise<Metadata> {
  const {title, description, url, legal, suffix} = await getPageSeo(locale, page);
  return {
    title: {absolute: title}, description,
    alternates: {
      canonical: url,
      // The legal documents are still English; do not claim translated versions.
      ...(!legal && {languages: Object.fromEntries(locales.map(lang => [lang, `${SITE_URL}/${lang}${suffix}`]))}),
    },
    openGraph: {title, description, url, siteName: 'tellmejoe.', type: 'website', images: [{url: `${SITE_URL}/${locale}/social-image`, width:1200, height:630, alt:title}]},
    twitter: {card:'summary_large_image', title, description, images:[`${SITE_URL}/${locale}/social-image`]},
  };
}
