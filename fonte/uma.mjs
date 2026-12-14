// Fotografa só algumas telas: node fonte/uma.mjs <pasta> 2,7,11 [?pdf=1]
import { chromium } from '/Volumes/hd caique becker/Mac Caique/Projetos/ariuno-videos/node_modules/playwright/index.mjs';
import { mkdirSync, rmSync } from 'node:fs';
const [, , O, L, Q = ''] = process.argv; rmSync(O, { recursive: true, force: true }); mkdirSync(O, { recursive: true });
const nav = await chromium.launch({ channel: 'chrome' }); const pg = await nav.newPage({ viewport: { width: 1600, height: 900 } });
pg.on('pageerror', (e) => console.log('ERRO', e.message));
await pg.goto((process.env.BASE || 'http://localhost:4791/') + Q + '#1', { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
for (const n of L.split(',')) { await pg.evaluate((n) => { location.hash = '#' + n; }, n); await pg.waitForTimeout(+process.env.ESPERA || 4500); await pg.screenshot({ path: `${O}/${n.padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
await nav.close();
