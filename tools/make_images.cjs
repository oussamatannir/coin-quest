// Renders the share picture and the icons. Usage: node tools/make_images.cjs PATH_TO_PLAYWRIGHT
const path = require('path'), fs = require('fs');
const { chromium } = require(process.argv[2] || 'playwright');
const root = path.join(__dirname, '..'), url = f => 'file:///' + path.join(root, f).replace(/\\/g, '/');
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto(url('tools/share_image.html')); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(root, 'site/img/share.jpg'), type: 'jpeg', quality: 88 });
  const svg = fs.readFileSync(path.join(root, 'site/img/icon.svg'), 'utf8');
  for (const s of [32, 180, 192, 512]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<style>body{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${s > 100 ? svg.replace('rx="13"', 'rx="0"') : svg}`);
    await p.screenshot({ path: path.join(root, `site/img/icon-${s}.png`), omitBackground: true });
  }
  await b.close();
})();
