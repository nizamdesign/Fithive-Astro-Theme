// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import sitemap from '@astrojs/sitemap';

const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs and absolute Open Graph image URLs.
  site: SITE_URL || 'https://example.com',

  output: 'static',

  build: {
    // Keeps /about rather than /about/, matching the template's links.
    format: 'file',
  },

  trailingSlash: 'never',
  integrations: [sitemap()],
});