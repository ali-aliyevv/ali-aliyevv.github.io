// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ali-aliyevv.github.io',
  vite: {
    build: {
      // three.js is one ~520 kB chunk, loaded on demand after the page is interactive
      chunkSizeWarningLimit: 600,
      rolldownOptions: {
        // keep license headers (three.js is MIT) in the minified bundle
        output: { comments: { legal: true } },
      },
    },
  },
});
