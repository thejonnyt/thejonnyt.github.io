// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://thejonnyt.github.io',
  vite: {
    // Pre-bundle ClientRouter with the toolbar to avoid stale chunks on first navigation.
    optimizeDeps: {
      include: [
        'astro/virtual-modules/transitions-router.js',
        'astro/virtual-modules/transitions-types.js',
        'astro/virtual-modules/transitions-events.js',
        'astro/virtual-modules/transitions-swap-functions.js'
      ]
    }
  }
});
