// Génère les icônes PNG de l'application : node scripts/make-icons.mjs
import { chromium } from 'playwright';

const svg = (radius, scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
<rect width="512" height="512" rx="${radius}" fill="#5B2FD6"/>
<text x="256" y="${256 + 72 * scale}" font-family="Arial, Helvetica, sans-serif" font-size="${208 * scale}" font-weight="700" text-anchor="middle" fill="#fff">360</text></svg>`;

const icons = [
  ['icon-192.png', 192, svg(112, 1)],
  ['icon-512.png', 512, svg(112, 1)],
  ['icon-maskable-512.png', 512, svg(0, 0.8)],
  ['apple-touch-icon.png', 180, svg(0, 0.95)],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, content] of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;height:100%}svg{display:block}</style>${content}`);
  await page.screenshot({ path: `public/${name}`, omitBackground: true });
}
await browser.close();
