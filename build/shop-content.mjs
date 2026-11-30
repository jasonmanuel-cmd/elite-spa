// Publish only owner-approved material. Paths refer to assets checked into the site.
// pair: {before, after, vehicle, panel, service}; use the same angle and lighting.
// review: {text, author, url}; use the exact permitted wording and Google review URL.
export const shop = { poster: null, video: null, pair: null, review: null };

// Local web copies. Capture IDs match source-images/shop-website/inventory.json.
export const shopPhotos = [
  { id:23, name:"installation-bay", caption:"Under the bay lights", alt:"Technician leaning over a black car beneath hexagonal shop lights" },
  { id:3, name:"film-installation", caption:"Laying the film", alt:"Hands smoothing a clear sheet over a white panel with a green squeegee" },
  { id:5, name:"coupe-at-the-shop", caption:"At the showroom door", alt:"Dark Mercedes coupe facing the camera at the open shop door" },
  { id:22, name:"panel-reflections", caption:"Following the panel", alt:"Shop lights reflected in a glossy dark panel as a technician works above it" },
  { id:4, name:"water-beads", caption:"Water on the finish", alt:"Close-up of water droplets on the curved edge of a dark body panel" },
  { id:15, name:"porsche-in-daylight", caption:"Out in the daylight", alt:"Front view of a dark Porsche with daylight reflected in its hood" }
];

export function shopGallery(limit = shopPhotos.length) {
  return `<div class="shop-photo-grid">${shopPhotos.slice(0,limit).map(photo=>`
    <figure class="shop-photo reveal">
      <img src="/assets/images/shop/${photo.name}.webp" alt="${photo.alt}" width="960" height="720" loading="lazy" decoding="async">
      <figcaption>${photo.caption}</figcaption>
    </figure>`).join("")}</div>`;
}
