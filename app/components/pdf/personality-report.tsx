import React from "react";
// Advance widths (em units) from the bundled Liberation Sans regular/bold fonts.
import fontMetrics from "./font-metrics.json";
import { BRAND } from "@/lib/brand";
import { Document, Page, Text, View, StyleSheet, Image, Svg, Circle, Defs, LinearGradient, Stop, Rect, Path, Font } from "@react-pdf/renderer";

export type PdfProfileSection = {
  key: string;
  title: string;
  lines: string[];
};

export type PdfReportData = {
  brandTitle: string;
  brandSubtitle: string;
  generatedLabel: string;
  dateISO: string;
  logoImageUrl?: string;
  bigFiveIconUrl?: string;

  titleBefore: string;
  titleAccent: string;
  subtitle: string;

  profileLabel: string;

  typeName: string;
  typeDescription: string;
  avatarUrl?: string;

  traitsTitle: string;
  bigFive: Array<{
    key: string;
    label: string;
    value: number;
    note?: string;
    leftPole?: string;
    rightPole?: string;
  }>;

  // ✅ 6 sections (core/daily/strengths/watchOut/underPressure/relationships)
  profileSections: PdfProfileSection[];

  // ✅ PDF-only legal line (use Result.pdf.disclaimer)
  disclaimer: string;
};

// The homepage previews use Arial. Liberation Sans preserves its metrics and
// embeds accented glyphs, with an open font license bundled in public/fonts.
if (typeof window !== "undefined") {
  const base = window.location.origin;
  Font.register({ family: "ReportSans", fonts: [
    { src: `${base}/fonts/LiberationSans-Regular.ttf`, fontWeight: 400 },
    { src: `${base}/fonts/LiberationSans-Bold.ttf`, fontWeight: 700 },
    { src: `${base}/fonts/LiberationSans-Italic.ttf`, fontStyle: "italic" },
  ] });
}
Font.registerHyphenationCallback((word) => [word]);

const C = { bg: "#0d0c14", card: "#191829", border: "#232232", text: "#c2c1c8" };
const SECTION_ICON_SIZE = 24;
const SECTION_ICON_OPACITY = 1;
const SECTION_ICON_COLORS = {
  core: "#59CA73", daily: "#57D6FF", strengths: "#7CB6FF",
  watchOut: "#A58EFF", underPressure: "#C57EFF", relationships: "#F582AE"
} as const;
const TRAIT_COLORS: Record<string, [string, string, string]> = {
  S: ["#20C979", "#42D65A", "#7BE58C"],
  E: ["#4ED7FF", "#69C8FF", "#86E0FF"],
  O: ["#7D66FF", "#A67EFF", "#C68BFF"],
  C: ["#F25FB3", "#FF7DCC", "#FF9FB8"],
  A: ["#FF9B5F", "#FFB15B", "#FFD08A"]
};
// A4 is the same aspect ratio as the three homepage screenshots. Dimensions
// below are their desktop proportions scaled uniformly to PDF points.
const styles = StyleSheet.create({
  page: { minHeight: 841.89, maxHeight: 841.89, padding: 11, paddingTop: 14, paddingBottom: 16, fontFamily: "ReportSans", backgroundColor: C.bg, color: C.text },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 40, padding: 23 },
  profile: { height: 342, alignItems: "center", paddingTop: 32, marginBottom: 36 },
  avatar: { width: 180, height: 180, borderRadius: 90, objectFit: "cover" },
  typeName: { fontSize: 34, fontWeight: 700, color: "#ffffff", textAlign: "center", marginTop: 27 },
  typeDesc: { fontSize: 16, fontStyle: "italic", color: "#b8b7c0", textAlign: "center", marginTop: 12, lineHeight: 1.25 },
  sections: { flexGrow: 1, gap: 18 },
  section: { flexGrow: 1, justifyContent: "center" },
  psTitleRow: { flexDirection: "row", alignItems: "center", minHeight: 58, padding: 16, borderRadius: 18, borderLeftWidth: 2, marginBottom: 14, overflow: "hidden" },
  titleTint: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0 },
  psIconWrap: { width: 24, marginRight: 17 },
  psKicker: { flex: 1, fontSize: 15.5, fontWeight: 700, letterSpacing: 0.7, textTransform: "uppercase", color: "#e5e5ec" },
  psBody: { fontSize: 16, lineHeight: 1.6 },
  traits: { flexGrow: 1, paddingTop: 37, paddingBottom: 30 },
  traitsTitle: { fontSize: 16, letterSpacing: 2, textTransform: "uppercase", textAlign: "center", color: "#f1f0f5" },
  circles: { flexDirection: "row", marginTop: 46, marginBottom: 46 },
  circleItem: { flex: 1, alignItems: "center" },
  ring: { width: 96, height: 96, alignItems: "center", justifyContent: "center" },
  ringSvg: { position: "absolute", left: 0, top: 0, width: 96, height: 96 },
  ringValue: { fontSize: 24, color: "#ffffff" },
  circleLabel: { fontSize: 16, textAlign: "center", marginTop: 20 },
  circlePole: { fontSize: 16, textAlign: "center", marginTop: 9 },
  bars: { borderTopWidth: 1, borderTopColor: "#33313f", paddingTop: 29, flexGrow: 1, justifyContent: "space-between" },
  barTop: { flexDirection: "row", justifyContent: "space-between", fontSize: 16, color: "#e9e8ee" },
  bar: { height: 11, marginTop: 16, borderRadius: 6, backgroundColor: "#302e3e", overflow: "hidden" },
  poles: { flexDirection: "row", justifyContent: "space-between", marginTop: 11, fontSize: 14, color: "#7c7988" },
  disclaimer: { fontSize: 6, color: "#777481", textAlign: "center", marginTop: 4, lineHeight: 1.2 },
});
function clampPct(n: number) { return Math.max(0, Math.min(100, Math.round(n))); }

function SectionIcon({ sectionKey }: { sectionKey: string }) {
  const color =
    SECTION_ICON_COLORS[sectionKey as keyof typeof SECTION_ICON_COLORS] ??
    SECTION_ICON_COLORS.core;
  const pathProps = {
    stroke: color,
    strokeOpacity: SECTION_ICON_OPACITY,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.6,
    fill: "none"
  };

  switch (sectionKey) {
    case "core":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M12 18V5" />
          <Path {...pathProps} d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" />
          <Path {...pathProps} d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5" />
          <Path {...pathProps} d="M17.997 5.125a4 4 0 0 1 2.526 5.77" />
          <Path {...pathProps} d="M18 18a4 4 0 0 0 2-7.464" />
          <Path {...pathProps} d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517" />
          <Path {...pathProps} d="M6 18a4 4 0 0 1-2-7.464" />
          <Path {...pathProps} d="M6.003 5.125a4 4 0 0 0-2.526 5.77" />
        </Svg>
      );
    case "daily":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9" />
          <Circle {...pathProps} cx="8" cy="6" r="2" />
          <Circle {...pathProps} cx="16" cy="12" r="2" />
          <Circle {...pathProps} cx="10" cy="18" r="2" />
        </Svg>
      );
    case "strengths":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z" />
          <Path {...pathProps} d="m13 7-5 6h4l-1 4 5-6h-4l1-4Z" fill={color} stroke="none" />
        </Svg>
      );
    case "watchOut":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M2 12c2.5-4.5 6-7 10-7s7.5 2.5 10 7c-2.5 4.5-6 7-10 7S4.5 16.5 2 12Z" />
          <Circle {...pathProps} cx="12" cy="12" r="3" />
        </Svg>
      );
    case "underPressure":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M4.2 19a9 9 0 1 1 15.6 0" />
          <Path {...pathProps} d="m12 14 3.5-5" />
          <Circle {...pathProps} cx="12" cy="14" r="1.5" fill={color} stroke="none" />
        </Svg>
      );
    case "relationships":
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path {...pathProps} d="M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762" />
        </Svg>
      );
    default:
      return (
        <Svg
          width={SECTION_ICON_SIZE}
          height={SECTION_ICON_SIZE}
          viewBox="0 0 24 24"
        >
          <Path d="M12 12h.01" {...pathProps} />
        </Svg>
      );
  }
}


function textLines(text: string, width: number, size: number, bold = false) {
  const metrics: Record<string, number> = bold ? fontMetrics.bold : fontMetrics.regular;
  let lines = 1, used = 0;
  for (const word of text.split(/\s+/)) {
    const length = [...word].reduce((sum, char) => sum + (metrics[char] ?? 0.6) * size + (bold ? 0.7 : 0), 0);
    if (used && used + size * 0.278 + length > width) { lines++; used = length; }
    else used += (used ? size * 0.278 : 0) + length;
  }
  return lines;
}

function SectionGroup({ sections, height }: { sections: PdfProfileSection[]; height: number }) {
  // Fit actual translated copy before rendering; never clip it or add a fourth page.
  const heights = sections.map(section => 60 + Math.max(58, textLines(section.title.toUpperCase(), 450, 15.5, true) * 18 + 32)
    + 14 + textLines(section.lines.join(" "), 523, 16) * 25.6);
  const available = height - Math.max(0, sections.length - 1) * 18;
  const total = heights.reduce((sum, value) => sum + value, 0);
  const scale = Math.min(1, available / total);
  const extra = Math.max(0, available - total) / sections.length;
  return <View style={[styles.sections, { height, flexGrow: 0, flexShrink: 0 }]}>
    {sections.map((section, index) => <ProfileSection key={section.key} section={section} scale={scale} height={heights[index] * scale + extra} />)}
  </View>;
}

function ProfileSection({ section, scale, height }: { section: PdfProfileSection; scale: number; height: number }) {
  const accent = SECTION_ICON_COLORS[section.key as keyof typeof SECTION_ICON_COLORS] ?? SECTION_ICON_COLORS.core;
  return <View style={[styles.card, styles.section, { height, flexGrow: 0, flexShrink: 0, padding: 23 * scale }]}>
    <View style={[styles.psTitleRow, { borderLeftColor: accent, minHeight: 58 * scale, padding: 16 * scale, marginBottom: 14 * scale }]}>
      <Svg style={styles.titleTint} viewBox="0 0 526 58" preserveAspectRatio="none">
        <Defs><LinearGradient id={`section-${section.key}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor={accent} stopOpacity={0.14} />
          <Stop offset="100%" stopColor={accent} stopOpacity={0.01} />
        </LinearGradient></Defs>
        <Rect width="526" height="58" fill={`url(#section-${section.key})`} />
      </Svg>
      <View style={styles.psIconWrap}><SectionIcon sectionKey={section.key} /></View>
      <Text style={[styles.psKicker, { fontSize: 15.5 * scale }]}>{section.title}</Text>
    </View>
    <Text style={[styles.psBody, { fontSize: 16 * scale }]}>{section.lines.map(line => line.trim()).filter(Boolean).join(" ")}</Text>
  </View>;
}

function TraitRing({ row }: { row: PdfReportData["bigFive"][number] }) {
  const value = clampPct(row.value);
  const colors = TRAIT_COLORS[row.key] ?? TRAIT_COLORS.O;
  const angle = value / 100 * Math.PI * 2;
  const endX = 48 + 44 * Math.sin(angle);
  const endY = 48 - 44 * Math.cos(angle);
  return <View style={styles.circleItem}>
    <View style={styles.ring}>
      <Svg style={styles.ringSvg} viewBox="0 0 96 96">
        <Circle cx="48" cy="48" r="39" stroke={colors[0]} strokeOpacity={0.12} strokeWidth="2" fill="none" />
        <Circle cx="48" cy="48" r="44" stroke="#2c304b" strokeWidth="7" fill="none" />
        {value === 100 ? <Circle cx="48" cy="48" r="44" stroke={colors[1]} strokeWidth="7" fill="none" /> : value > 0 ?
          <Path d={`M48 4 A44 44 0 ${value > 50 ? 1 : 0} 1 ${endX} ${endY}`} stroke={colors[1]} strokeWidth="7" strokeLinecap="round" fill="none" /> : null}
      </Svg>
      <Text style={styles.ringValue}>{value}%</Text>
    </View>
    <Text style={styles.circleLabel}>{row.label}</Text>
    <Text style={[styles.circlePole, { color: colors[1] }]}>{value >= 50 ? row.rightPole : row.leftPole}</Text>
  </View>;
}

export function PersonalityReportPDF({ data }: { data: PdfReportData }) {
  const sections = data.profileSections.filter(section => section.lines.length > 0);
  const intro = sections.filter(section => ["core", "daily"].includes(section.key));
  const details = sections.filter(section => !["core", "daily"].includes(section.key));
  const order = ["S", "E", "O", "C", "A", "N"];
  const rows = [...data.bigFive].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  return <Document title={`${BRAND.name} — ${data.typeName}`} author={BRAND.name}>
    <Page size="A4" style={styles.page} wrap={false}>
      <View style={[styles.card, styles.profile]}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        {data.avatarUrl ? <Image src={data.avatarUrl} style={styles.avatar} /> : <View style={[styles.avatar, { alignItems: "center", justifyContent: "center" }]}><Text style={styles.typeName}>{data.typeName.charAt(0)}</Text></View>}
        <Text style={styles.typeName}>{data.typeName}</Text>
        <Text style={styles.typeDesc}>{data.typeDescription}</Text>
      </View>
      <SectionGroup sections={intro} height={433.89} />
    </Page>
    <Page size="A4" style={styles.page} wrap={false}>
      <SectionGroup sections={details} height={811.89} />
    </Page>
    <Page size="A4" style={styles.page} wrap={false}>
      <View style={[styles.card, styles.traits]}>
        <Text style={styles.traitsTitle}>{data.traitsTitle}</Text>
        <View style={styles.circles}>{rows.slice(0, 3).map(row => <TraitRing key={row.key} row={row} />)}</View>
        <View style={styles.bars}>{rows.map(row => {
          const colors = TRAIT_COLORS[row.key] ?? TRAIT_COLORS.O;
          const value = clampPct(row.value);
          return <View key={row.key}>
            <View style={styles.barTop}><Text>{row.label}</Text><Text style={{ color: colors[1], fontWeight: 700 }}>{value}%</Text></View>
            <View style={styles.bar}><View style={{ width: `${value}%`, height: 11, borderRadius: 6, overflow: "hidden" }}>
              {value > 0 && <Svg style={{ width: "100%", height: 11 }} viewBox="0 0 100 11" preserveAspectRatio="none">
                <Defs><LinearGradient id={`bar-${row.key}`} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor={colors[0]} /><Stop offset="55%" stopColor={colors[1]} /><Stop offset="100%" stopColor={colors[2]} />
                </LinearGradient></Defs>
                <Rect width="100" height="11" fill={`url(#bar-${row.key})`} />
              </Svg>}
            </View></View>
            <View style={styles.poles}><Text>{row.leftPole}</Text><Text>{row.rightPole}</Text></View>
          </View>;
        })}</View>
      </View>
      <Text style={styles.disclaimer}>{data.disclaimer}</Text>
    </Page>
  </Document>;
}
