// Renders cv/cv.{en,pt}.html to the PDFs served from public/.
// Needs Playwright with Chromium on the machine; it is not a project dependency.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const files = [
  ['cv/cv.en.html', 'public/rodrigo-brasil-cv.pdf'],
  ['cv/cv.pt.html', 'public/rodrigo-brasil-cv-pt.pdf'],
];

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Playwright not found. Install it outside this project: npm i -g playwright && npx playwright install chromium');
  process.exit(1);
}

// Chromium writes the title but not the author, so append a new Info object
// as a standard PDF incremental update.
function withMetadata(pdf, { title, author }) {
  const source = pdf.toString('latin1');
  const last = (pattern) => [...source.matchAll(pattern)].at(-1)?.[1];
  const size = Number(last(/\/Size (\d+)/g));
  const rootRef = last(/\/Root (\d+ \d+ R)/g);
  const previous = last(/startxref\s+(\d+)/g);
  if (!size || !rootRef || !previous) throw new Error('Unexpected PDF structure: metadata not written');

  const text = (value) => `<FEFF${Buffer.from(value, 'utf16le').swap16().toString('hex').toUpperCase()}>`;
  const info = `\n${size} 0 obj\n<</Title ${text(title)} /Author ${text(author)}>>\nendobj\n`;
  const tail =
    `xref\n0 1\n0000000000 65535 f \n${size} 1\n${String(pdf.length + 1).padStart(10, '0')} 00000 n \n` +
    `trailer\n<</Size ${size + 1} /Root ${rootRef} /Info ${size} 0 R /Prev ${previous}>>\n` +
    `startxref\n${pdf.length + info.length}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(info + tail, 'latin1')]);
}

const browser = await chromium.launch();
try {
  for (const [input, output] of files) {
    const page = await browser.newPage();
    await page.goto(new URL(input, root).href);
    await page.evaluate(() => document.fonts.ready);
    const title = await page.title();
    const author = await page.getAttribute('meta[name="author"]', 'content');
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
    const result = withMetadata(pdf, { title, author });
    await writeFile(fileURLToPath(new URL(output, root)), result);
    console.log(`${output} ${(result.length / 1024).toFixed(0)} kB`);
    await page.close();
  }
} finally {
  await browser.close();
}
