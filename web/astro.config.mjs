// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://learnac.dev',
  integrations: [mdx(), sitemap()],
  // Served from our own domain, so no visitor's browser calls a font host.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Archivo',
      cssVariable: '--font-archivo',
      options: {
        variants: [
          {
            src: ['@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2'],
            weight: '100 900',
            stretch: '62% 125%',
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    server: {
      fs: { allow: ['..'] },
      // In production learnac.dev/api/* goes to the Worker. In dev, send it to `wrangler dev`.
      proxy: { '/api': 'http://localhost:8787' },
    },
  },
});