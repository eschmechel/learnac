// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://learnac.dev',
  integrations: [mdx(), sitemap()],
  vite: {
    server: {
      fs: { allow: ['..'] },
      // In production learnac.dev/api/* goes to the Worker. In dev, send it to `wrangler dev`.
      proxy: { '/api': 'http://localhost:8787' },
    },
  },
});