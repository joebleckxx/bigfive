"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/navigation";
import styles from "./language-switcher.module.css";
import { locales, type Locale } from "@/i18n/routing";

const LABEL: Record<Locale, string> = {
  en: "EN",
  pl: "PL",
  sv: "SV",
  es: "ES",
  de: "DE",
  fr: "FR",
  pt: "PT",
};

export function LanguageSwitcher() {
  const t = useTranslations("Website.nav");
  const active = useLocale() as Locale;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const items = useMemo(
    () => locales.map((l) => ({ locale: l, label: LABEL[l] })),
    []
  );

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!open) return;
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeLabel = LABEL[active] ?? "EN";

  return (
    <div ref={ref} className="relative">
      {/* Trigger (very subtle) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("language")}
      >
        {activeLabel}
        <span className="ml-1.5 text-white/35">▾</span>
      </button>

      {/* Dropdown (only letters) */}
      {open ? (
        <div
          className="absolute right-0 z-50 mt-2
            rounded-xl border border-white/10
            bg-[#0B0C14]/90 backdrop-blur-xl
            shadow-xl overflow-hidden"
          role="menu"
        >
          <div className="flex flex-col p-1">
            {items
              .filter((i) => i.locale !== active)
              .map((item) => (
                <Link
                  key={item.locale}
                  href={pathname}
                  locale={item.locale}
                  onClick={() => setOpen(false)}
                  className={styles.option}
                  role="menuitem"
                >
                  {item.label}
                </Link>
              ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
