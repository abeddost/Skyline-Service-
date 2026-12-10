import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The public address. Canonical links, the sitemap, robots.txt and the share
// tags are built from it, so it has to be the address that Vercel serves as
// the main one (with www). SITE_URL in Vercel overrides it; leave that unset.
const site = process.env.SITE_URL || 'https://www.mainstadt-reinigung.de';

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  // Short address to hand to customers. On Vercel the redirect in vercel.json
  // answers first; this one makes it work in local development too.
  redirects: { '/anfrage': '/angebot' },
  integrations: [sitemap({ filter: (page) => !page.endsWith('/404') })],
});
