import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from the root of the GitHub user site (or a custom domain), so pages like /work can find assets.
export default defineConfig({ base: '/', plugins: [react()] });
