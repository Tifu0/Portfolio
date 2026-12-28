/**
 * The public address of the site, for the metadata that needs absolute links.
 * Vercel fills in its own variable. SITE_URL wins when there is another domain.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000");
