import { chromium } from 'playwright';
import fs from 'node:fs';
const sites = [
  ['haushaltsankauf', 'https://haushaltsankauf24.de/'],
  ['manuka', 'https://www.manukaqueenbee.ma/'],
  ['vgk', 'https://wewoodz-by-pris.com/'],
];
fs.mkdirSync('assets/work', { recursive: true });
const b = await chromium.launch();
for (const [name, url] of sites) {
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(6000);
    for (const t of ['Accept', 'Accepter', 'Alle akzeptieren', 'Akzeptieren', 'Tout accepter', 'OK', 'Got it', 'J\'accepte']) {
      const btn = p.getByRole('button', { name: t, exact: false }).first();
      if (await btn.isVisible().catch(() => false)) { await btn.click().catch(() => {}); await p.waitForTimeout(800); break; }
    }
    // trigger lazy content and scroll reveals
    for (let y = 0; y < 4000; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(250); }
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `assets/work/${name}-hero.jpg`, type: 'jpeg', quality: 80 });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    if (h > 1200) {
      await p.screenshot({ path: `assets/work/${name}-long.jpg`, type: 'jpeg', quality: 72, fullPage: true, clip: { x: 0, y: 0, width: 1440, height: Math.min(h, 3600) } });
    }
    console.log(name, 'ok', h);
    await p.close();
  } catch (e) { console.log(name, 'fail', e.message); }
}
await b.close();
