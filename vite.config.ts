import { rmSync } from 'node:fs';
import { defineConfig } from 'vite';

// The photos, depth maps and clips live once, in docs/media. Building only replaces docs/index.html and docs/assets.
export default defineConfig(({ command, isPreview }) => ({
  base: './',
  publicDir: command === 'serve' && !isPreview ? 'docs' : false,
  plugins: [{ name: 'clear-old-code', apply: 'build', buildStart() { rmSync('docs/assets', { recursive: true, force: true }); } }],
  build: { outDir: 'docs', emptyOutDir: false, minify: false, assetsInlineLimit: 0, target: 'es2022' },
}));
