// Renders the social images and the raster icons into public/.
// Usage: npm run og
// Needs Playwright with Chromium, which is not a dependency of this project.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { meta } from '../src/seo/head.js';

const ROOT = new URL('../', import.meta.url);
const EARTH = 'M14 2h4v12h10v4H4v-4h10zM8 20h16v4H8zM12 26h8v4h-8z';
const PAPER = '#F4F6F6';
const GREEN = '#0A6640';

const card = {
  en: {
    role: 'Full Stack Developer',
    rows: [
      ['Stack', 'TypeScript, React, React Native, Node.js'],
      ['Location', 'Brasília, Brazil, UTC-3'],
    ],
  },
  pt: {
    role: 'Desenvolvedor Full Stack',
    rows: [
      ['Stack', 'TypeScript, React, React Native, Node.js'],
      ['Local', 'Brasília, Brasil, UTC-3'],
    ],
  },
};

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Playwright was not found. Install it globally, then run this script again.');
  process.exit(1);
}

const fontUrl = async (file) =>
  `data:font/woff2;base64,${(await readFile(new URL(`src/seo/fonts/${file}`, ROOT))).toString('base64')}`;

function cardHtml(lang, fonts) {
  const { role, rows } = card[lang];
  return `<!DOCTYPE html><html lang="${meta[lang].htmlLang}"><meta charset="utf-8"><style>
    @font-face { font-family: Heading; src: url(${fonts.heading}); }
    @font-face { font-family: Body; src: url(${fonts.body}); font-weight: 100 900; }
    * { box-sizing: border-box; margin: 0; }
    body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${PAPER}; color: #14191C; }
    svg { position: absolute; inset: 0; }
    h1, h2 { position: absolute; left: 202px; font: 600 132px/1 Heading; white-space: nowrap; }
    h1 { top: 120px; letter-spacing: -0.01em; }
    h2 { left: 206px; top: 280px; font-size: 64px; color: ${GREEN}; }
    dl { position: absolute; left: 208px; right: 72px; bottom: 72px; border: 2px solid #14191C; font: 500 32px/1.3 Body; }
    div { display: grid; grid-template-columns: 184px 1fr; }
    div + div { border-top: 2px solid #C3CBCE; }
    dt, dd { padding: 15px 24px; white-space: nowrap; }
    dt { color: #4E5A60; border-right: 2px solid #C3CBCE; }
  </style>
  <svg width="1200" height="630" fill="none" stroke="#14191C" stroke-width="4">
    <circle cx="104" cy="104" r="32"/>
    <path d="M86 104c6-16 12-16 18 0s12 16 18 0"/>
    <path d="M104 136V500"/>
    <path d="M104 188H184"/>
    <circle cx="104" cy="188" r="10" fill="#14191C" stroke="none"/>
    <path d="M64 505h80M78 529h52M91 553h26" stroke="${GREEN}" stroke-width="10"/>
  </svg>
  <h1>Rodrigo Brasil</h1><h2>${role}</h2>
  <dl>${rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl></html>`;
}

// `scale` is the size of one icon unit (1/32 of the symbol box) in pixels.
const iconHtml = (size, scale) => {
  const offset = (size - 32 * scale) / 2;
  return `<!DOCTYPE html><style>*{margin:0}svg{display:block}</style>
  <svg width="${size}" height="${size}"><path fill="${PAPER}" d="M0 0h${size}v${size}H0z"/>
  <path fill="${GREEN}" transform="translate(${offset} ${offset}) scale(${scale})" d="${EARTH}"/></svg>`;
};

// An .ico file is a small directory followed by the images, here stored as PNG.
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(24, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const shoot = async (html, width, height) => {
    await page.setViewportSize({ width, height });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    return page.screenshot();
  };
  const save = async (name, data) => {
    await writeFile(new URL(`public/${name}`, ROOT), data);
    console.log(`public/${name}  ${(data.length / 1024).toFixed(1)} kB`);
  };

  const fonts = {
    heading: await fontUrl('barlow-semi-condensed-latin-600-normal.woff2'),
    body: await fontUrl('public-sans-latin-wght-normal.woff2'),
  };
  for (const lang of Object.keys(card)) {
    await save(meta[lang].ogImage.slice(1), await shoot(cardHtml(lang, fonts), 1200, 630));
  }

  const small = [];
  for (const size of [16, 32]) {
    small.push({ size, png: await shoot(iconHtml(size, size / 32), size, size) });
  }
  await save('favicon.ico', ico(small));
  await save('apple-touch-icon.png', await shoot(iconHtml(180, 4), 180, 180));
} finally {
  await browser.close();
}
