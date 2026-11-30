# San Antonio brief — TDD evidence

## Source

Journeys were derived from the November 30, 2026 developer brief and the supplied shop coordinates.

## Journeys and guarantees

| Journey | Guarantee | Test |
|---|---|---|
| A visitor finds the shop | Every generated public page uses the San Antonio shop address and never publishes the retired Boerne address or coordinates. | `tests/brief.test.mjs` |
| A search engine reads the site | The business schema uses `29.593958, -98.583399`, has no `priceRange`, and production remains indexable. | `tests/brief.test.mjs` |
| A prospect asks for a quote | Service and marketing SMS consents are separate and optional; the request includes explicit consent choices and a submission ID. | `tests/brief.test.mjs`, `tests/quote.test.mjs` |
| The shop receives a lead | Resend email is delivered first; optional GHL forwarding is normalized, disabled by default, bounded to five seconds, and cannot turn an email delivery into a customer-visible failure. | `tests/quote.test.mjs` |
| A visitor sees approved claims only | The homepage omits legacy price/savings claims and all cancellation-fee wording is removed. | `tests/brief.test.mjs` |

## RED → GREEN evidence

1. **Address/schema/consent/GHL behavior**
   - RED: `pnpm build; node --test tests/brief.test.mjs tests/quote.test.mjs` initially failed the newly added brief requirements before production changes.
   - GREEN: after the implementation, `pnpm build; pnpm test` passed all 41 tests.

2. **Unsupported homepage price claim**
   - RED: `node --test tests/brief.test.mjs` failed on the legacy testimonial's price comparison.
   - GREEN: removed the legacy testimonial block rather than changing a customer's quote; final `pnpm test` passed all 41 tests.

## Final validation

| Command | Result |
|---|---|
| `pnpm build` | PASS — 18 pages and sitemap generated |
| `pnpm test` | PASS — 41 tests |
| `pnpm test:browser` | PASS — responsive, accessibility, navigation, and no-JS checks |
| `pnpm test:quote-browser` | PASS — desktop/mobile quote flows, retry/timeout/deduplication, and success redirect |

## Coverage

This project has no coverage script or coverage tool configured. The relevant unit, integration, and browser suites above were run in full. The untested operational step is receiving an actual GHL webhook: this remains intentionally disabled in production until a webhook URL is supplied.

## Follow-up: service-area stat labels

- RED: `node --test tests/brief.test.mjs` failed because “San Antonio” and “Mobile” used the large numeric-counter typography.
- GREEN: converted these to compact, non-wrapping display values. `node --test tests/brief.test.mjs` passed 6 tests and `pnpm test:browser` verified neither label wraps or overflows at a 620px viewport.

## Follow-up: service-area hierarchy

- RED: `node --test tests/brief.test.mjs` failed because the location and supporting metrics shared one row.
- GREEN: moved the San Antonio shop location into a full-width card above three supporting metrics. `pnpm test` passed 42 tests; `pnpm test:browser` verified the top card spans the grid and the three metrics share the row below.
