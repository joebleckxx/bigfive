# HeyCatch website audit implementation — 2026-12-01

Source: https://app.heycatch.ai/audit/hck_pk_qEJ9111mAHekjJCLcxjyb2MmCtY6nQCW?surface=website

Read the full report, all dimension details, and Quick wins / Do this quarter / Bigger bets before implementation. This change addresses the audited English surface. Other language copy is retained; new editorial routes are English-only and return 404 under other locales rather than serving English with an incorrect language declaration.

## Baseline and disposition

| Finding | Original score | Original status | Work / remaining evidence |
| --- | --- | --- | --- |
| D1.1 | 4/6 | Partial | Audience, emotional outcome, type and few-minutes hero wording |
| D1.2 | 4/5 | Pass | Accuracy objection now has a linked methodology answer; original price model retained |
| D1.3 | 3/4 | Pass | Feeling understood now named in hero; sharing remains intact |
| D1.4 | 2/3 | Partial | Free/paid split, methodology FAQ, existing refund terms surfaced |
| D1.5 | 1/3 | Fail | Real PDF template rendered with fictional example data; sample pages and download |
| D1.6 | 2/4 | Partial | Audience vocabulary in hero and metadata; do not mislabel own profiles as MBTI four-letter types |
| D2.1 | 5/7 | Pass | Audience now explicitly named in hero |
| D2.2 | 4/5 | Pass | Pricing destination clarifies the offer; primary Start the test action retained |
| D2.3 | 4/5 | Pass | Report preview and supporting information add useful below-fold content |
| D2.4 | 3/4 | Pass | Pricing navigation and useful internal destinations; expanded footer excluded from quiz/payment/result flow |
| D2.5 | 2/4 | Partial | 375x812 browser check, CTA fully above 812px, no horizontal overflow; 44px language targets |
| D2.B | +1/2 | Bonus | FAQ explicitly excludes diagnosis and hiring |
| D3.1 | 3/4 | Pass | Portraits labelled illustrative; source of existing 12K count still needed, count retained |
| D3.2 | 0/5 | Fail | Empty typed testimonial slots, conditional rendering; owner confirms no real testimonials available |
| D3.3 | 0/4 | Fail | About page with operator facts already in terms, contact, empty founder slot; no invented name/photo/story |
| D3.4 | 2/4 | Partial | Stripe and existing 7-day refund terms beside offer and on pricing page; no policy expansion |
| D3.5 | 0/3 | Fail | Empty external-proof slots; owner confirms no external evidence, bigger bet remains blocked |
| D4.1 | 1/2 | Partial | /en/pricing linked in header and footer |
| D4.2 | 2/4 | Partial | Explicit free questions vs paid result, six report sections, traits, avatar and PDF |
| D4.3 | 2/5 | Partial | Free/paid mechanics and sourced value comparison; no fictitious Most popular badge, promo or crossed-out price |
| D4.4 | 4/4 | Pass | Unchanged: $1 one-time model |
| D4.B | +0/1 | Bonus | Not applicable per audit: one product needs no tier comparison |
| D5.1 | 1/3 | Fail | Audit-suggested title/description on English home and unique metadata on content |
| D5.2 | 2/2 | Pass | Preserved heading hierarchy, one H1 per page |
| D5.3 | 1.5/4 | Fail | Sitemap, methodology, three real profiles, two comparisons, internal links |
| D5.4 | 2/3 | Partial | Same community artwork resized to 720px WebP, 18,608 bytes; previews lazy-loaded |
| D5.5 | 0/3 | Fail | OG/Twitter image, Organization/Product JSON-LD, matching FAQ schema, meaningful alt text, llms.txt, dated articles |
| FIT | 8/10 | Pass | Free-before-paid clarified, framework and limits documented |

## Owner follow-up

- Add three genuine outcome quotes with permission, first names and context to `trustContent.testimonials` in `lib/site.ts`. No placeholder is shown while empty.
- Supply founder public name, photo, profile URL and a true first-person story to `trustContent.founder`. The about page currently uses only existing terms' operator facts.
- Add a dated, linked third-party mention to `trustContent.externalProof` when one exists. No rating, badge or accuracy percentage has been invented.
- Provide support for the existing 12K count. It was not changed; the artwork is explicitly illustrative.
- No promotions, scarcity or popularity claims were fabricated to fill D4.3 scoring checks.
- New editorial content and audited copy are English. Other languages need a separate translation pass if desired.
- These are local changes. Publish them before re-running the public audit.

## Sources and implementation notes

- Refund copy follows existing Terms section 6: within 7 days, no questions asked, one refund per user. Do not remove these limits from short copy.
- Methodology follows `lib/personality.ts` and `lib/scoring.ts`. Profiles are custom Big Five-derived summaries, not official MBTI types. No independent validation rate is available.
- The sample uses existing `PersonalityReportPDF`, existing P01 text and consistent fictional scores. `node scripts/generate-sample-report.mjs` regenerates the PDF. Preview WebPs are renders of its first two pages, not an invented mockup. Regenerate previews after changing the template.
- MindTypo: https://www.mindtypo.com/en and https://www.mindtypo.com/en/pricing checked December 1, 2026: 93 questions, 20–25 minutes, free basic results, $9.90 complete report; taxes may apply.
- 16Personalities: https://www.16personalities.com/articles/how-to-take-a-personality-test and https://www.16personalities.com/premium/career-suite checked December 1, 2026. Timing is about 10 minutes. Fetched pricing was regional (EUR), so comparison links to current regional pricing rather than repeating an unverified USD price from the audit.
- Sitemap includes public home/policy/editorial destinations; excludes visitor-dependent pay/result routes and redirects.

## Verification

- `npm run build`: passed, including TypeScript and generation of 69 pages.
- `npx tsc --noEmit`: passed. Targeted ESLint and `git diff --check`: passed.
- `npm run test:analytics`: 5/5 passed; payment code and checkout behaviour unchanged by this audit work.
- Local Chrome at 375×812: homepage width/scrollWidth both 375px; primary CTA spans y=543.5–607.5, fully on the first screen. Its click opens `/en/test?from=main`.
- All nine English information routes returned 200, each with one H1, no horizontal overflow and no broken images. A desktop screenshot was also captured via the same preview flow.
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/opengraph-image`, `/samples/thinker-report.pdf`, and the retained `/pl` homepage returned 200. Social image is a PNG, 39,575 bytes.
- Final browser run reported no uncaught page errors. Initial nested-link hydration and OG-image locale-routing errors were fixed before this run.
- Original community PNG: 590,581 bytes; equivalent resized WebP: 18,608 bytes. This is asset-size evidence, not a claim about production Core Web Vitals.
- No production deployment or real payment was performed. No customer testimonials, founder identities, external badges or promo claims were invented.

## Owner-directed revision (supersedes the preview/profile decisions above)

The owner rejected the PDF sample and the three public profile descriptions. The homepage and Sample Report now use a shared CSS composition reproducing selected Animator avatar, strengths and trait-chart details from the supplied screenshots. The original attachment files were not available in the checkout; the composition uses the existing avatar and UI styling, not edited copies of the uploads. Only one strengths sentence is included; full text is not hidden behind the overlapping cards.

Removed the public sample PDF, its two preview images, its generation script and the three profile routes, links and sitemap/llms entries. Paid report functionality remains unchanged. Information pages now share the Privacy/Terms background component. Editorial links use muted mint with subtle underlines; the brand logo has none.

Validated at 375px and 1440px in Chrome: no horizontal overflow or page errors, no profile/PDF links, logo text decoration is none. Removed routes and public PDF return 404. TypeScript and targeted lint passed.

### Preview replaced with supplied image files

The owner supplied `public/graphics/1.png`, `2.png`, and `3.png` and rejected the reconstructed three-card composition. The shared preview now uses the original `1.png` and `3.png` through Next Image: cropped views of the Animator header and top trait rings, in a straight, gently offset layout. No recreated chart, profile copy, rotation or placeholder text bars remain. `2.png` is not shown to avoid exposing detailed report prose. Verified mobile/desktop rendering, no overflow or browser errors; TypeScript and targeted lint passed.

### Full three-screenshot composition

Per the owner's clarification, preview now includes all three supplied screenshots. Screenshot 1 is fully visible; screenshot 2 sits partly behind the others; screenshot 3 shows all rings and all five coloured bars. SVG presentation masks follow each screenshot's rounded card boundaries, removing surrounding background and gaps from the rendered preview without rewriting image pixels or text. Source PNGs remain unchanged. The mobile arrangement stacks the complete first and third screenshots with the second behind them. Verified desktop and 375px views, TypeScript, lint, no overflow or browser errors.

### Fan layout and homepage section rhythm

Rearranged the three original screenshots into rectangular cards with a slight playing-card fan: left -10°, middle -1° behind, right +10°. The chart's five bars remain visible. New homepage content sections are centered, their body text uses the same 390px measure as the original profile teaser, and their headings use 380px. Added the existing subtle purple divider style with 56px top margin and 40px inner spacing after the price/refund area and before the final information section. Verified desktop/mobile screenshots, no horizontal overflow or browser errors; TypeScript and targeted lint passed.

### Final stacking and footer consolidation

Owner requested order 1 → 2 → 3: Animator is behind the middle text screenshot, which is behind the trait chart. Card dimensions and fan angles retained. Added a subtle radial edge mask to soften the composition. Footer now has one wrapping navigation group, including Privacy, Terms and Support, with consistent violet links at 13px (between the previous 12px legal and 14px editorial links). Touch target height remains 44px. Desktop/mobile browser checks, TypeScript and targeted lint passed.
