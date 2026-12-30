import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Vite rewrites the entry script tag and drops blocking="render". Put it back so the
// first frame (and the snapshot a cross-page view transition takes) already has content.
const renderBlocking = (): Plugin => ({
  name: 'render-blocking-entry',
  transformIndexHtml: {
    order: 'post',
    handler: html => html.replace(/<script type="module" crossorigin src=/, '<script type="module" crossorigin blocking="render" src='),
  },
});

// Served from the zoe-site project page on GitHub Pages (summerrainzozo.github.io/zoe-site/).
// For a custom domain at its root, change base to '/'.
export default defineConfig({ base: '/zoe-site/', plugins: [react(), renderBlocking()] });
