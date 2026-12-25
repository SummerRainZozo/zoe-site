import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from the zoe-site project page on GitHub Pages (summerrainzozo.github.io/zoe-site/).
// For a custom domain at its root, change base to '/'.
export default defineConfig({ base: '/zoe-site/', plugins: [react()] });
