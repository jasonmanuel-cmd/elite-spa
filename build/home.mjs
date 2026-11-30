import { shop, shopGallery } from "./shop-content.mjs";
import { SITE } from "./partials.mjs";
import { SERVICES } from "./pages.mjs";
import { cinematicSection } from "./experience.mjs";
import { FAQS } from "./other-pages.mjs";

const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const quote = `<a class="btn btn--primary" data-open-quote href="/contact.html">Get a Fast Quote</a>`;
const call = `<a class="btn btn--ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>`;

function film(id, poster, sources, hero = false) {
  return `<img class="film-poster" src="${esc(poster)}" alt="" width="1280" height="720" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>
    ${sources.length ? `<video id="${id}" data-showroom-film aria-hidden="true" tabindex="-1" muted playsinline loop preload="none" poster="${esc(poster)}">
      ${sources.map(path=>`<source data-src="${esc(path)}" type="${path.endsWith(".webm") ? "video/webm" : "video/mp4"}">`).join("")}</video>` : ""}`;
}
const playControl = id => `<button class="film-toggle" type="button" aria-controls="${id}" hidden>Play film</button>`;

function jobProof(pair) {
  return `<div class="job-proof"><span class="eyebrow">Shop work</span><h2 id="work-title">${esc(pair.vehicle)} · ${esc(pair.panel)}</h2>
    <p>${esc(pair.service)}. Same panel and angle, before and after.</p>
    <div class="proof-pair">${["before","after"].map((key,i)=>`<figure><img src="${esc(pair[key])}" alt="${key}: ${esc(pair.vehicle)} ${esc(pair.panel)}" loading="lazy"><figcaption>${i ? "After" : "Before"}</figcaption></figure>`).join("")}</div>
    <div class="proof-controls" hidden><button type="button" data-pos="100">Before</button><label>Compare <input type="range" min="0" max="100" value="50"></label><button type="button" data-pos="0">After</button><button type="button" data-stills>Show both stills</button></div></div>`;
}

export function home(content = shop) {
  const poster = content.poster || "/assets/video/hero-poster.webp";
  const heroSources = content.poster ? (content.video ? [content.video] : []) : ["/assets/video/hero.webm","/assets/video/hero.mp4"];
  return `<main id="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__media">${film("hero-film",poster,heroSources,true)}<span class="light-sweep" aria-hidden="true"></span></div>
      <div class="container"><div class="hero__inner">
        <span class="eyebrow">Premium Automotive Restyling</span>
        <h1 id="hero-title"><span class="text-gradient">Revitalize Your Ride.</span></h1>
        <p class="lead">Paint protection film, APEX ceramic coatings, NOVASHIELD window tint and detailing in San Antonio, Boerne and the Texas Hill Country.</p>
        <div class="btn-row">${quote}${call}</div>
        <p class="trust-line"><span>San Antonio shop</span><span>Boerne &amp; Hill Country</span></p>
      </div></div>
      <div class="film-credit">${content.poster ? "" : "<small>Showroom concept</small>"}${heroSources.length ? playControl("hero-film") : ""}</div>
    </section>
    ${cinematicSection()}
    <section class="section" id="services" aria-labelledby="services-title"><div class="container">
      <div class="section-head reveal"><span class="eyebrow">What we do</span><h2 id="services-title">A full restyling studio under one roof</h2>
      <p class="lead">Stone chips call for film. Wash swirls call for correction. Find the treatment that fits your car.</p></div>
      <div class="grid grid--2 grid--4">${SERVICES.map(s=>`<article class="card service-card reveal"><div><h3>${s.short}</h3><p>${s.benefits[0].d}</p></div><a class="service-card__link" href="${s.path}"><span class="stretched" aria-hidden="true"></span>Explore ${s.short} <span aria-hidden="true">→</span></a></article>`).join("")}</div>
    </div></section>
    <hr class="divider">
    <section class="section" id="work" aria-labelledby="work-title"><div class="container">
      ${content.pair ? jobProof(content.pair) : `<div class="section-head reveal"><span class="eyebrow">From the shop</span><h2 id="work-title">A look at the finish</h2><p class="lead">Step into the installation bay for a closer look at the film, the paint and the hands doing the work.</p></div>${shopGallery(3)}`}
      <div class="btn-row section-actions"><a class="btn btn--ghost" href="/gallery.html">View the gallery</a></div>
    </div></section>
    <section class="section" id="why" aria-labelledby="why-title"><div class="container split split--media-first">
      <div class="split__media showroom-window reveal">${film("detail-film","/assets/video/showroom-poster.webp",["/assets/video/showroom.webm","/assets/video/showroom.mp4"])}<div class="film-credit"><small>Showroom concept</small>${playControl("detail-film")}</div></div>
      <div class="reveal"><span class="eyebrow">Why Elite Auto Spa</span><h2 id="why-title">A showroom experience, not a car wash</h2><p class="lead">Look closely at the panel edges, the clarity of the glass and the reflection in the paint. Tell us what you want to protect or change.</p><a class="btn btn--ghost" href="/about.html">About the shop</a></div>
    </div></section>
    ${content.review ? `<section class="container testimonial shop-review"><span class="eyebrow">Customer review</span><blockquote>${esc(content.review.text)}</blockquote><cite>${esc(content.review.author)} · <a href="${esc(content.review.url)}">Google review</a></cite></section>` : ""}
    <section class="section" id="service-area" aria-labelledby="area-title"><div class="container"><div class="cta-band reveal"><span class="eyebrow">Service area</span><h2 id="area-title">San Antonio, Boerne &amp; the Texas Hill Country</h2>
      <p>Visit our San Antonio shop for PPF, ceramic, tint, wraps and correction. Mobile detailing comes to your address.</p><div class="btn-row"><a class="btn btn--ghost" href="/locations/boerne-tx.html">Boerne details</a><a class="btn btn--ghost" href="/locations/san-antonio-tx.html">San Antonio details</a></div></div></div></section>
    <section class="section" id="faq" aria-labelledby="faq-title"><div class="container narrow"><div class="section-head reveal"><span class="eyebrow">Answers</span><h2 id="faq-title">Frequently asked questions</h2></div>
      <div class="faq-list">${FAQS.slice(0,6).map(f=>`<details class="faq-item"><summary>${f.q}<span class="faq-item__icon" aria-hidden="true"></span></summary><div class="faq-item__body"><p>${f.a}</p></div></details>`).join("")}</div></div></section>
    <div class="container shop-promo"><a data-open-quote aria-label="Request a detailing quote from Elite Auto Spa" href="/contact.html"><img src="/assets/images/brand/promo.webp" alt="" loading="lazy" width="1097" height="234"></a></div>
    <section class="section" aria-labelledby="cta-title"><div class="container"><div class="cta-band reveal"><span class="eyebrow">Get started</span><h2 id="cta-title">Ready to protect your ride?</h2><p>Send a request. We'll confirm the scope and timing with you.</p><div class="btn-row">${quote}${call}</div></div></div></section>
  </main>`;
}
