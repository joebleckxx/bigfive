import { pageMetadata, type SeoPage } from "@/lib/seo-metadata";
import { pageSchema, jsonLd, organizationSchema } from "@/lib/structured-data";
import ReportPreview from '@/app/components/report-preview';
import TMJBackground from '@/app/components/ui/background';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { locales } from '@/i18n/routing';
import { Brand } from '@/app/components/ui/logo';
import { LanguageSwitcher } from '@/app/components/ui/language-switcher';
import LegalFooter from '@/app/components/ui/legal-footer';
import HomeStartLink from '@/app/components/home-start-link';
import { AUDIT_UPDATED, CONTENT_PATHS, SITE_URL, trustContent } from '@/lib/site';
import styles from './info.module.css';

type Params = { locale: string; info: string[] };
const messageIds: Record<string, Exclude<SeoPage, 'home' | 'privacy' | 'terms'>> = {
  pricing: 'pricing', 'how-it-works': 'how', 'sample-report': 'sample',
  about: 'about', 'vs/16personalities': 'compare16', 'vs/mindtypo': 'compareMind',
};
function isValid(locale: string, path: string) {
  return locales.some(value => value === locale) && CONTENT_PATHS.includes(path);
}
export function generateStaticParams() {
  return locales.flatMap(locale => CONTENT_PATHS.map(path => ({ locale, info: path.split('/') })));
}
export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const {locale, info} = await params; const path = info.join('/');
  if (!isValid(locale, path)) return {robots:{index:false,follow:false}};
  return pageMetadata(locale, messageIds[path]);
}

export default async function InfoPage({params}: {params: Promise<Params>}) {
  const {locale,info} = await params; const path = info.join('/');
  if (!isValid(locale, path)) notFound();
  const t = await getTranslations({locale, namespace:'Website'});
  const href = (route: string) => `/${locale}/${route}`;
  const faq = t.raw('faq') as {question: string; answer: string}[];
  const features = t.raw('pricing.features') as string[];
  const competitor = path.endsWith('mindtypo') ? 'mind' : 'sixteen';
  const date = new Intl.DateTimeFormat(locale, {dateStyle:'long', timeZone:'UTC'}).format(new Date(AUDIT_UPDATED));
  return <main className={styles.shell}><TMJBackground /><div className={styles.page}>
    <header className={styles.header}><Brand /><LanguageSwitcher /></header>
    {path !== 'how-it-works' && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLd(pageSchema({
      page: messageIds[path] as Exclude<SeoPage, 'home' | 'how' | 'privacy' | 'terms'>,
      locale, url: `${SITE_URL}/${locale}/${path}`, name: t(`titles.${messageIds[path]}`),
      description: t(`descriptions.${messageIds[path]}`),
    }))}} />}
    <article>
      <h1>{t(`titles.${messageIds[path]}`)}</h1>
      <p className={styles.intro}>{t(`descriptions.${messageIds[path]}`)}</p>
      {path === 'how-it-works' && <>
        <p>{t('howIntro')}</p>
        {faq.map(item=><section key={item.question}><h2>{item.question}</h2><p>{item.answer}</p></section>)}
        <p><Link href={href('privacy')}>{t('common.privacy')}</Link> · <Link href={href('terms')}>{t('common.refundTerms')}</Link></p>
        <script type='application/ld+json' dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@graph':[organizationSchema(),{'@type':'FAQPage','@id':`${SITE_URL}/${locale}/${path}#webpage`,url:`${SITE_URL}/${locale}/${path}`,inLanguage:locale,mainEntity:faq.map(item=>({'@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer}}))}]})}} />
        <h2>{t('common.compare')}</h2><p><Link href={href('vs/16personalities')}>{t('titles.compare16')}</Link> · <Link href={href('vs/mindtypo')}>{t('titles.compareMind')}</Link></p>
      </>}
      {path === 'pricing' && <>
        <div className={styles.grid}>
          <section className={styles.card}><h2>{t('pricing.freeTitle')}</h2><p>{t('pricing.freeBody')}</p><p>{t('pricing.paidNotice')}</p></section>
          <section className={styles.card}><h2>{t('pricing.paidTitle')}</h2><p>{t('pricing.paidBody')}</p><ul>{features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
        </div>
        <h2>{t('pricing.buyTitle')}</h2><p>{t('pricing.buyBody')} <Link href={href('sample-report')}>{t('common.sample')}</Link>.</p>
        <h2>{t('pricing.paymentTitle')}</h2><p>{t('pricing.paymentBody')}</p><p>{t('pricing.refund')} <Link href={href('terms')}>{t('pricing.refundLink')}</Link>.</p>
        <h2>{t('pricing.valueTitle')}</h2><p>{t('pricing.valueBody')} <Link href={href('vs/mindtypo')}>{t('pricing.compareLink')}</Link>.</p>
      </>}
      {path === 'sample-report' && <>
        <ReportPreview />
        <h2>{t('sample.title')}</h2><p>{t('sample.body')}</p><p>{t('sample.included')}</p>
      </>}
      {path === 'about' && <>
        <h2>{t('about.title')}</h2><p>{t('about.body')}</p>
        <h2>{t('about.operatorTitle')}</h2><p>{t('about.operatorBody')} <Link href={href('terms')}>{t('common.terms')}</Link>.</p>
        {trustContent.founder && <section><h2>{trustContent.founder.name}</h2><Image src={trustContent.founder.photo} alt={trustContent.founder.name} width={160} height={160}/><p>{trustContent.founder.story}</p><a href={trustContent.founder.profileUrl}>{t('common.founder')}</a></section>}
        <h2>{t('about.contactTitle')}</h2><p>{t('about.contactBody').split('support@hellotmj.com').map((part, index) => index === 0 ? part : <span key={index}><a href='mailto:support@hellotmj.com'>support@hellotmj.com</a>{part}</span>)}</p>
        <p><Link href={href('how-it-works')}>{t('about.howLink')}</Link>.</p>
      </>}
      {path.startsWith('vs/') && <>
        <p>{t('comparison.intro')}</p>
        <div className={styles.tableWrap}><table><caption>{t('comparison.caption')}</caption><thead><tr><th scope='col'>{t('comparison.feature')}</th><th scope='col'>tellmejoe.</th><th scope='col'>{competitor === 'mind'?'MindTypo':'16Personalities'}</th></tr></thead><tbody>
          {(['time', 'free', 'paid', 'framework'] as const).map(row => {
            const suffix = row[0].toUpperCase() + row.slice(1);
            return <tr key={row}><th scope='row'>{t(`comparison.${row}`)}</th><td>{t(`comparison.our${suffix}`)}</td><td>{t(`comparison.${competitor}${suffix}`)}</td></tr>;
          })}
        </tbody></table></div>
        <h2>{t('comparison.depthTitle')}</h2><p>{t(`comparison.${competitor}Depth`)}</p>
        <h2>{t('comparison.sourcesTitle')}</h2><p>{t('comparison.sourcesBody', {date})}</p>
        {competitor === 'mind'?<p><a href='https://www.mindtypo.com/en'>{t('comparison.mindSource')}</a> · <a href='https://www.mindtypo.com/en/pricing'>{t('comparison.mindPrice')}</a></p>:<p><a href='https://www.16personalities.com/articles/how-to-take-a-personality-test'>{t('comparison.sixteenSource')}</a> · <a href='https://www.16personalities.com/premium/career-suite'>{t('comparison.sixteenPrice')}</a></p>}
        <p><Link href={href('sample-report')}>{t('common.sample')}</Link> · <Link href={href('how-it-works')}>{t('common.methodology')}</Link></p>
      </>}
      <p className={styles.date}><time dateTime={AUDIT_UPDATED}>{t('common.updated', {date})}</time></p>
      <HomeStartLink label={t('common.start')} locale={locale} placement="bottom" className={styles.download}/>
    </article>
    <LegalFooter showExplore />
  </div></main>;
}
