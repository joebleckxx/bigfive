import { locales } from "@/i18n/routing";
import ReportPreview from "@/app/components/report-preview";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, trustContent } from "@/lib/site";
import { getTranslations } from "next-intl/server";
import HomeStartLink from "@/app/components/home-start-link";
import { LanguageSwitcher } from "@/app/components/ui/language-switcher";
import LegalFooter from "@/app/components/ui/legal-footer";
import Image from "next/image";
import { Brand } from "@/app/components/ui/logo";
import { BRAND } from "@/lib/brand";
import styles from "./home.module.css";
import payStyles from "./pay/pay.module.css";
import { AVATARS } from "@/lib/avatars";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({locale, namespace: "Website.home"});
  const title = t("title"), description = t("description");
  return { title, description, alternates: { canonical: `${SITE_URL}/${locale}`, languages: Object.fromEntries(locales.map(lang => [lang, `${SITE_URL}/${lang}`])) },
    openGraph: { title, description, url: `${SITE_URL}/${locale}`, siteName: BRAND.name, type: "website", images: [{ url: `${SITE_URL}/${locale}/social-image`, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}/${locale}/social-image`] } };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, tp, tw] = await Promise.all([
    getTranslations({ locale, namespace: "Home" }),
    getTranslations({ locale, namespace: "Pay" }),
    getTranslations({ locale, namespace: "Website.home" }),
  ]);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Brand />
          <LanguageSwitcher />
        </header>

        <h1 className={styles.headline}>
          <span>{t("landing.headline")}</span>
          <span className={styles.accent}>{t("landing.headlineAccent")}</span>
        </h1>

        <p className={styles.audience}>{tw("audience")}</p>

        <ul className={styles.features}>
          {(["questions", "profiles", "insights"] as const).map((feature) => (
            <li key={feature}>
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id={`home-check-${feature}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a4b3ff" />
                    <stop offset="100%" stopColor="#c4afff" />
                  </linearGradient>
                </defs>
                <path d="m5 17 8 8L28 7" stroke={`url(#home-check-${feature})`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{t(`landing.${feature}`)}</span>
            </li>
          ))}
        </ul>

        <div className={styles.action}>
          <HomeStartLink label={t("landing.cta")} locale={locale} placement="hero" className={styles.cta} />
          <p className={styles.note}>
            <Image src="/icons/shared/privacy-lock.svg" alt="" aria-hidden="true" width={17} height={17} className={styles.privacyIcon} />
            <span>{t("noteSecondary")}</span>
          </p>
        </div>

        <nav className={styles.helpLinks} aria-label={tw("nav")}><Link href={`/${locale}/how-it-works`}>{tw("how")}</Link><Link href={`/${locale}/sample-report`}>{tw("sample")}</Link></nav>

        <section className={payStyles.socialProof}>
          <Image
            src="/graphics/community-portraits.webp"
            alt={tw("communityAlt")}
            width={1600}
            height={520}
            sizes="(max-width: 640px) 78vw, 360px"
            className={payStyles.communityPortraits}
          />
          <div className={payStyles.socialCount}>
            {tp("socialProofCount").replace("+", "").toUpperCase()}<sup>+</sup>
          </div>
          <p>{tp("socialProof")}</p>
        </section>

        <HomeStartLink className={styles.reportOffer} label={`${t("landing.cta")} — ${t("reportOffer.title")}`} locale={locale} placement="report">
          <h2 id="report-offer-title">{t("reportOffer.title")}</h2>
          <div className={styles.reportPrice}>{tp("onlyOneDollarAmount")} <span>USD</span></div>
          <p className={styles.reportTerms}>{tp("note")}</p>
          <p className={`${styles.reportTerms} ${styles.secureCheckout}`}>
            <Image src="/icons/pay/secure-checkout.svg" alt="" aria-hidden="true" width={16} height={16} className="h-4 w-4 shrink-0 opacity-100" />
            <span>{tp("stripeNote")}</span>
          </p>
          <p className={styles.reportDescription}>{t("reportOffer.body")}</p>
        </HomeStartLink>

        <>
          <p className={styles.reassurance}>{tw("refund")} <Link href={`/${locale}/terms`}>{tw("refundTerms")}</Link>.</p>
          <section className={styles.details} aria-labelledby="report-details">
            <h2 id="report-details">{tw("detailsTitle")}</h2>
            <p>{tw("detailsBody")}</p>
            <p>{tw("detailsFree")}</p>
            <ReportPreview />
          </section>
          {trustContent.testimonials.length > 0 && <section className={styles.details} aria-label={tw("experiences")}>{trustContent.testimonials.map(item => <figure key={item.name + item.quote}><blockquote>{item.quote}</blockquote><figcaption>{item.name} · {item.context}</figcaption></figure>)}</section>}
          {trustContent.externalProof.length > 0 && <section className={styles.details} aria-label={tw("mentions")}>{trustContent.externalProof.map(item => <p key={item.url}><a href={item.url}>{item.title}</a> · <time dateTime={item.date}>{item.date}</time></p>)}</section>}
        </>

        <section className={payStyles.profilesTeaser} aria-labelledby="profiles-teaser-title">
          <h2 id="profiles-teaser-title" className={payStyles.profilesTeaserTitle}>
            {t("avatarTeaser.title")}
          </h2>
          <p className={payStyles.profilesTeaserBody}>{t("avatarTeaser.body")}</p>
          <div className={payStyles.avatarWindow}>
            <div className={payStyles.avatarCollage}>
              {[6, 4, 15, 13, 1].map((avatar) => (
                <Image key={avatar} src={AVATARS[avatar]} alt={tw("avatarAlt", {number: avatar})} width={112} height={112} sizes="112px" className={payStyles.teaserAvatar} />
              ))}
            </div>
          </div>
          <p className={payStyles.profilesTeaserCaption}>{tp("profilesTeaserCaption")}</p>
        </section>

        <>
          <section className={styles.details}><h2>{tw("moreTitle")}</h2><p><Link href={`/${locale}/how-it-works`}>{tw("moreHow")}</Link>, {tw("moreBody")}</p><p><Link href={`/${locale}/pricing`}>{tw("morePricing")}</Link>.</p></section>
          {trustContent.founder && <section className={styles.details}><h2>{tw("founderTitle")}</h2><p>{trustContent.founder.story}</p><Link href={`/${locale}/about`}>{tw("meetFounder", {name: trustContent.founder.name})}</Link></section>}
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [
            { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: BRAND.name, url: SITE_URL, logo: `${SITE_URL}/images/brand-j-green.png`, email: "support@hellotmj.com" },
            { "@type": "Product", name: t("reportOffer.title"), description: tw("detailsBody"), image: `${SITE_URL}/${locale}/social-image`, category: "Personality report", brand: { "@id": `${SITE_URL}/#organization` }, offers: { "@type": "Offer", price: "1.00", priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${SITE_URL}/${locale}/pricing` } }
          ] }).replace(/</g, "\\u003c") }} />
        </>
        <LegalFooter showExplore />
      </div>
    </main>
  );
}
