"use client";

import { useTranslations } from "next-intl";
import { BRAND } from "@/lib/brand";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function LegalFooter({ showExplore = false }: { showExplore?: boolean }) {
  const tw = useTranslations("Website.nav");
  const params = useParams();
  const locale = (params?.locale as string) || "en";

  const labels: Record<string, { privacy: string; terms: string; support: string }> = {
    en: { privacy: "Privacy", terms: "Terms", support: "Support" },
    pl: { privacy: "Prywatność", terms: "Regulamin", support: "Kontakt" },
    sv: { privacy: "Integritet", terms: "Villkor", support: "Support" },
    de: { privacy: "Datenschutz", terms: "AGB", support: "Support" },
    fr: { privacy: "Confidentialité", terms: "Conditions", support: "Support" },
    es: { privacy: "Privacidad", terms: "Términos", support: "Soporte" },
    pt: { privacy: "Privacidade", terms: "Termos", support: "Suporte" },
  };

  const t = labels[locale] ?? labels.en;

  return (
    <footer className="tmj-footer mt-10 border-t border-[#FFFFFF33] pt-6">
      <nav aria-label={tw("footer")} className="mx-auto flex max-w-[35rem] flex-wrap justify-center gap-x-5 gap-y-1 text-[0.8125rem]">
        <Link href={`/${locale}`} className="inline-flex min-h-11 items-center tmj-editorial-link">{tw("home")}</Link>
        {showExplore && [["pricing", "pricing"], ["sample-report", "sample"], ["how-it-works", "how"], ["about", "about"], ["vs/16personalities", "compare16"], ["vs/mindtypo", "compareMind"]].map(([path,label]) => (
          <Link key={path} href={`/${locale}/${path}`} className="inline-flex min-h-11 items-center tmj-editorial-link">{tw(label)}</Link>
        ))}
        <Link href={`/${locale}/privacy`} className="inline-flex min-h-11 items-center tmj-editorial-link">{t.privacy}</Link>
        <Link href={`/${locale}/terms`} className="inline-flex min-h-11 items-center tmj-editorial-link">{t.terms}</Link>
        <a href="mailto:support@hellotmj.com" className="inline-flex min-h-11 items-center tmj-editorial-link">{t.support}</a>
      </nav>

      <p className="mt-5 text-center text-xs text-white/60">
        <span className="text-[0.8125rem]">{BRAND.name}</span> © {new Date().getFullYear()}
      </p>
    </footer>
  );
}
