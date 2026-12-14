// node fonte/qr.mjs : QR de cada display em RA e o da apresentação
import { createRequire } from 'module'; import { writeFileSync } from 'fs'; import os from 'os';
const qrcode = createRequire(os.homedir() + '/ar-75lab/tools/package.json')('qrcode-generator');
const R = { 'torre-impressa': 'ar/fini-display-universal/?modelo=torre-impressa', 'torre-led': 'ar/fini-display-universal/?modelo=torre-led', 'ilha-impressa': 'ar/fini-display-universal/?modelo=ilha-impressa', 'ilha-led': 'ar/fini-display-universal/?modelo=ilha-led', 'baixo-impresso': 'ar/fini-display-universal/?modelo=baixo-impresso', deck: 'fini-display-universal/' };
for (const [n, u] of Object.entries(R)) { const q = qrcode(0, 'M'); q.addData('https://projetos.75lab.com.br/' + u); q.make(); writeFileSync(`assets/qr/${n}.svg`, q.createSvgTag({ cellSize: 8, margin: 0, scalable: true }).replace(/fill="black"/g, 'fill="#1E1466"')); }
