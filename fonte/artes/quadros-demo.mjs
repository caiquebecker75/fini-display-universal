// node fonte/artes/quadros-demo.mjs <pasta>  → 432 quadros (18 s a 24 fps) do roteiro liga, desliga, religa, para o vídeo 3D
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path'; import os from 'os';
const req = createRequire(os.homedir() + '/ariuno-videos/package.json'); const { chromium } = req('playwright');
const R = fs.realpathSync(os.homedir() + '/fini-display-universal'), OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><meta charset="utf-8"><script src="/assets/led/arte.js"></script>'); } fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', { '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf' }[path.extname(f)] || 'text/html'); r.end(d); }); }).listen(0);
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); await p.goto('http://localhost:' + srv.address().port + '/'); await p.evaluate(() => Arte.carrega('/assets/led/'));
for (let i = 0; i < 432; i++) for (const [n, W, H, tipo] of [['lat', 512, 1792, 'lateral'], ['test', 1792, 224, 'testeira']]) {
  const d = await p.evaluate(([W, H, tipo, t]) => { const c = window['cv' + tipo] || (window['cv' + tipo] = document.createElement('canvas')); c.width = W; c.height = H; Arte.demo(c.getContext('2d'), W, H, t, tipo, 47.5 / 128); return c.toDataURL('image/jpeg', .92); }, [W, H, tipo, i / 24]);
  fs.writeFileSync(`${OUT}/${n}_${String(i + 1).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); srv.close(); console.log('ok');
