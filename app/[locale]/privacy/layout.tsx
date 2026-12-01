import type { ReactNode } from 'react';
import { pageMetadata, getPageSeo } from '@/lib/seo-metadata';
import { pageSchema, jsonLd } from '@/lib/structured-data';

type Props = {params: Promise<{locale: string}>; children: ReactNode};
export async function generateMetadata({params}: Pick<Props, 'params'>) {
  const {locale} = await params;
  return pageMetadata(locale, 'privacy');
}
export default async function LegalLayout({children, params}: Props) {
  const {locale} = await params;
  const {title, description, url} = await getPageSeo(locale, 'privacy');
  return <>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLd(pageSchema({
    page: 'privacy', locale, url, name: title, description,
  }))}} /></>;
}
