// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/** One variable font file, Latin letters only, served from our own domain so no visitor's browser calls a font host. */
const font = (/** @type {string} */ name, /** @type {string} */ file, /** @type {`--${string}`} */ cssVariable, /** @type {string} */ weight, /** @type {string} */ fallback) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks: [fallback],
  options: {
    variants: /** @type {[any]} */ ([{ src: [`@fontsource-variable/${file}/files/${file}-latin-wght-normal.woff2`], weight, style: 'normal' }]),
  },
});

// https://astro.build/config
export default defineConfig({
  site: 'https://learnac.dev',
  integrations: [
    mdx(),
    // The states page is for looking at the design, and nobody should land on "Passed" from a search.
    sitemap({ filter: (page) => !/\/(states|passed)\/$/.test(page) }),
  ],
  fonts: [
    font('Host Grotesk', 'host-grotesk', '--font-host-grotesk', '300 800', 'sans-serif'),
    font('Sometype Mono', 'sometype-mono', '--font-sometype-mono', '400 700', 'monospace'),
  ],
  vite: {
    server: {
      fs: { allow: ['..'] },
      // In production learnac.dev/api/* goes to the Worker. In dev, send it to `wrangler dev`.
      proxy: { '/api': 'http://localhost:8787' },
    },
  },
});
