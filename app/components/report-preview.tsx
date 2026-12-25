import { useTranslations } from "next-intl";
import Image from "next/image";
import profileScreen from "@/public/graphics/1.png";
import detailScreen from "@/public/graphics/2.png";
import traitsScreen from "@/public/graphics/3.png";
import styles from "./report-preview.module.css";

export default function ReportPreview() {
  const t = useTranslations("Website.preview");
  return (
    <figure className={styles.preview} aria-label={t("label")}>
      <div className={styles.stage}>
        <div className={styles.profile}>
          <Image
            src={profileScreen}
            alt={t("profileAlt")}
            sizes="(max-width: 640px) 40vw, 330px"
            className={styles.screen}
          />
        </div>
        <div className={styles.detail}>
          <Image
            src={detailScreen}
            alt={t("detailAlt")}
            sizes="(max-width: 640px) 40vw, 330px"
            className={styles.screen}
          />
        </div>
        <div className={styles.traits}>
          <Image
            src={traitsScreen}
            alt={t("traitsAlt")}
            sizes="(max-width: 640px) 40vw, 330px"
            className={styles.screen}
          />
        </div>
      </div>
      <figcaption className={styles.caption}>
        {t("caption")} <span>{t("languageNote")}</span>
      </figcaption>
    </figure>
  );
}
