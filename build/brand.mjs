/* ==========================================================================
   Elite Auto Spa — brand marks
   --------------------------------------------------------------------------
   The supplied brand assets (assets/images/brand/) are the single source of
   truth for the logo. They are shipped as raster files and referenced from a
   tiny inline <symbol> sprite so:

     - every page carries `id="eas-logo"` (the brand layer probe),
     - call sites stay markup-identical to the previous vector recreation,
     - there is exactly one place to change the asset path.

   Use:  <svg class="x" role="img" aria-label="Elite Auto Spa"><use href="#eas-logo"/></svg>
   Symbols: eas-logo (wing lockup, 384x188), eas-badge (round badge, 384x384).

   Asset paths are root-relative so they resolve from any nested page.
   ========================================================================== */

const BRAND = "/assets/images/brand";

export const brandSprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="eas-logo" viewBox="0 0 384 188">
    <image href="${BRAND}/wing-logo.webp" x="0" y="0" width="384" height="188" />
  </symbol>
  <symbol id="eas-badge" viewBox="0 0 384 384">
    <image href="${BRAND}/badge.webp" x="0" y="0" width="384" height="384" />
  </symbol>
</svg>
`;

/* Inline lockups used by header/footer/hero/promo. */
export const logoWide = (cls = "brand__logo") =>
  `<svg class="${cls}" viewBox="0 0 384 188" role="img" aria-label="Elite Auto Spa"><use href="#eas-logo" width="384" height="188"/></svg>`;
export const logoBadge = (cls = "badge") =>
  `<svg class="${cls}" viewBox="0 0 384 384" role="img" aria-label="Elite Auto Spa — Elite Mobile Detail badge"><use href="#eas-badge" width="384" height="384"/></svg>`;
