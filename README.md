# Elite Auto Spa — Automotive Restyling Website

A fast, accessible, SEO-optimized **static website** for an automotive
restyling shop (paint protection film, ceramic coatings, window tint, vinyl
wraps, detailing, paint correction, and restoration) serving Greater San
Antonio, Boerne, and the Texas Hill Country.

Built with **semantic HTML5, modern CSS3, and vanilla JavaScript** — no
frameworks, no runtime dependencies, no build step required to view it.

---

## Quick start

```bash
pnpm install      # dev tooling only (serve, jsdom, playwright, axe-core)
pnpm dev          # serves the site at http://localhost:3000
```

Any static file server works (`serve`, `python -m http.server`, Nginx, Vercel,
Netlify, GitHub Pages, S3+CloudFront, etc.). Just serve the project root.

---

## Project structure

```
.
├── index.html                 # Homepage (hand-authored)
├── services/                  # 8 generated service pages
│   ├── paint-protection-film.html
│   ├── ceramic-coatings.html
│   ├── window-tint.html
│   ├── vinyl-wraps.html
│   ├── mobile-detailing.html
│   ├── paint-correction.html
│   ├── vehicle-restoration.html
│   └── overspray-removal.html
├── locations/                 # Local-SEO landing pages
│   ├── boerne-tx.html
│   └── san-antonio-tx.html
├── gallery.html               # Illustrative service gallery
├── about.html                 # Studio story + values
├── faq.html                   # FAQ with FAQPage schema
├── contact.html               # Contact + map + quote form
├── privacy-policy.html        # Legal
├── sms-terms.html             # A2P 10DLC / SMS consent terms
│
├── assets/
│   ├── css/styles.css         # Base design system (tokens, components)
│   ├── css/future.css         # "2040" brand layer: HUD, chrome type, red/silver/obsidian
│   ├── fonts/                 # Self-hosted Montserrat, JetBrains Mono, signature script
│   ├── js/
│   │   ├── main.js            # Nav, header, scroll reveal, modal control
│   │   ├── future.js          # Scroll bar, headline reveal, badge tilt, live hours, counters, motes
│   │   ├── quote-form.js      # Multi-step quote form + validation
│   │   └── lazy-media.js      # IntersectionObserver lazy media
│   ├── images/                # Illustrative imagery (not completed client work)
│   └── icons/favicon.svg
│
├── build/                     # Static site generator (Node, zero deps)
│   ├── brand.mjs              # Inline SVG sprite: wing logo, round badge, monogram
│   ├── partials.mjs           # Shared head/header/footer/modal + JSON-LD
│   ├── pages.mjs              # Service page content + data
│   ├── other-pages.mjs        # Location/gallery/about/faq/contact/legal
│   └── build.mjs              # Runner — writes .html files + sitemap.xml
│
├── api/quote.js               # Quote form endpoint (Vercel Function)
├── source-images/             # Original PNGs (not deployed, see .vercelignore)
├── sitemap.xml                # Generated
├── robots.txt
├── site.webmanifest
└── package.json
```

## Regenerating pages

Every page except `index.html` is generated from the modules in `build/`.
Edit the content data there, then rebuild:

```bash
pnpm build        # node build/build.mjs
```

This rewrites the `services/`, `locations/`, and top-level content pages plus
`sitemap.xml`. The shared header, footer, and quote modal live in
`build/partials.mjs` — change them once and rebuild to update every page.

The build also recreates `dist/` from customer pages and `assets/`. Vercel serves
that directory; internal previews, build scripts, tests, and audit files are not
part of the static output. The `/api/quote` Vercel Function remains in `api/`.

> `pnpm build` also rewrites the header and footer of `index.html` from
> `build/partials.mjs`; its `<head>` and `<main>` stay hand-authored.

### Supplied homepage media

- `assets/video/hero.mp4` is the shop-work reel in the homepage hero.
- `assets/video/airplane.mp4` appears immediately below the hero with the
  aircraft headline. `assets/video/workshop.mp4` appears in the shop section.
- All three are silent, lazy-loaded portrait clips with static posters for slow
  connections, no JavaScript, and reduced-motion visitors.
- `assets/images/shop-promo.jpg` is the supplied flyer. Its printed offer,
  showroom-size and payment-plan claims need current owner confirmation before
  the image is used in a public release.

---

## Brand system (2040 layer)

| Token | Hex | Role |
|-------|-----|------|
| Obsidian Black | `#0A0A0A` | Page, panels |
| Metallic Silver | `#C0C0C0` | Chrome type, HUD lines, secondary text |
| Signature Red | `#D32F2F` | Accent, CTAs, glow, progress |
| Snow White | `#FFFFFF` | Headlines, primary text |

- Logos live in `build/brand.mjs` as inline SVG `<symbol>`s (`#eas-logo`, `#eas-badge`,
  `#eas-mark`), injected once per page by `partials.mjs`. Inline (not `<img>`) so the
  self-hosted Montserrat renders inside the marks.
- The round badge corrects the brand board's "MOBL.E" artifact to "MOBILE".
- Fonts are self-hosted in `assets/fonts/` (no Google Fonts requests).
- All decorative motion honors `prefers-reduced-motion`; the site works without `future.js`.
- "Open now" / clock in the header and hero are computed in the browser from the real
  business hours (Mon–Fri 9–5, America/Chicago). If hours change, update `tickClock()` in
  `assets/js/future.js` and the footer in `build/partials.mjs`.

### Paused: "Your car. Your look." vehicle studio

The interactive vehicle studio is intact but switched off. To bring it back, set
`TINT_STUDIO_ENABLED = true` in `build/experience.mjs`, run `pnpm build`, and update the
browser smoke test (it asserts the studio is absent while paused).

---

## Features

- **SEO**: unique title/description per page, canonical URLs, Open Graph +
  Twitter cards, `sitemap.xml`, `robots.txt`, and rich **JSON-LD** structured
  data (`AutoRepair`/`LocalBusiness`, `Service`, `BreadcrumbList`, `FAQPage`).
- **Accessibility**: semantic landmarks, skip link, ARIA on nav/modal/forms,
  keyboard-operable multi-step quote modal with focus management, visible focus
  states, and `prefers-reduced-motion` support.
- **Performance**: no framework payload, deferred JS, lazy-loaded imagery,
  preloaded hero image, system-font fallback while web fonts load.
- **Multi-step quote form**: client-side validation, honeypot spam trap, and
  SMS consent checkbox. See the wiring note below.

---

## Quote form → email

The quote form posts JSON to `/api/quote` (`api/quote.js`, a Vercel Function
with no npm dependencies). It re-validates every field server-side, drops
honeypot hits, rate-limits (best effort, per instance), and emails the lead
through the Resend API.

Set these in Vercel → Project → Settings → Environment Variables:

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Resend API key |
| `LEAD_TO_EMAIL` | Inbox that receives leads |
| `LEAD_FROM_EMAIL` | Optional verified sender; default is Resend's sandbox sender, which can only deliver to the Resend account owner |

Until the first two are set the endpoint returns 503 and the form shows the
"please call us" fallback. Photo upload was removed (the endpoint takes JSON
only); the form tells visitors to text or email photos after submitting.

---

## Business details

All business info (name, phone, address, hours, social links) is centralized in
the `SITE` object at the top of `build/partials.mjs`. Update it there and
rebuild. The phone number, address, and legal entity in `index.html` should be
kept in sync manually.

- **Elite Mobile Detail LLC, DBA Elite Auto Spa**
- 4949 N Loop 1604 W, Suite 502, San Antonio, TX 78249
- (830) 431-2088 · contact@eliteautospasa.com

---

## Notes

- Imagery in `assets/images/` is illustrative placeholder photography, not
  completed customer work or a photograph of the shop. Replace it with approved
  project photos before presenting a project gallery.
- Update the canonical `origin` in `build/partials.mjs` and the URLs in
  `robots.txt` / `sitemap.xml` if the production domain differs.
