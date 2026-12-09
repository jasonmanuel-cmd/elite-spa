# Elite Auto Spa SEO, AEO, and GEO audit

**Date:** December 9, 2026 (America/Los_Angeles)

**Primary site:** https://www.eliteautospatx.com/
**Scope:** All 17 URLs in the live XML sitemap, the additional thank-you page in the local release crawl, the old `eliteautospasa.com` home/contact/PPF pages, and current public search results. The automated mobile crawl used a local release build; it is not field performance data.

## Executive summary

The new site has sound basic crawl signals: public pages return 200, use unique descriptive titles and self-referencing canonicals, have one H1, and expose valid JSON-LD. Robots.txt permits search crawlers and points to the 17-URL sitemap. The largest search risk is the **unfinished domain move**: the older Wix domain still serves indexable, self-canonical versions of the business site. The most important content gap is first-hand proof of the shop's work, team, process, and outcomes. AEO/GEO work should build on those fundamentals; `llms.txt` or extra schema is not a substitute.

## Same-day implementation status

- Merged [PR #11](https://github.com/jasonmanuel-cmd/elite-spa/pull/11) to `main` as `3285b49`. Vercel reported the production deployment ready, and the live homepage and gallery returned 200 with the new content.
- Corrected the gallery's search and social preview descriptions, added the three supplied clips with honest captions, and preserved the disclosure on illustrative images. Added the gallery to `llms.txt`.
- Verified the `https://www.eliteautospatx.com/` URL-prefix property in Google Search Console using the deployed HTML tag. Resubmitted `/sitemap.xml`; Search Console reported Success and 17 discovered pages on December 9. URL Inspection reported the homepage and gallery indexed, and accepted requests to recrawl both after the update. Indexing and search-result changes may take time.
- Local build, 48 unit tests, Chromium smoke test, and an 18-page release crawl passed. The crawl found no broken internal links, horizontal overflow, H1 errors, or automated axe violations. Three mobile lab LCP readings were 2.06–2.36 seconds with CLS about 0.003. These are lab results, not field measurements.
- The signed-in Google Business Profile account lists a different business, not Elite Auto Spa. The old Wix dashboard returned HTTP 400. The old-domain redirects, business-profile website update, and full citation reconciliation remain open.

## Findings, ordered by priority

### P0 — Finish the old-domain migration

**Evidence:** `https://www.eliteautospasa.com/`, `/contact`, and `/paintprotectionfilm` returned 200 on December 9, with canonicals to the old domain. The old contact page still contains the former `108 Scheele Road` Boerne address as well as the current San Antonio address. Public search results returned the old domain for the branded site and service queries. The new domain canonicalizes to itself, so the two sites currently compete as separate indexable sources.

**Action:** In the old Wix/domain account, implement permanent, URL-specific redirects to the corresponding new pages. Known examples: old `/` and `/home` → new `/`; old `/contact` → new `/contact.html`; old `/paintprotectionfilm` → new `/services/paint-protection-film.html`. Inventory all indexed old URLs before completing the map. Update website links in the Google Business Profile and relevant directory/social profiles. Verify both domains in Search Console, submit the new sitemap, and use its site-move tools where applicable. Keep redirects long term and monitor indexing and 404s. **This cannot be completed from the new Vercel repository alone.**

### P1 — Confirm indexing and search performance in owner tools

**Evidence at audit start:** The new site was crawlable and declared `index, follow`. The signed-in Search Console account did not yet list either Elite domain as a verified property. Bing Webmaster Tools and analytics were not inspected. A public `site:` query is not a reliable index count. The prior Wix domain appeared in current public search results. The new property's homepage and gallery were later confirmed indexed; see the implementation status above.

**Action:** Verify the domain property, inspect Page Indexing and URL Inspection for the homepage and primary service pages, submit `https://www.eliteautospatx.com/sitemap.xml`, then establish impressions, clicks, queries, pages, and Core Web Vitals baselines. Check Bing Webmaster Tools separately. Record weekly results during the migration.

### P1 — Add real first-party proof and correct the gallery preview copy

**Evidence:** The gallery body explicitly says its images are illustrative and are not documented Elite Auto Spa projects, while its meta/OG/Twitter description says visitors can browse work “from Elite Auto Spa.” The gallery has about 61 words of main content; the About page has about 187. Service pages generally have roughly 290–420 main-content words. Word count alone is not a ranking factor; the substantive gap is that little of this content documents actual vehicles, technicians, outcomes, or shop experience. The new homepage videos are genuine supplied footage and are a useful start.

**Action:** Correct the gallery meta description now so search snippets match the visible disclosure. Replace illustrative images with approved, captioned before/after project photos. For each documented job, include vehicle, customer goal, work performed, coverage/materials, date, location, care details, and only verified results. Add real shop/team photos and credentials to About, with owner-approved facts. Do not invent reviews, certifications, prices, or warranties.

### P1 — Reconcile public business facts and offers

**Evidence:** The old contact page shows the former Boerne address; the new site shows `4949 N Loop 1604 W, Suite 502, San Antonio, TX 78249`. A third-party directory found in public search shows different weekday hours than the new site's 9–5 schedule. The new site includes an archived flyer that visibly mentions a free wax offer, showroom size, and payment plans, with a note to confirm current terms. The FAQ and service pages mention specific warranties and Carfax reporting; this audit did not independently verify those claims.

**Action:** Confirm the current address, hours, service availability, promotion terms, warranty coverage, and Carfax process with the business. Then align the old site during redirect rollout, Google Business Profile, priority citations, social profiles, and the new site's copy/schema. Remove or revise stale offer artwork if its printed claims cannot be substantiated.

### P2 — Improve answer usefulness on service and location pages

**Evidence:** The site has clear headings and readable FAQs, and its LocalBusiness/Service/BreadcrumbList markup parses successfully. Most service pages answer the basics but have limited first-hand detail. The Boerne location page correctly says the shop is in San Antonio, which avoids claiming a second storefront.

**Action:** Expand only where the shop can provide original information: which parts receive PPF, how prep and installation work, realistic appointment ranges by service, aftercare, what a quote includes, and when mobile detailing is available. Keep the answer near its relevant heading, then link to the specific service or contact page. Preserve the truthful single-shop/Boerne-service-area distinction.

### P3 — Video search is optional

**Evidence:** The three MP4 files and posters are publicly accessible, but the homepage uses video as supporting content. It has no dedicated watch page or `VideoObject` markup.

**Action:** If appearing in Google Video is a goal, create a useful watch page for each substantive clip, with a unique description, transcript or detailed summary, stable thumbnail, and accurate `VideoObject` data. Do not create thin watch pages solely to add markup. Google notes that video features generally require a dedicated watch page when appropriate.

## Checks that passed

- The live sitemap contains 17 canonical URLs; each returned 200 with a unique title, meta description, self-canonical, and one H1. The live robots.txt references the sitemap and allows major search crawlers. `llms.txt` summarizes business facts and links to key pages.
- Live JSON-LD parses: homepage LocalBusiness/AutoRepair, WebSite, WebPage, FAQPage; service pages Service, BreadcrumbList, FAQPage; location pages Service or LocalBusiness plus breadcrumbs and FAQs. FAQ schema should not be treated as a promise of a Google FAQ rich result for this local business.
- The local release crawl covered 18 customer pages at a 390×844 mobile viewport: zero broken internal targets, horizontal overflow, missing/multiple H1s, or automated axe violations. In three throttled lab runs, LCP was 2.06–2.17 seconds and CLS about 0.003. These are local lab numbers; no CrUX/field result was available. PageSpeed Insights returned 429 during this audit.
- HTTP redirects from `http://eliteautospatx.com` to HTTPS, then to the `www` canonical domain worked. This does **not** cover the older `eliteautospasa.com` domain.

## AEO/GEO interpretation

For Google AI Overviews and AI Mode, Google's current guidance says normal search eligibility, useful original content, accuracy, and clear structure matter; it does not require a special AEO/GEO file or schema. The existing FAQs and `llms.txt` can help readers and some other agents, but neither establishes AI citation performance. A one-off AI answer is not a reliable visibility measurement. Set a small query list (brand + PPF, tint, ceramic, mobile detailing, San Antonio/Boerne) and track actual mentions and cited URLs repeatedly across platforms after the domain move.

## Limits and sources

Search Console access for the new URL-prefix property became available after the verification tag was deployed. No Elite Google Business Profile owner view, analytics, backlink index, verified AI answer sample, or field Core Web Vitals data was available. The old domain's full sitemap returned 403 during inspection, so the redirect inventory above is illustrative, not complete. The signed-in Wix dashboard returned HTTP 400, preventing a redirect inventory or edit there.

- [Google: site moves with URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Google: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: video SEO best practices](https://developers.google.com/search/docs/appearance/video)
- [Google: FAQ rich result restrictions](https://developers.google.com/search/blog/2023/08/howto-faq-changes)
- [Current primary site](https://www.eliteautospatx.com/), [current old-domain home](https://www.eliteautospasa.com/), [old-domain contact](https://www.eliteautospasa.com/contact)
