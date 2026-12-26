// Carries the name in constants/brand.json to the files that can't read it, and draws the app icons
// from assets/brand/mark.svg. Run it after changing either:
// node scripts/apply-brand.mjs && npx prettier --write docs
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => readFileSync(at(path), 'utf8');

const { name } = JSON.parse(read('constants/brand.json'));
const before = read('public/index.html').match(/name="application-name" content="([^"]+)"/)[1];
const files = [
  'CLAUDE.md',
  'README.md',
  'docs/DESIGN.md',
  'docs/OPERATIONS.md',
  'docs/REFERENCES.md',
  'docs/RELEASE.md',
  'docs/STORES.md',
  'public/index.html',
  'supabase/config.jsonc',
  'supabase/templates/confirmation.html',
  'supabase/templates/email_change.html',
  'supabase/templates/recovery.html',
];
for (const file of files) writeFileSync(at(file), read(file).replaceAll(before, name));

const YELLOW = '#FFD45E';
const [, , , markWidth, markHeight] = read('assets/brand/mark.svg')
  .match(/viewBox="(\S+) (\S+) (\S+) (\S+)"/)
  .map(Number);
/** `share` is how much of the height the chef takes. `face` moves in on it, for very small icons. */
const icons = [
  { file: 'icon.png', size: 1024, share: 0.84, background: YELLOW },
  // Android cuts a circle out of the middle two thirds.
  { file: 'android-icon-foreground.png', size: 1024, share: 0.62 },
  { file: 'android-icon-monochrome.png', size: 1024, share: 0.62, mono: true },
  { file: 'splash-icon.png', size: 1024, share: 0.96 },
  { file: 'favicon.png', size: 96, share: 1.16, background: YELLOW, round: 22, face: true },
];
const mark = Buffer.from(read('assets/brand/mark.svg')).toString('base64');
const browser = await chromium.launch();
for (const { file, size, share, background, round = 0, face, mono } of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const height = size * share;
  const width = (height * markWidth) / markHeight;
  await page.setContent(`<body style="margin:0;height:${size}px;position:relative;overflow:hidden;
    border-radius:${round}px;background:${background ?? 'transparent'}">
    <img src="data:image/svg+xml;base64,${mark}" style="position:absolute;width:${width}px;
    left:${(size - width) / 2}px;top:${face ? size * 0.04 : (size - height) / 2}px;"></body>`);
  // One color for Android's themed icons: the light parts become see-through.
  if (mono)
    await page.evaluate(async () => {
      const image = document.querySelector('img');
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), {
        width: image.width,
        height: image.height,
      });
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const [r, g, b] = pixels.data.slice(i, i + 3);
        const dark = r * 0.3 + g * 0.6 + b * 0.1 < 90;
        pixels.data.fill(255, i, i + 3);
        if (!dark) pixels.data[i + 3] = 0;
      }
      context.putImageData(pixels, 0, 0);
      image.src = canvas.toDataURL();
      await image.decode();
    });
  await page.screenshot({ path: at(`assets/images/${file}`), omitBackground: true });
  await page.close();
}
await browser.close();
console.log(`${name}: ${files.length} files and ${icons.length} icons are up to date.`);
