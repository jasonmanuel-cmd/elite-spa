/* ==========================================================================
   Elite Auto Spa — location, gallery, about, FAQ, contact, legal pages
   ========================================================================== */
import { readFileSync } from "node:fs";
import { SITE, breadcrumb, breadcrumbLd, businessNode } from "./partials.mjs";

const check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

const ctaBand = (heading) => `
    <section class="section" aria-labelledby="page-cta-title">
      <div class="container">
        <div class="cta-band reveal">
          <span class="eyebrow" style="justify-content:center">Get Started</span>
          <h2 id="page-cta-title">${heading}</h2>
          <div class="btn-row">
            <a class="btn btn--primary" data-open-quote href="/contact.html">Start Your Quote</a>
            <a class="btn btn--ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>
          </div>
        </div>
      </div>
    </section>`;

const serviceLinks = [
  ["Paint Protection Film", "/services/paint-protection-film.html"],
  ["Ceramic Coatings", "/services/ceramic-coatings.html"],
  ["Window Tint", "/services/window-tint.html"],
  ["Vinyl Wraps", "/services/vinyl-wraps.html"],
  ["Mobile Detailing", "/services/mobile-detailing.html"],
  ["Paint Correction", "/services/paint-correction.html"],
  ["Vehicle Restoration", "/services/vehicle-restoration.html"],
  ["Overspray & Undercarriage", "/services/overspray-removal.html"]
];

/* ------------------------------ LOCATIONS ------------------------------ */
function locationPage(loc) {
  const trail = [
    { label: "Home", href: "/" },
    { label: "Locations", href: "/#service-area" },
    { label: loc.city, href: loc.path }
  ];

  const links = serviceLinks
    .map(([l, h]) => `<a class="pill-link" href="${h}">${l} ${arrow}</a>`)
    .join("\n");

  const points = loc.points
    .map(
      (p) =>
        `<li class="reveal"><span class="tick" aria-hidden="true">${check}</span><div><strong>${p.t}</strong><p>${p.d}</p></div></li>`
    )
    .join("\n");

  const locationSchema = loc.serviceArea
    ? {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Automotive restyling services for Boerne, TX",
        provider: { "@id": `${SITE.origin}/#business` },
        areaServed: { "@type": "City", name: "Boerne" }
      }
    : { "@context": "https://schema.org", ...businessNode };
  const jsonld = [
    locationSchema,
    breadcrumbLd(trail),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: loc.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    }
  ];

  const faqs = loc.faqs
    .map(
      (f) => `
          <details class="faq-item reveal">
            <summary>${f.q}<span class="faq-item__icon" aria-hidden="true"></span></summary>
            <div class="faq-item__body"><p>${f.a}</p></div>
          </details>`
    )
    .join("");

  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="page-hero page-hero--compact" aria-labelledby="loc-title">
      <div class="page-hero__media">
        <img src="/assets/images/showroom-interior.webp" alt="Illustrative automotive studio interior" width="1024" height="1024" loading="eager" decoding="async" />
        <p class="image-disclaimer">Illustrative image — not a photograph of the Elite Auto Spa shop.</p>
      </div>
      <div class="container">
        <div class="page-hero__inner">
          <span class="eyebrow reveal">Serving ${loc.city}, TX</span>
          <h1 id="loc-title" class="reveal" data-delay="1">${loc.h1}</h1>
          <p class="lead reveal" data-delay="2">${loc.intro}</p>
          <div class="btn-row reveal" data-delay="3">
            <a class="btn btn--primary" data-open-quote href="/contact.html">Get a Quote</a>
            <a class="btn btn--ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="loc-points">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Local Service</span>
          <h2 id="loc-points">${loc.pointsHeading}</h2>
        </div>
        <ul class="benefit-list">
${points}
        </ul>
      </div>
    </section>

    <section class="section section--alt" aria-labelledby="loc-services">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">What We Offer</span>
          <h2 id="loc-services">Services available in ${loc.city}</h2>
        </div>
        <div class="pill-row reveal">
${links}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="loc-faq">
      <div class="container narrow">
        <div class="section-head reveal">
          <span class="eyebrow">${loc.city} FAQ</span>
          <h2 id="loc-faq">Questions from ${loc.city} drivers</h2>
        </div>
        <div class="faq-list">${faqs}
        </div>
      </div>
    </section>
${ctaBand(`Serving ${loc.city} and the surrounding area`)}
  </main>
`;

  return {
    out: loc.path.replace(/^\//, ""),
    title: loc.metaTitle,
    description: loc.metaDesc,
    canonical: loc.path,
    jsonld,
    main
  };
}

const LOCATIONS = [
  {
    path: "/locations/boerne-tx.html",
    city: "Boerne",
    h1: "Automotive Restyling in Boerne, TX",
    metaTitle:
      "Auto Detailing, PPF & Ceramic Coatings in Boerne, TX | Elite Auto Spa",
    metaDesc:
      "Elite Auto Spa serves Boerne from its San Antonio shop with paint protection film, ceramic coatings, window tint, wraps, detailing, and restoration.",
    intro:
      "Elite Auto Spa serves Boerne from our shop at 4949 N Loop 1604 W, Suite 502, San Antonio. Bring your vehicle to the shop for PPF, ceramic and tint, or book mobile detailing at your home in Boerne.",
    pointsHeading: "Why Boerne drivers choose Elite Auto Spa",
    points: [
      { t: "Nearby shop", d: "Our San Antonio shop on N Loop 1604 W is a short drive from Boerne." },
      { t: "Hill Country driving", d: "Protection options suited to the roads and sun exposure many locals face." },
      { t: "Full service range", d: "From PPF and coatings to detailing and restoration under one roof." },
      { t: "Mobile detailing in Boerne", d: "Boerne is inside our mobile range. We bring our own water and power." }
    ],
    faqs: [
      { q: "Do you have a shop in Boerne?", a: "No. Our shop is at 4949 N Loop 1604 W, Suite 502, San Antonio, TX 78249, and we serve Boerne from there. Mobile detailing comes to you in Boerne. Call (830) 431-2088 to plan your visit." },
      { q: "Do you serve areas near Boerne?", a: "Yes. We serve Boerne, the Hill Country and Greater San Antonio. Mobile detailing is free within 25 miles of our shop and $0.50 per mile beyond. All other services are done at our San Antonio shop." },
      { q: "What are your hours?", a: "Monday–Friday 9:00 AM–5:00 PM. Saturday drop-off by arrangement; otherwise closed weekends." }
    ],
    serviceArea: true
  },
  {
    path: "/locations/san-antonio-tx.html",
    city: "San Antonio",
    h1: "Automotive Restyling for Greater San Antonio",
    metaTitle:
      "PPF, Ceramic Coatings & Detailing for San Antonio, TX | Elite Auto Spa",
    metaDesc:
      "Elite Auto Spa serves Greater San Antonio with paint protection film, ceramic coatings, window tint, wraps, detailing, and restoration from its San Antonio shop.",
    intro:
      "Our shop is at 4949 N Loop 1604 W, Suite 502, San Antonio. Mobile detailing comes to you across the metro.",
    pointsHeading: "Serving the Greater San Antonio metro",
    points: [
      { t: "Metro coverage", d: "Serving Greater San Antonio and surrounding communities." },
      { t: "Shop quality", d: "The same careful, finish-focused work our shop is known for." },
      { t: "Complete services", d: "PPF, coatings, tint, wraps, detailing, correction, and restoration." },
      { t: "Mobile detailing", d: "Free within 25 miles of our shop; $0.50 per mile beyond." }
    ],
    faqs: [
      { q: "Where is your shop?", a: "Our shop is in San Antonio at 4949 N Loop 1604 W, Suite 502. Detailing can also come to you; everything else is done at the shop." },
      { q: "How far do you travel?", a: "Mobile detailing is free within 25 miles of our shop and $0.50 per mile beyond. All other services are done at our shop." },
      { q: "Can I visit the shop?", a: "Absolutely. Our shop is at 4949 N Loop 1604 W, Suite 502, San Antonio, TX 78249. Open Monday to Friday, 9 AM to 5 PM." }
    ]
  }
];

export const locationPages = LOCATIONS.map(locationPage);

/* -------------------------------- GALLERY ------------------------------- */
const galleryItems = [
  ["/assets/images/projects/ppf-detail.webp", "Illustrative paint protection film application on a black hood", "Paint Protection Film"],
  ["/assets/images/projects/ceramic-coating.webp", "Illustrative close-up of water beading on a coated surface", "Ceramic Coating"],
  ["/assets/images/projects/window-tint.webp", "Illustrative dark sedan with tinted windows", "Window Tint"],
  ["/assets/images/projects/vinyl-wrap.webp", "Illustrative pickup truck in color-shift vinyl", "Vinyl Wrap"],
  ["/assets/images/projects/mobile-detailing.webp", "Illustrative interior detailing scene", "Detailing"],
  ["/assets/images/projects/paint-correction.webp", "Illustrative machine-polishing scene", "Paint Correction"],
  ["/assets/images/projects/restoration.webp", "Illustrative classic car in a workshop", "Restoration"],
  ["/assets/images/showroom-interior.webp", "Illustrative automotive studio interior", "Shop setting"]
];
const galleryFootage = [
  ["hero", "Automotive work", "A close look at work in progress inside the workshop.", 496, 850],
  ["airplane", "Aircraft work", "Work around an aircraft inside a hangar.", 496, 838],
  ["workshop", "Detailing work", "A short view of hands-on detailing.", 492, 842]
];

function galleryPage() {
  const trail = [
    { label: "Home", href: "/" },
    { label: "Gallery", href: "/gallery.html" }
  ];
  const cards = galleryItems
    .map(
      ([src, alt, cap], i) => `
          <figure class="gallery-item reveal" data-delay="${i % 4}">
            <a class="gallery-item__link" href="${src}" data-gallery-open aria-label="View ${cap} photo">
              <img data-src="${src}" alt="${alt}" width="1024" height="1024" loading="lazy" decoding="async" class="lazy-img" />
            </a>
            <figcaption>${cap}</figcaption>
          </figure>`
    )
    .join("");
  const footage = galleryFootage
    .map(([file, title, description, width, height]) => `
          <figure class="gallery-footage__item">
            <video data-lazy-video data-autoplay-video data-allow-mobile="true"
                   poster="/assets/video/${file === "hero" ? "hero-reel" : file}-poster.webp"
                   controls muted loop playsinline preload="none" width="${width}" height="${height}"
                   aria-label="Play ${title.toLowerCase()} footage">
              <source src="/assets/video/${file}.mp4" type="video/mp4" />
            </video>
            <figcaption><strong>${title}</strong><span>${description}</span></figcaption>
          </figure>`)
    .join("");

  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="section section--top" aria-labelledby="footage-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Supplied footage</span>
          <h1 id="footage-title">A closer look at the work</h1>
          <p class="lead">These clips show automotive work, detailing, and an aircraft project. Ask us about the work you have in mind and we&rsquo;ll discuss the right service.</p>
        </div>
        <div class="gallery-footage">${footage}
        </div>
      </div>
    </section>
    <section class="section section--top" aria-labelledby="gallery-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Service imagery</span>
          <h2 id="gallery-title">Illustrative service gallery</h2>
          <p class="lead">Illustrative service imagery. These are not customer vehicles or documented Elite Auto Spa projects; approved project photos will replace them when available.</p>
        </div>
        <div class="gallery-grid">${cards}
        </div>
        <dialog class="gallery-lightbox" data-gallery-dialog aria-label="Service image viewer">
          <div class="gallery-lightbox__frame">
            <button class="gallery-lightbox__close" type="button" data-gallery-close aria-label="Close photo viewer">&times;</button>
            <img class="gallery-lightbox__image" data-gallery-image alt="" />
            <div class="gallery-lightbox__footer">
              <button type="button" data-gallery-prev aria-label="Previous photo">&#8592; Previous</button>
              <p data-gallery-caption></p>
              <button type="button" data-gallery-next aria-label="Next photo">Next &#8594;</button>
            </div>
          </div>
        </dialog>
      </div>
    </section>
${ctaBand("Need help choosing a service? Let's talk.")}
  </main>
`;

  return {
    out: "gallery.html",
    title: "Shop Videos & Service Imagery | Elite Auto Spa — San Antonio, TX",
    description:
      "Watch automotive, detailing, and aircraft footage supplied for Elite Auto Spa, then explore clearly labeled illustrative service imagery.",
    canonical: "/gallery.html",
    extraScripts: ["/assets/js/gallery-lightbox.js"],
    jsonld: [breadcrumbLd(trail)],
    main
  };
}
export const galleryPageObj = galleryPage();

/* --------------------------------- ABOUT -------------------------------- */
function aboutPage() {
  const trail = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about.html" }
  ];
  const values = [
    { t: "Finish-first", d: "We focus on the small details that affect the final finish." },
    { t: "Straight talk", d: "Clear expectations, honest guidance, and no pressure — just the right service for your goals." },
    { t: "Careful craft", d: "Methodical prep and application because the details are what last." },
    { t: "Local roots", d: "Proud to serve Boerne and Greater San Antonio drivers and their vehicles." }
  ]
    .map(
      (v) =>
        `<li class="reveal"><span class="tick" aria-hidden="true">${check}</span><div><strong>${v.t}</strong><p>${v.d}</p></div></li>`
    )
    .join("\n");

  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="page-hero page-hero--compact" aria-labelledby="about-title">
      <div class="page-hero__media">
        <img src="/assets/images/showroom-interior.webp" alt="Illustrative automotive studio interior" width="1024" height="1024" loading="eager" decoding="async" />
        <p class="image-disclaimer">Illustrative image — not a photograph of the Elite Auto Spa shop.</p>
      </div>
      <div class="container">
        <div class="page-hero__inner">
          <span class="eyebrow reveal">About Us</span>
          <h1 id="about-title" class="reveal" data-delay="1">A dedicated shop for vehicle care</h1>
          <p class="lead reveal" data-delay="2">Elite Auto Spa is an automotive restyling shop in San Antonio, TX, serving Greater San Antonio, Boerne and the Hill Country with protection, restyling, detailing, and restoration.</p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="about-story">
      <div class="container narrow">
        <div class="prose reveal">
          <h2 id="about-story">Our approach</h2>
          <p>We work from a dedicated shop built for careful prep and finish work. Services include paint protection film, ceramic coatings, window tint, wraps, detailing, correction, and restoration.</p>
          <p>We serve Greater San Antonio, Boerne and the Hill Country. Mobile detailing comes to your home or office; all other services are completed at our San Antonio shop.</p>
          <p class="disclaimer"><strong>Business details:</strong> Elite Auto Spa is the DBA of Elite Mobile Detail LLC.</p>
        </div>
      </div>
    </section>

    <section class="section section--alt" aria-labelledby="about-values">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">What Guides Us</span>
          <h2 id="about-values">Our values</h2>
        </div>
        <ul class="benefit-list">
${values}
        </ul>
      </div>
    </section>
${ctaBand("Questions about the shop? Let's talk.")}
  </main>
`;

  return {
    out: "about.html",
    title: "About Elite Auto Spa | Restyling Shop in San Antonio, TX",
    description:
      "Elite Auto Spa is an automotive restyling shop in San Antonio, TX serving Greater San Antonio, Boerne and the Hill Country with PPF, ceramic coatings, tint, wraps, detailing, and restoration.",
    canonical: "/about.html",
    jsonld: [
      { "@context": "https://schema.org", ...businessNode },
      breadcrumbLd(trail)
    ],
    main
  };
}
export const aboutPageObj = aboutPage();

/* ---------------------------------- FAQ --------------------------------- */
export const FAQS = [
  { q: "What is paint protection film and is it worth it in Texas?", a: "Paint protection film (PPF) is a clear, durable urethane film applied over your vehicle's paint to help guard against rock chips, road debris, and minor abrasions. In Texas, where highway driving and sun exposure are common, many owners choose PPF on high-impact areas such as the hood, bumper, and mirrors to help preserve the finish." },
  { q: "How long do ceramic coatings last?", a: "We apply APEX graphene ceramic coating, backed by an 8-year warranty and recorded on your Carfax. We'll go over the simple care routine that keeps it performing." },
  { q: "What is the difference between ceramic coating and PPF?", a: "Ceramic coating is a liquid polymer that cures to a hard, hydrophobic layer that makes cleaning easier and adds gloss, but it is not designed to stop rock chips. Paint protection film is a thicker physical film built to absorb impact from debris. Many owners combine both: PPF on impact zones and ceramic coating over the rest." },
  { q: "How dark can window tint legally be in Texas?", a: "Texas regulates window tint by visible light transmission (VLT) and by window position, and rules can change. Because legal limits vary and are updated periodically, please confirm current Texas tint regulations with official state sources before choosing a shade. We are happy to walk you through compliant options." },
  { q: "Do you offer mobile detailing in Boerne and San Antonio?", a: "Yes. Detailing is our mobile service, and our van brings its own water and power to your home or office in San Antonio, Boerne and nearby. Mobile detailing is free within 25 miles of our shop and $0.50 per mile beyond. PPF, ceramic coatings, tint and all other services are done at our shop." },
  { q: "How do I request a quote from Elite Auto Spa?", a: "Use the Get a Quote button to open our quick multi-step form, or call (830) 431-2088. Share your vehicle details and the service you're interested in, and we'll follow up during business hours." },
  { q: "What is your cancellation policy?", a: "There's no cancellation fee. We just ask for at least 24 hours' notice if you need to cancel or reschedule." },
  { q: "Do you offer warranties?", a: "Yes. Clear NOVASHIELD paint protection film: 12-year warranty. Color-change PPF: 10-year warranty. APEX graphene ceramic coating: 8-year warranty. NOVASHIELD nano-ceramic window tint: lifetime warranty. PPF and ceramic installs are reported to Carfax." },
  { q: "How should I maintain my vehicle after service?", a: "Aftercare varies by service — coatings, film, and wraps each have specific needs. We provide simple maintenance guidance so your results last as long as possible." }
];

function faqPage() {
  const trail = [
    { label: "Home", href: "/" },
    { label: "FAQ", href: "/faq.html" }
  ];
  const items = FAQS.map(
    (f) => `
          <details class="faq-item reveal">
            <summary>${f.q}<span class="faq-item__icon" aria-hidden="true"></span></summary>
            <div class="faq-item__body"><p>${f.a}</p></div>
          </details>`
  ).join("");

  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="section section--top" aria-labelledby="faq-title">
      <div class="container narrow">
        <div class="section-head reveal">
          <span class="eyebrow">Answers</span>
          <h1 id="faq-title">Frequently asked questions</h1>
          <p class="lead">Helpful information about our services in San Antonio, Boerne and the Texas Hill Country. Still have questions? Call ${SITE.phone}.</p>
        </div>
        <div class="faq-list">${items}
        </div>
      </div>
    </section>
${ctaBand("Didn't find your answer? Let's talk.")}
  </main>
`;

  return {
    out: "faq.html",
    title: "FAQ | Elite Auto Spa — PPF, Ceramic Coatings, Tint & More",
    description:
      "Answers to common questions about paint protection film, ceramic coatings, window tint, detailing, and more at Elite Auto Spa in San Antonio & Boerne, TX.",
    canonical: "/faq.html",
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      },
      breadcrumbLd(trail)
    ],
    main
  };
}
export const faqPageObj = faqPage();

/* -------------------------------- CONTACT ------------------------------- */
function contactPage() {
  const trail = [
    { label: "Home", href: "/" },
    { label: "Contact", href: "/contact.html" }
  ];

  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="section section--top" aria-labelledby="contact-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Get in Touch</span>
          <h1 id="contact-title">Contact Elite Auto Spa</h1>
          <p class="lead">Call, email, or request a quote and we'll follow up during business hours.</p>
        </div>

        <div class="contact-grid">
          <div class="contact-card reveal">
            <h2>Visit the shop</h2>
            <address>
              <strong class="legal-name">Elite Auto Spa</strong><br />
              ${SITE.street}<br />
              ${SITE.city}, ${SITE.region} ${SITE.postal}
            </address>
            <p class="contact-line"><a class="btn btn--ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a></p>
            <p class="contact-line"><a class="link" href="mailto:${SITE.email}">${SITE.email}</a></p>

            <h3>Hours</h3>
            <ul class="hours-list">
              <li><span>Mon&ndash;Fri</span><span>9:00 AM &ndash; 5:00 PM</span></li>
              <li><span>Saturday</span><span>Drop-off by arrangement</span></li>
              <li><span>Sunday</span><span>Closed</span></li>
            </ul>

            <h3>Service area</h3>
            <p>Greater San Antonio, Boerne and the Hill Country. Mobile detailing is free within 25 miles of our shop and $0.50 per mile beyond.</p>
          </div>

          <div class="contact-card contact-card--cta reveal" data-delay="1">
            <h2>Request a quote</h2>
            <p>The fastest way to get started is our quick multi-step quote form. Tell us about your vehicle and the service you're interested in.</p>
            <a class="btn btn--primary btn--block" data-open-quote href="mailto:${SITE.email}?subject=Quote%20request">Open the Quote Form</a>
            <noscript><p class="hint" style="margin-top:1rem">With JavaScript off, email <a href="mailto:${SITE.email}">${SITE.email}</a> or call ${SITE.phone} and we&rsquo;ll take the details over the phone.</p></noscript>
            <p class="hint" style="margin-top:1rem">Prefer to talk? Call ${SITE.phone} during business hours and we'll help right away.</p>

            <div class="map-embed">
              <iframe
                title="Map to Elite Auto Spa, 4949 N Loop 1604 W, San Antonio"
                src="https://www.google.com/maps?q=4949+N+Loop+1604+W+Suite+502,+San+Antonio,+TX+78249&output=embed"
                loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
`;

  return {
    out: "contact.html",
    title: "Contact Elite Auto Spa | San Antonio & Boerne, TX",
    description:
      "Contact Elite Auto Spa in San Antonio, TX. Call (830) 431-2088, email us, or request a quote for PPF, ceramic coatings, window tint, wraps, detailing, and restoration.",
    canonical: "/contact.html",
    jsonld: [
      { "@context": "https://schema.org", ...businessNode },
      breadcrumbLd(trail)
    ],
    main
  };
}
export const contactPageObj = contactPage();

/* ------------------------------ THANK YOU ------------------------------ */
function thankYouPage() {
  const trail = [
    { label: "Home", href: "/" },
    { label: "Thank you", href: "/thank-you.html" }
  ];
  const main = `
${breadcrumb(trail)}
  <main id="main">
    <section class="section section--top" aria-labelledby="thanks-title">
      <div class="container narrow">
        <div class="cta-band reveal is-visible">
          <span class="eyebrow">Request received</span>
          <h1 id="thanks-title">Thank you for contacting Elite Auto Spa.</h1>
          <p class="lead">Your quote request is with our team. We&rsquo;ll follow up during business hours.</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="/">Return home</a>
            <a class="btn btn--ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>
          </div>
        </div>
      </div>
    </section>
  </main>
`;
  return {
    out: "thank-you.html",
    title: "Thank You | Elite Auto Spa",
    description: "Your Elite Auto Spa quote request has been received.",
    canonical: "/thank-you.html",
    robots: "noindex, nofollow",
    noindex: true,
    jsonld: [breadcrumbLd(trail)],
    main
  };
}
export const thankYouPageObj = thankYouPage();

/* --------------------------------- LEGAL -------------------------------- */
const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

function legalPage({ out, title, description, canonical, sourceFile }) {
  const legalText = readFileSync(new URL(`../legal/${sourceFile}`, import.meta.url), "utf8");
  const heading = title.split(" | ")[0];
  const main = `
  <main id="main">
    <section class="section section--top">
      <div class="container narrow">
        <h1 class="legal-heading">${heading}</h1>
        <div class="legal-document">${escapeHtml(legalText)}</div>
      </div>
    </section>
  </main>
`;
  return { out, title, description, canonical, jsonld: [], main };
}

export const privacyPageObj = legalPage({
  out: "privacy-policy.html",
  title: "Privacy Policy | Elite Auto Spa",
  description: "Privacy Policy for Elite Auto Spa.",
  canonical: "/privacy-policy.html",
  sourceFile: "privacy-policy.txt"
});

export const smsPageObj = legalPage({
  out: "sms-terms.html",
  title: "SMS Terms & Conditions | Elite Auto Spa",
  description: "SMS Terms & Conditions for Elite Auto Spa.",
  canonical: "/sms-terms.html",
  sourceFile: "sms-terms.txt"
});
