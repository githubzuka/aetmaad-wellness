import { chromium, devices } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:4188';
const OUT = 'C:/Users/admin/Desktop/Ashva/aetmaad-wellness-main/qa-shots';
const pages = (process.env.PAGES || '/products,/cart,/order/1kg-mix').split(',');

const browser = await chromium.launch();

async function run(deviceName, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const results = [];
  for (const path of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch((e) => errors.push('GOTO: ' + e.message));
    if (path === '/cart') {
      await page.evaluate(() => {
        const raw = { items: [{ _id: '1kg-mix', productId: '1kg-mix', name: 'ASHVA Equine Nutrition Mix (1kg)', quantity: 2, retailPrice: 1500, bulkPrice: 1200, image: '/images/1kgmix.jpeg' }] };
        localStorage.setItem('ashva_cart', JSON.stringify(raw));
      });
      await page.reload({ waitUntil: 'networkidle' });
    }
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const bad = [];
      document.querySelectorAll('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.right > vw + 1.5 || r.left < -1.5) {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') return;
          bad.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.className && el.className.toString().slice(0, 60)) || '',
            left: Math.round(r.left),
            right: Math.round(r.right),
          });
        }
      });
      return { vw, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0, 12), badCount: bad.length };
    });
    const small = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('button, a, input, select, textarea').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.height < 38 || r.width < 32) out.push({ tag: el.tagName.toLowerCase(), text: (el.innerText || el.value || '').trim().slice(0, 28), h: Math.round(r.height), w: Math.round(r.width) });
      });
      return out.slice(0, 10);
    });
    const file = `${OUT}/${deviceName}${path.replace(/\//g, '_')}.png`;
    await page.screenshot({ path: file, fullPage: true });
    results.push({ path, overflow, small, errors: errors.slice(0, 4), file });
    await page.close();
  }
  await ctx.close();
  return results;
}

const phones = [
  ['iphone-se', devices['iPhone SE']],
  ['galaxy-s8', devices['Galaxy S8']],
  ['pixel-5', devices['Pixel 5']],
];

const report = {};
for (const [name, dev] of phones) {
  report[name] = await run(name, { ...dev });
}
report.tablet = await run('ipad-mini', { ...devices['iPad Mini'] });
report.desktop = await run('desktop', { viewport: { width: 1440, height: 900 } });

await browser.close();
console.log(JSON.stringify(report, null, 2));
