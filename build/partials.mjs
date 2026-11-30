/* ==========================================================================
   Elite Auto Spa — Static site generator: shared partials
   --------------------------------------------------------------------------
   Pure Node, zero dependencies. Composes the shared header, footer, mobile
   navigation, sticky CTA bar, and multi-step quote modal so every generated
   page shares identical, SEO-friendly, no-JS-safe chrome.

   NOTE: index.html is hand-authored and verified; these partials mirror it
   exactly. If you change the header/footer here, mirror it in index.html
   (or migrate index.html into this generator).
   ========================================================================== */

import { brandSprite, logoWide } from "./brand.mjs";

export const SITE = {
  name: "Elite Auto Spa",
  legalName: "Elite Mobile Detail LLC",
  origin: "https://www.eliteautospatx.com",
  phone: "(830) 431-2088",
  phoneHref: "+18304312088",
  email: "contact@eliteautospasa.com",
  street: "4949 N Loop 1604 W, Suite 502",
  city: "San Antonio",
  region: "TX",
  postal: "78249",
  lat: 29.593958,
  lng: -98.583399,
  instagram: "https://www.instagram.com/eliteautospasa/",
  facebook: "https://www.facebook.com/eliteautospasa/",
  ogImage: "https://www.eliteautospatx.com/assets/images/og-default.png"
};

/* ------------------------------------------------------------------ */
/* <head>                                                              */
/* ------------------------------------------------------------------ */
export function head({
  title,
  description,
  canonical,
  ogTitle,
  ogDescription,
  ogImage = "/assets/images/og-default.png",
  preloadImage,
  robots = "index, follow, max-image-preview:large",
  extraScripts = [],
  extraStyles = [],
  jsonld = []
}) {
  const abs = (p) => (p.startsWith("http") ? p : SITE.origin + p);
  const ld = jsonld
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${JSON.stringify(
          obj,
          null,
          2
        )}\n  </script>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en" class="bg-background">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#0a0a0a" />

  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${abs(canonical)}" />
  <meta name="robots" content="${robots}" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Elite Auto Spa" />
  <meta property="og:title" content="${ogTitle || title}" />
  <meta property="og:description" content="${ogDescription || description}" />
  <meta property="og:url" content="${abs(canonical)}" />
  <meta property="og:image" content="${abs(ogImage)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${ogTitle || title}" />
  <meta name="twitter:description" content="${ogDescription || description}" />
  <meta name="twitter:image" content="${abs(ogImage)}" />

  <link rel="icon" href="/assets/icons/favicon.svg" type="image/svg+xml" />
  <link rel="manifest" href="/site.webmanifest" />

  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/montserrat-latin-wght-normal.woff2" crossorigin />
${preloadImage ? `  <link rel="preload" as="image" href="${preloadImage}" fetchpriority="high" />\n` : ""}
  <link rel="stylesheet" href="/assets/css/styles.css" />
  <link rel="stylesheet" href="/assets/css/future.css" />${extraStyles.map((src) => `\n  <link rel="stylesheet" href="${src}" />`).join("")}

  <!-- No-JS safety: .reveal hides content until JS runs, and the mobile drawer
       cannot open without JS. Without scripts the page must still be readable
       and navigable. -->
  <noscript>
    <style>
      .reveal { opacity: 1 !important; transform: none !important; filter: none !important; transition: none !important; }
      @media (max-width: 979px) {
        .nav-toggle { display: none !important; }
        .mobile-nav {
          position: static;
          inset: auto;
          z-index: auto;
          transform: none;
          visibility: visible;
          overflow: visible;
          transition: none;
          padding: 0.5rem clamp(1.15rem, 4vw, 2.5rem) 1.25rem;
          border-bottom: 1px solid var(--border);
        }
      }
    </style>
  </noscript>

  <script src="/assets/js/main.js" defer></script>
  <script src="/assets/js/quote-form.js" defer></script>
  <script src="/assets/js/lazy-media.js" defer></script>
  <script src="/assets/js/future.js" defer></script>
${extraScripts.map((s) => `  <script src="${s}" defer></script>
`).join("")}
${ld}
</head>
`;
}

/* ------------------------------------------------------------------ */
/* Header + mobile nav                                                 */
/* ------------------------------------------------------------------ */
export const header = `<body>
${brandSprite}  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true"><span data-scroll-progress></span></div>

  <header class="site-header" data-header>
    <div class="container">
      <a class="brand brand--logo" href="/" aria-label="Elite Auto Spa home">
        ${logoWide("brand__logo")}
        <span class="brand__word" aria-hidden="true">Elite Auto Spa<small>San Antonio &middot; Boerne</small></span>
      </a>

      <nav class="primary-nav" aria-label="Primary">
        <ul>
          <li><a href="/#services">Services</a></li>
          <li><a href="/gallery.html">Gallery</a></li>
          <li><a href="/#service-area">Locations</a></li>
          <li><a href="/about.html">About</a></li>
          <li><a href="/faq.html">FAQ</a></li>
          <li><a href="/contact.html">Contact</a></li>
        </ul>
      </nav>

      <div class="header-actions">
        <span class="live-chip" data-live-status aria-live="off"><i aria-hidden="true"></i><span data-live-text>San Antonio, TX</span></span>
        <a class="btn btn--ghost" href="tel:+18304312088">
          <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          <span class="sr-only">Call </span>(830) 431-2088
        </a>
        <a class="btn btn--primary" href="/contact.html" data-open-quote>Get a Quote</a>
        <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>

  <nav class="mobile-nav" id="mobile-nav" data-mobile-nav aria-label="Mobile">
    <ul>
      <li><a href="/#services">Services</a></li>
      <li><a href="/gallery.html">Gallery</a></li>
      <li><a href="/#service-area">Locations</a></li>
      <li><a href="/about.html">About</a></li>
      <li><a href="/faq.html">FAQ</a></li>
      <li><a href="/contact.html">Contact</a></li>
    </ul>
    <a class="btn btn--primary btn--block" href="/contact.html" data-open-quote>Get a Quote</a>
  </nav>
`;

/* ------------------------------------------------------------------ */
/* Breadcrumb                                                          */
/* ------------------------------------------------------------------ */
export function breadcrumb(trail) {
  const items = trail
    .map((c, i) =>
      c.href && i < trail.length - 1
        ? `<li><a href="${c.href}">${c.label}</a></li>`
        : `<li aria-current="page">${c.label}</li>`
    )
    .join("");
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><div class="container"><ol>${items}</ol></div></nav>`;
}

/* ------------------------------------------------------------------ */
/* Footer + sticky bar + modal                                         */
/* ------------------------------------------------------------------ */
export const footer = `  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col footer-brand">
        <a class="brand brand--logo" href="/" aria-label="Elite Auto Spa home">
          ${logoWide("brand__logo")}
        </a>
          <p>Premium automotive restyling &mdash; paint protection film, ceramic coatings, window tint, wraps, detailing, and restoration.</p>
          <div class="social-row">
            <a href="${SITE.instagram}" aria-label="Elite Auto Spa on Instagram" rel="noopener" target="_blank">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
            </a>
            <a href="${SITE.facebook}" aria-label="Elite Auto Spa on Facebook" rel="noopener" target="_blank">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
          </div>
        </div>

        <div class="footer-col">
          <h3>Services</h3>
          <ul>
            <li><a href="/services/paint-protection-film.html">Paint Protection Film</a></li>
            <li><a href="/services/ceramic-coatings.html">Ceramic Coatings</a></li>
            <li><a href="/services/window-tint.html">Window Tint</a></li>
            <li><a href="/services/vinyl-wraps.html">Vinyl Wraps</a></li>
            <li><a href="/services/mobile-detailing.html">Mobile Detailing</a></li>
            <li><a href="/services/paint-correction.html">Paint Correction</a></li>
            <li><a href="/services/vehicle-restoration.html">Vehicle Restoration</a></li>
            <li><a href="/services/overspray-removal.html">Overspray &amp; Undercarriage</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Explore</h3>
          <ul>
            <li><a href="/gallery.html">Gallery</a></li>
            <li><a href="/about.html">About</a></li>
            <li><a href="/faq.html">FAQ</a></li>
            <li><a href="/contact.html">Contact</a></li>
            <li><a href="/locations/boerne-tx.html">Boerne, TX</a></li>
            <li><a href="/locations/san-antonio-tx.html">San Antonio, TX</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Visit &amp; Contact</h3>
          <address>
            <strong class="legal-name">Elite Auto Spa</strong><br />
            ${SITE.street}<br />
            ${SITE.city}, ${SITE.region} ${SITE.postal}<br />
            <a href="tel:+18304312088">(830) 431-2088</a><br />
            <a href="mailto:contact@eliteautospasa.com">contact@eliteautospasa.com</a>
          </address>
          <h3 style="margin-top:1.25rem">Hours</h3>
          <ul>
            <li>Mon&ndash;Fri: 9:00 AM &ndash; 5:00 PM</li>
            <li>Saturday: Drop-off by arrangement</li>
            <li>Sunday: Closed</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; <span data-year>2026</span> Elite Mobile Detail LLC, DBA Elite Auto Spa. All rights reserved.</p>
        <nav aria-label="Legal">
          <a href="/privacy-policy.html">Privacy Policy</a>
          <a href="/sms-terms.html">SMS Terms</a>
          <a href="/faq.html">FAQ</a>
        </nav>
      </div>
    </div>
  </footer>

  <div class="mobile-cta-bar" aria-label="Quick actions">
    <a class="btn btn--ghost" href="tel:+18304312088">
      <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
      Call Now
    </a>
    <a class="btn btn--primary" href="/contact.html" data-open-quote>Get a Quote</a>
  </div>

${modal()}
</body>
</html>
`;

/* Multi-step quote modal (identical to index.html) */
export function modal() {
  return `  <div class="modal" data-quote-modal role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" aria-hidden="true">
    <div class="modal__dialog">
      <div class="modal__head">
        <h2 id="quote-modal-title">Get a Fast Quote</h2>
        <button class="modal__close" type="button" data-close-quote aria-label="Close quote form">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="modal__body">
        <ol class="steps-progress" data-progress aria-hidden="true">
          <li data-state="active"></li><li data-state="todo"></li><li data-state="todo"></li><li data-state="todo"></li>
        </ol>
        <p class="step-label" data-step-label aria-live="polite">Step 1 of 4 — Service</p>

        <form data-quote-form action="/api/quote" method="post" novalidate>
          <div class="hp-field" aria-hidden="true">
            <label for="company-website">Company website</label>
            <input type="text" id="company-website" name="company_website" tabindex="-1" autocomplete="off" data-honeypot />
          </div>

          <fieldset class="form-step is-active" data-step aria-hidden="false">
            <legend class="sr-only">Which service are you interested in?</legend>
            <h3 data-step-heading tabindex="-1" class="sr-only">Which service are you interested in?</h3>
            <div class="field">
              <div class="chip-group" data-required-group role="radiogroup" aria-label="Select a service">
                <label class="chip"><input type="radio" name="service" value="Paint Protection Film" required /><span>Paint Protection Film</span></label>
                <label class="chip"><input type="radio" name="service" value="Ceramic Coating" /><span>Ceramic Coating</span></label>
                <label class="chip"><input type="radio" name="service" value="Window Tint" /><span>Window Tint</span></label>
                <label class="chip"><input type="radio" name="service" value="Vinyl Wrap" /><span>Vinyl Wrap</span></label>
                <label class="chip"><input type="radio" name="service" value="Mobile Detailing" /><span>Mobile Detailing</span></label>
                <label class="chip"><input type="radio" name="service" value="Paint Correction" /><span>Paint Correction</span></label>
                <label class="chip"><input type="radio" name="service" value="Restoration" /><span>Restoration</span></label>
                <label class="chip"><input type="radio" name="service" value="Other" /><span>Other</span></label>
              </div>
              <span class="error-msg" style="display:none">Please choose a service to continue.</span>
            </div>
          </fieldset>

          <fieldset class="form-step" data-step aria-hidden="true">
            <legend class="sr-only">Tell us about your vehicle</legend>
            <h3 data-step-heading tabindex="-1" class="sr-only">Tell us about your vehicle</h3>
            <div class="field-row field-row--3">
              <div class="field">
                <label for="v-year">Year</label>
                <input class="input" id="v-year" name="vehicle_year" type="text" inputmode="numeric" placeholder="2024" autocomplete="off" />
              </div>
              <div class="field">
                <label for="v-make">Make</label>
                <input class="input" id="v-make" name="vehicle_make" type="text" placeholder="Tesla" autocomplete="off" />
              </div>
              <div class="field">
                <label for="v-model">Model</label>
                <input class="input" id="v-model" name="vehicle_model" type="text" placeholder="Model 3" autocomplete="off" />
              </div>
            </div>
            <div class="field">
              <label for="v-type">Vehicle type</label>
              <select class="select" id="v-type" name="vehicle_type">
                <option value="">Select type…</option>
                <option>Sedan</option><option>Coupe</option><option>SUV</option>
                <option>Truck</option><option>Electric / EV</option><option>Sports / Exotic</option>
                <option>Classic / Vintage</option><option>Other</option>
              </select>
            </div>
            <div class="field">
              <label for="v-details">Current condition / project details</label>
              <textarea class="textarea" id="v-details" name="project_details" placeholder="Tell us what you're looking to protect, restyle, or restore…"></textarea>
            </div>
          </fieldset>

          <fieldset class="form-step" data-step aria-hidden="true">
            <legend class="sr-only">How can we reach you?</legend>
            <h3 data-step-heading tabindex="-1" class="sr-only">How can we reach you?</h3>
            <div class="field-row field-row--2">
              <div class="field">
                <label for="c-name">Name <span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="c-name" name="name" type="text" autocomplete="name" required />
                <span class="error-msg">Please enter your name.</span>
              </div>
              <div class="field">
                <label for="c-phone">Phone <span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="c-phone" name="phone" type="tel" autocomplete="tel" required />
                <span class="error-msg">Please enter a valid phone number.</span>
              </div>
            </div>
            <div class="field">
              <label for="c-email">Email <span class="req" aria-hidden="true">*</span></label>
              <input class="input" id="c-email" name="email" type="email" autocomplete="email" required />
              <span class="error-msg">Please enter a valid email address.</span>
            </div>
            <div class="field-row field-row--2">
              <div class="field">
                <label for="c-method">Preferred contact method</label>
                <select class="select" id="c-method" name="preferred_contact">
                  <option value="">No preference</option>
                  <option>Phone call</option><option>Text message</option><option>Email</option>
                </select>
              </div>
              <div class="field">
                <label for="c-timeframe">Preferred timeframe</label>
                <select class="select" id="c-timeframe" name="preferred_timeframe">
                  <option value="">Flexible</option>
                  <option>This week</option><option>Next week</option>
                  <option>This month</option><option>Just researching</option>
                </select>
              </div>
            </div>
            <p class="hint">Have photos of your vehicle? Text or email them to us after you submit and we'll include them in your quote.</p>
          </fieldset>

          <fieldset class="form-step" data-step aria-hidden="true">
            <legend class="sr-only">Confirm and consent</legend>
            <h3 data-step-heading tabindex="-1" class="sr-only">Confirm and consent</h3>
            <p class="lead" style="font-size:1rem;margin-bottom:1.1rem">
              Almost done. Review the message consent below, then submit your request.
            </p>
            <div class="consent">
              <input type="checkbox" id="sms-consent" name="sms_consent" value="yes" />
              <label for="sms-consent">
                I agree to receive appointment updates and service-related text
                messages from Elite Auto Spa at the number provided. Consent is
                not a condition of purchase. Message and data rates may apply.
                Reply STOP to opt out. See our
                <a href="/sms-terms.html">SMS Terms</a>.
              </label>
            </div>
            <div class="consent">
              <input type="checkbox" id="sms-marketing-consent" name="sms_marketing_consent" value="yes" />
              <label for="sms-marketing-consent">
                Optional: I&rsquo;d also like occasional offers and promotions by text from Elite Auto Spa.
                Not required to get a quote or service. Msg &amp; data rates may apply. Reply STOP to opt out.
              </label>
            </div>
            <div class="form-status" data-form-status hidden></div>
          </fieldset>

          <div class="form-nav">
            <button class="btn btn--ghost" type="button" data-prev style="visibility:hidden">Back</button>
            <div style="display:flex;gap:.6rem;margin-left:auto">
              <button class="btn btn--primary" type="button" data-next>Continue</button>
              <button class="btn btn--primary" type="submit" data-submit hidden>Submit Request</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
`;
}

/* JSON-LD helpers */
export const businessNode = {
  "@type": ["AutoRepair", "LocalBusiness"],
  "@id": SITE.origin + "/#business",
  name: SITE.name,
  legalName: "Elite Mobile Detail LLC",
  alternateName: "Elite Mobile Detail LLC, DBA Elite Auto Spa",
  url: SITE.origin + "/",
  telephone: "+1-830-431-2088",
  email: SITE.email,
  image: SITE.ogImage,
  hasMap: `https://www.google.com/maps/search/?api=1&query=${SITE.lat},${SITE.lng}`,
  sameAs: [SITE.instagram, SITE.facebook],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+1-830-431-2088",
    email: SITE.email,
    contactType: "customer service"
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.street,
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    postalCode: SITE.postal,
    addressCountry: "US"
  },
  geo: { "@type": "GeoCoordinates", latitude: SITE.lat, longitude: SITE.lng },
  areaServed: [
    { "@type": "City", name: "San Antonio" },
    { "@type": "City", name: "Boerne" },
    { "@type": "AdministrativeArea", name: "Texas Hill Country" }
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "17:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      description: "Drop-off by arrangement"
    }
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Vehicle Restyling Services",
    itemListElement: [
      "Paint Protection Film",
      "Ceramic Coatings",
      "Window Tinting",
      "Vinyl Wraps",
      "Mobile Detailing",
      "Paint Correction",
      "Vehicle Restoration",
      "Overspray Removal",
      "Undercarriage Cleaning"
    ].map((name) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name }
    }))
  }
};

export function breadcrumbLd(trail) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: SITE.origin + (c.href || "/")
    }))
  };
}
