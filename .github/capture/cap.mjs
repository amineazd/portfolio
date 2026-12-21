import { chromium } from 'playwright';
import fs from 'node:fs';
const sites = [['vgk', 'https://vgk.ma/']];
fs.mkdirSync('assets/work', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }); // real Chrome plays the H.264 hero video
for (const [name, url] of sites) {
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
    await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
    await p.waitForTimeout(6000);
    await p.evaluate(() => document.querySelectorAll('video').forEach(v => { v.muted = true; v.play().catch(() => {}); }));
    await p.waitForFunction(() => [...document.querySelectorAll('video')].some(v => v.readyState >= 3 && v.currentTime > 0.5), null, { timeout: 20000 }).catch(() => console.log('video not playing'));
    for (const t of ['Accepter', 'Tout accepter', 'Accept', 'OK', "J'accepte", 'Fermer']) {
      const btn = p.getByRole('button', { name: t, exact: false }).first();
      if (await btn.isVisible().catch(() => false)) { await btn.click().catch(() => {}); await p.waitForTimeout(800); break; }
    }
    for (let y = 0; y < 5000; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(300); }
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(6000); // let the section text finish animating back in
    await p.mouse.wheel(0, -300); await p.waitForTimeout(1500); // header shows again on scroll up
    for (const t of [0, 2, 4, 6, 8, 10, 13, 16, 20, 25]) {
      await p.evaluate(t => document.querySelectorAll('video').forEach(v => { v.pause(); v.currentTime = t; }), t);
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `assets/work/_frame-${t}.jpg`, type: 'jpeg', quality: 60 });
    }
    await p.screenshot({ path: `assets/work/${name}-hero.jpg`, type: 'jpeg', quality: 80 });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    if (h > 1200) await p.screenshot({ path: `assets/work/${name}-long.jpg`, type: 'jpeg', quality: 72, fullPage: true, clip: { x: 0, y: 0, width: 1440, height: Math.min(h, 3600) } });
    console.log(name, 'ok', h, await p.title());
    await p.close();
  } catch (e) { console.log(name, 'fail', e.message); }
}
await b.close();
