/** Google Maps links for a place name, address or "lat, lng". Neither needs an API key. */

/** Opens the place in Google Maps (the app on phones). */
export const mapsUrl = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

/** The embeddable map for an <iframe>. Its host is allowed in src/lib/security/headers.ts. */
export const mapsEmbedUrl = (place: string, zoom = 14) =>
  `https://www.google.com/maps?q=${encodeURIComponent(place)}&z=${zoom}&hl=en&output=embed`;
