const { chromium } = require('playwright');
(async () => {
  const [,, inp, out, scale] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 800 }, deviceScaleFactor: Number(scale||1) });
  await p.goto('file://' + require('path').resolve(inp)); await p.waitForTimeout(400);
  await p.screenshot({ path: out, fullPage: true }); await b.close();
})();
