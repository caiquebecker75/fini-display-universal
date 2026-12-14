// Fotografa cada tela ao vivo (depois das animações) para revisar: node fonte/fotos.mjs <pasta> [?pdf=1]
import { chromium } from '/Volumes/hd caique becker/Mac Caique/Projetos/ariuno-videos/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const OUT = process.argv[2]; const Q = process.argv[3] || ''; mkdirSync(OUT, { recursive: true });
const BASE = (process.env.BASE || 'http://localhost:4791/') + Q;
const nav = await chromium.launch({ channel: 'chrome' });
const pg = await nav.newPage({ viewport: { width: 1600, height: 900 } });
pg.on('pageerror', (e) => console.log('ERRO', e.message));
pg.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await pg.goto(BASE + '#1', { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
const total = await pg.evaluate(() => document.querySelectorAll('.tela').length);
for (let n = 1; n <= total; n++) {
  await pg.evaluate((n) => { location.hash = '#' + n; }, n);
  await pg.waitForTimeout(Q ? 900 : 4200);
  await pg.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
}
await nav.close(); console.log('fotos', total);
