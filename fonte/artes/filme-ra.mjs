// node fonte/artes/filme-ra.mjs  → o filme de 14 s da placa de LED em folhas de quadros, para o USDZ do iPhone
// 168 quadros (12 por segundo), 84 por folha. Cada casa tem a lateral em pé e a testeira girada ao lado.
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path'; import os from 'os';
const req = createRequire(os.homedir() + '/ariuno-videos/package.json'); const { chromium } = req('playwright');
const R = fs.realpathSync(os.homedir() + '/fini-display-universal'), OUT = R + '/fonte/artes/filme-ra'; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><meta charset="utf-8"><script src="/assets/led/arte.js"></script>'); } fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', { '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream'); r.end(d); }); }).listen(0);
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage(); await p.goto('http://localhost:' + srv.address().port + '/'); await p.evaluate(() => Arte.carrega('/assets/led/'));
const L = 3072, COL = 14, LIN = 6, FPS = 12, N = 168, CW = L / COL, CH = L / LIN, LW = 146, FOLGA = 2;
for (const [nome, fr, prop] of [['torre', 47.5 / 128, 8], ['ilha', 95.8 / 176, 11]]) for (let f = 0; f < 2; f++) {
  const d = await p.evaluate(([L, COL, LIN, FPS, CW, CH, LW, FOLGA, fr, prop, f]) => {
    const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, L, L); g.imageSmoothingQuality = 'high';
    const a = document.createElement('canvas'); a.width = 448; a.height = 1568; const t = document.createElement('canvas'); t.width = 256 * prop; t.height = 256;
    const ag = a.getContext('2d'), tg = t.getContext('2d'); const tw = CH - 2 * FOLGA, th = CW - LW - 2 * FOLGA;
    for (let i = 0; i < COL * LIN; i++) { const s = (f * COL * LIN + i + .5) / FPS, x = (i % COL) * CW, y = Math.floor(i / COL) * CH;
      for (const q of [ag, tg]) q.setTransform(1, 0, 0, 1, 0, 0);
      Arte.led(ag, 448, 1568, s, 'lateral', fr); Arte.led(tg, t.width, 256, s, 'testeira', fr);
      g.drawImage(a, x + FOLGA, y + FOLGA, LW - 2 * FOLGA, CH - 2 * FOLGA);
      g.save(); g.translate(x + LW + FOLGA, y + CH - FOLGA); g.rotate(-Math.PI / 2); g.drawImage(t, 0, 0, tw, th); g.restore(); }
    return c.toDataURL('image/jpeg', .86);
  }, [L, COL, LIN, FPS, CW, CH, LW, FOLGA, fr, prop, f]);
  fs.writeFileSync(`${OUT}/filme-${nome}-${f}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close(); console.log('FOLHAS OK');
