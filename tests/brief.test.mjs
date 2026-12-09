import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { modal } from "../build/partials.mjs";

const root = new URL("..", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const pages = [
  "index.html",
  "about.html",
  "contact.html",
  "faq.html",
  "gallery.html",
  "privacy-policy.html",
  "sms-terms.html",
  "locations/boerne-tx.html",
  "locations/san-antonio-tx.html",
  "services/paint-protection-film.html",
  "services/ceramic-coatings.html",
  "services/window-tint.html",
  "services/vinyl-wraps.html",
  "services/mobile-detailing.html",
  "services/paint-correction.html",
  "services/vehicle-restoration.html",
  "services/overspray-removal.html"
];

test("the shared quote form keeps service consent optional and sends separate marketing consent", () => {
  const dom = new JSDOM(modal());
  const document = dom.window.document;
  const serviceConsent = document.querySelector("#sms-consent");
  const marketingConsent = document.querySelector("#sms-marketing-consent");

  assert.ok(serviceConsent);
  assert.equal(serviceConsent.hasAttribute("data-consent-required"), false);
  assert.ok(marketingConsent);
  assert.equal(marketingConsent.name, "sms_marketing_consent");
  assert.equal(marketingConsent.value, "yes");
  assert.equal(marketingConsent.checked, false);
  assert.match(marketingConsent.closest(".consent").textContent, /Not required to get a quote or service/);
  dom.window.close();
});

test("generated pages use the San Antonio shop address and never ship the retired Boerne address", () => {
  for (const path of pages) {
    const html = read(path);
    assert.match(html, /4949 N Loop 1604 W, Suite 502/);
    assert.doesNotMatch(html, /108 Scheele Rd|78015|29\.7958|-98\.7302|25% cancellation/i, path);
    assert.match(html, /San Antonio, TX/);
  }
});

test("the primary business schema uses supplied San Antonio coordinates without a price range", () => {
  const dom = new JSDOM(read("index.html"));
  const nodes = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')]
    .map((node) => JSON.parse(node.textContent));
  const business = nodes.find((node) => node["@id"] === "https://www.eliteautospatx.com/#business");

  assert.ok(business);
  assert.equal(business.address.streetAddress, "4949 N Loop 1604 W, Suite 502");
  assert.equal(business.address.addressLocality, "San Antonio");
  assert.equal(business.address.postalCode, "78249");
  assert.deepEqual(business.geo, { "@type": "GeoCoordinates", latitude: 29.593958, longitude: -98.583399 });
  assert.equal("priceRange" in business, false);
  dom.window.close();
});

test("preview-only search exclusion does not noindex the canonical production domain", () => {
  const config = JSON.parse(read("vercel.json"));
  const headers = config.headers || [];
  assert.ok(headers.some((rule) =>
    rule.headers?.some((header) => header.key === "X-Robots-Tag" && header.value === "noindex, nofollow") &&
    rule.has?.some((matcher) => matcher.type === "host" && matcher.value === "elite-spa-ten.vercel.app")
  ));
});

test("the homepage makes no unsupported price or savings claims", () => {
  const dom = new JSDOM(read("index.html"));
  const visibleCopy = dom.window.document.body.textContent;
  assert.doesNotMatch(visibleCopy, /\$1,795|\$695|no one can beat.*price|free wax/i);
  dom.window.close();
});

test("supplied media has visible context and real static fallbacks", () => {
  const dom = new JSDOM(read("index.html"));
  const document = dom.window.document;
  const media = [
    ["#hero-film", "/assets/video/hero.mp4", "/assets/video/hero-reel-poster.webp"],
    ["#aircraft video", "/assets/video/airplane.mp4", "/assets/video/airplane-poster.webp"],
    ["#why video", "/assets/video/workshop.mp4", "/assets/video/workshop-poster.webp"]
  ];
  for (const [selector, src, poster] of media) {
    const video = document.querySelector(selector);
    assert.ok(video, selector);
    assert.equal(video.querySelector("source")?.getAttribute("src"), src);
    assert.equal(video.controls, true, `${selector} needs a manual play control`);
    assert.equal(video.hasAttribute("data-autoplay-video"), true);
    assert.equal(video.getAttribute("aria-hidden"), null);
    assert.equal(video.getAttribute("poster"), poster);
    assert.ok(existsSync(new URL(`.${src}`, root)), src);
    assert.ok(existsSync(new URL(`.${poster}`, root)), poster);
  }
  assert.match(document.querySelector("#aircraft-title")?.textContent ?? "", /No matter on the ground or in the sky!/);
  assert.ok(document.querySelector(".shop-flyer img[src='/assets/images/shop-promo.jpg']"));
  assert.match(document.querySelector(".shop-flyer figcaption")?.textContent ?? "", /past promotional artwork.*confirm current offers/i);
  dom.window.close();
});

test("AI search crawlers and agents can discover the canonical site", () => {
  const robots = read("robots.txt");

  for (const crawler of ["OAI-SearchBot", "PerplexityBot", "Codex-SearchBot", "Googlebot", "Bingbot", "Applebot"]) {
    assert.match(robots, new RegExp(`User-agent: ${crawler}\\r?\\nAllow: /`), crawler);
  }

  assert.ok(existsSync(new URL("llms.txt", root)));
  const llms = read("llms.txt");
  assert.match(llms, /https:\/\/www\.eliteautospatx\.com\//);
  assert.match(llms, /4949 N Loop 1604 W, Suite 502/);
  assert.match(llms, /Paint Protection Film/);
  assert.match(llms, /Mobile detailing is the only service offered at a customer/);
});

test("homepage and service schemas establish their local entity and canonical service pages", () => {
  const home = new JSDOM(read("index.html"));
  assert.match(home.window.document.querySelector("h1")?.textContent ?? "", /Automotive Restyling in San Antonio/);
  home.window.close();

  for (const path of pages.filter((page) => page.startsWith("services/"))) {
    const dom = new JSDOM(read(path));
    const schemas = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')]
      .map((node) => JSON.parse(node.textContent));
    const service = schemas.find((node) => node["@type"] === "Service");

    assert.ok(service, path);
    assert.equal(service.provider?.["@id"], "https://www.eliteautospatx.com/#business", path);
    assert.equal(service.url, `https://www.eliteautospatx.com/${path}`, path);
    dom.window.close();
  }
});

test("visitor-facing copy avoids generic luxury and AI-style phrasing", () => {
  const bannedPhrases = [
    /\bpremium\b/i,
    /\bluxury\b/i,
    /premium automotive restyling/i,
    /showroom-level/i,
    /\btailored\b/i,
    /revitalize your ride/i,
    /transform your (vehicle|look)/i,
    /your vehicle deserves/i
  ];

  for (const path of pages) {
    const dom = new JSDOM(read(path));
    dom.window.document.querySelectorAll("script, style, noscript").forEach((node) => node.remove());
    const text = dom.window.document.body.textContent;

    for (const phrase of bannedPhrases) {
      assert.doesNotMatch(text, phrase, `${path}: ${phrase}`);
    }
    dom.window.close();
  }
});

test("illustrative imagery is not presented as completed Elite Auto Spa work", () => {
  const gallery = new JSDOM(read("gallery.html"));
  const galleryDocument = gallery.window.document;
  const galleryText = galleryDocument.body.textContent;

  assert.match(galleryText, /Illustrative service imagery/i);
  assert.match(galleryText, /not customer vehicles or documented Elite Auto Spa projects/i);
  assert.doesNotMatch(galleryText, /\bOur Work\b|Project gallery|from our shop/i);
  assert.doesNotMatch(galleryDocument.querySelector('meta[name="description"]')?.content ?? "", /work from Elite Auto Spa/i);
  assert.equal(galleryDocument.querySelectorAll("h1").length, 1);
  assert.equal(galleryDocument.querySelectorAll(".gallery-footage video").length, 3);
  for (const video of galleryDocument.querySelectorAll(".gallery-footage video")) {
    assert.equal(video.controls, true);
    assert.equal(video.hasAttribute("muted"), true);
    assert.ok(video.querySelector("source[src]"));
  }
  gallery.window.close();

  for (const path of pages.filter((page) => page.startsWith("services/")).concat([
    "about.html",
    "locations/boerne-tx.html",
    "locations/san-antonio-tx.html"
  ])) {
    const dom = new JSDOM(read(path));
    assert.match(
      dom.window.document.querySelector(".image-disclaimer")?.textContent ?? "",
      /Illustrative image/i,
      path
    );
    dom.window.close();
  }
});

test("supporting repository copy retains current business facts and avoids removed luxury wording", () => {
  const readme = read("README.md");
  const packageJson = read("package.json");
  const styles = read("assets/css/styles.css");

  assert.match(readme, /4949 N Loop 1604 W, Suite 502, San Antonio, TX 78249/);
  assert.doesNotMatch(readme, /108 Scheele Rd|78015/i);
  assert.doesNotMatch(packageJson, /premium automotive restyling/i);
  assert.doesNotMatch(styles, /premium automotive restyling/i);
});

test("service-area stats place San Antonio in a full-width location card above three metrics", () => {
  const dom = new JSDOM(read("index.html"));
  const location = dom.window.document.querySelector("#service-area .stats .stat--location");
  const metrics = [...dom.window.document.querySelectorAll("#service-area .stats .stat--metric")]
    .map((node) => node.querySelector(".stat__num, .stat__value").textContent.trim());

  assert.equal(location?.querySelector(".stat__value")?.textContent.trim(), "San Antonio");
  assert.deepEqual(metrics, ["3", "Mobile", "8"]);
  dom.window.close();
});
