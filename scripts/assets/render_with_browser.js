// Render raster brand assets (OG image, favicons) and an asset preview sheet with Playwright.
// Run after the Python generators:  node scripts/assets/render_with_browser.js
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const PUB = path.join(ROOT, 'public');
const A = path.join(PUB, 'assets');
const fontUrl = (f) => 'file://' + path.join(__dirname, 'fonts', f);
const fileUrl = (p) => 'file://' + path.join(A, p);

const fonts = `
@font-face{font-family:Anton;src:url(${fontUrl('Anton.ttf')})}
@font-face{font-family:Plex;src:url(${fontUrl('PlexMono.ttf')})}
*{box-sizing:border-box}body{margin:0}`;

const og = (variant) => `<!doctype html><html><head><style>${fonts}
.wrap{width:1200px;height:630px;position:relative;overflow:hidden;
 background:${variant === 'dark' ? '#2E302D' : '#E9E4D8'} url(${fileUrl(`textures/cracked-earth-${variant}.webp`)}) center/cover;
 color:${variant === 'dark' ? '#E9E4D8' : '#1F1D1A'};padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between}
.shade{position:absolute;inset:0;background:${variant === 'dark'
  ? 'linear-gradient(90deg,rgba(46,48,45,.92) 0%,rgba(46,48,45,.55) 70%,rgba(46,48,45,.3))'
  : 'linear-gradient(90deg,rgba(233,228,216,.94) 0%,rgba(233,228,216,.6) 70%,rgba(233,228,216,.3))'}}
.z{position:relative}
.meta{font-family:Plex;font-size:20px;letter-spacing:.08em;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}
.meta img{width:44px;height:44px}
h1{font-family:Anton;font-weight:400;font-size:124px;line-height:.88;margin:0;text-transform:uppercase}
h1 span{display:block}h1 .dim{color:${variant === 'dark' ? '#8E9283' : '#8C8270'};letter-spacing:.06em}
.sub{font-family:Anton;font-size:34px;letter-spacing:.04em;text-transform:uppercase;color:${variant === 'dark' ? '#B9BDAE' : '#6B4F33'}}
.foot{font-family:Plex;font-size:18px;letter-spacing:.08em;text-transform:uppercase;display:flex;justify-content:space-between}
</style></head><body><div class="wrap"><div class="shade"></div>
<div class="z meta"><span>Dokumenter · Aceh</span><img src="${fileUrl(`brand/mark-${variant === 'dark' ? 'paper' : 'ink'}.svg`)}"></div>
<div class="z"><h1><span>Ketika Ingatan</span><span class="dim">Mengering</span></h1>
<div class="sub" style="margin-top:18px">The Drying of Memory</div></div>
<div class="z foot"><span>Gerakan menolak lupa</span><span>thedryingmemories.id</span></div>
</div></body></html>`;

const icons = fs.readdirSync(path.join(A, 'icons')).filter((f) => f !== 'sprite.svg').sort();
const tex = ['cracked-earth-light', 'cracked-earth-dark', 'cracked-earth-clay', 'damp-paper', 'murky-water', 'flood-line-wall'];
const pats = ['cracks-on-light', 'cracks-on-dark', 'cracks-fine-on-light', 'cracks-fine-on-dark'];
const preview = `<!doctype html><html><head><style>${fonts}
body{background:#E9E4D8;color:#1F1D1A;font-family:Plex;padding:40px;width:1400px}
h2{font-family:Anton;font-weight:400;font-size:40px;text-transform:uppercase;margin:40px 0 16px}
.g{display:grid;gap:16px}.t{grid-template-columns:repeat(3,1fr)}.t div{height:240px;background-size:cover}
.p{grid-template-columns:repeat(4,1fr)}.p div{height:240px}
.i{grid-template-columns:repeat(10,1fr)}.i figure{margin:0;text-align:center;font-size:11px}
.i img{width:40px;height:40px;display:block;margin:0 auto 6px}
.cap{margin:6px 0 0;font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin-top:6px}
.m{display:flex;gap:24px;align-items:center}.m img{width:96px}
</style></head><body>
<h2>Tekstur</h2><div class="g t">${tex.map((t) => `<section><div style="background-image:url(${fileUrl(`textures/${t}-sm.webp`)})"></div><p class="cap">${t}</p></section>`).join('')}</div>
<h2>Pola (tileable SVG)</h2><div class="g p">${pats.map((p) => `<section><div style="background:${p.includes('dark') ? '#2E302D' : '#E9E4D8'} url(${fileUrl(`patterns/${p}.svg`)}) 0 0/300px"></div><p class="cap">${p}</p></section>`).join('')}</div>
<h2>Ikon</h2><div class="g i">${icons.map((f) => `<figure><img src="${fileUrl('icons/' + f)}">${f.replace('.svg', '')}</figure>`).join('')}</div>
<h2>Tanda / logo</h2><div class="m"><img src="${fileUrl('brand/mark-ink.svg')}"><img src="${fileUrl('brand/mark-clay.svg')}"><div style="background:#2E302D;padding:12px"><img src="${fileUrl('brand/mark-paper.svg')}"></div><img src="${fileUrl('brand/favicon.svg')}"></div>
<h2>Gambar bagikan (OG)</h2><div class="g" style="grid-template-columns:1fr 1fr"><img style="width:100%" src="${fileUrl('og/og-dark.png')}"><img style="width:100%" src="${fileUrl('og/og-light.png')}"></div>
</body></html>`;

// file:// resources only load from a file:// page, so write each page to disk first
async function show(page, html) {
  const f = path.join(os.tmpdir(), `tdm-render-${Date.now()}.html`);
  fs.writeFileSync(f, html);
  await page.goto('file://' + f, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  fs.unlinkSync(f);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync(path.join(A, 'og'), { recursive: true });
  for (const v of ['dark', 'light']) {
    await show(page, og(v));
    await page.screenshot({ path: path.join(A, 'og', `og-${v}.png`) });
  }
  // favicons
  const fav = fs.readFileSync(path.join(A, 'brand', 'favicon.svg'), 'utf8');
  for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180], ['favicon-32.png', 32]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0">${fav.replace('width="64" height="64"', `width="${size}" height="${size}"`)}</body>`);
    await page.screenshot({ path: path.join(A, 'brand', name), omitBackground: true });
  }
  // preview sheet (for review only, not shipped)
  const out = process.argv[2];
  if (out) {
    await page.setViewportSize({ width: 1480, height: 900 });
    await show(page, preview);
    await page.screenshot({ path: out, fullPage: true });
  }
  await browser.close();
})();
