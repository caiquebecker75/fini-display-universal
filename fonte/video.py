# monta o vídeo liga, desliga e religa: quadros transparentes da torre + fundo com a cor da placa + texto
# python3 fonte/video.py            -> assets/video/fini-led-liga-desliga.mp4 e poster.webp
# python3 fonte/video.py 30 200 ... -> só esses quadros, em PNG, na pasta de TESTE
import os, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Q = R + '/fonte/renders/video/f_%04d.png'; LED = R + '/fonte/renders/demo-led/lat_%04d.jpg'
W, H, FPS, N = 1920, 1080, 24, 432; DES, LIG, FILME = 8 * FPS, round(10.4 * FPS), round(14.4 * FPS)
bala = ImageFont.truetype(R + '/assets/led/TitanOne-Regular.ttf', 112); corpo = ImageFont.truetype(os.path.expanduser('~/Library/Fonts/SpaceGrotesk-500.ttf'), 34)
AM, BR = (255, 228, 26), (255, 255, 255)
TX = [(0, DES, 'Ligada.', ['O filme da Fini roda na testeira', 'e nas laterais ao mesmo tempo.'], BR), (DES, LIG, 'Desligou.', ['A moldura é impressa.', 'O display continua sendo Fini.'], BR),
      (LIG, FILME, 'Ligou\nde novo.', ['A placa volta na imagem normal,', 'a mesma do display impresso.'], AM), (FILME, N, 'E o filme\nsegue.', ['Sozinho, sem ninguém', 'da loja mexer em nada.'], BR)]
def bloco(t, ls, cor):
    im = Image.new('RGBA', (900, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = 0
    for l in t.split('\n'): d.text((0, y), l, font=bala, fill=cor + (255,)); y += 114
    y += 32
    for l in ls: d.text((0, y), l, font=corpo, fill=(255, 255, 255, 235)); y += 48
    return im
BL = [bloco(t, ls, c) for _, _, t, ls, c in TX]
marca = Image.open(R + '/fonte/marca/par-escuro.png').convert('RGBA')
yy, xx = np.mgrid[0:H, 0:W].astype('float32'); CX, CY = 1340, 560
raio = np.sqrt(((xx - CX) / 760) ** 2 + ((yy - CY) / 640) ** 2); halo = np.exp(-(raio * 1.45) ** 2)[..., None]
base = np.array([30, 20, 102], 'float32') * (1 - .35 * np.clip(raio, 0, 1.6)[..., None] / 1.6)
chao = np.exp(-(((xx - CX) / 420) ** 2 + ((yy - 1010) / 42) ** 2))[..., None]
sai = lambda k: 1 - (1 - min(1, max(0, k))) ** 3
def cor(n):
    c = np.asarray(Image.open(LED % n).convert('RGB').resize((8, 24)), 'float32').mean((0, 1)); return c
CO = np.array([cor(n) for n in range(1, N + 1)]); k = np.ones(5) / 5
CO = np.stack([np.convolve(np.pad(CO[:, i], 2, 'edge'), k, 'valid') for i in range(3)], 1)
def quadro(n):
    f = n - 1; c = CO[f]; fundo = base + halo * c * .62 + chao * c * .3
    t = Image.open(Q % n).convert('RGBA'); t = t.resize((738, 972), Image.LANCZOS); px, py = CX - 366, 82
    a = np.asarray(t, 'float32'); al = a[..., 3:] / 255; reg = fundo[py:py + 972, px:px + 738]; reg[:] = reg * (1 - al) + a[..., :3] * al
    if c.mean() > 8:                                                   # brilho que vaza da placa
        cl = np.clip(a[..., :3] * al - 120, 0, 255).astype('uint8'); g = Image.new('RGB', (W // 4, H // 4)); g.paste(Image.fromarray(cl).resize((738 // 4, 972 // 4)), (px // 4, py // 4))
        fundo += np.asarray(g.filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BILINEAR), 'float32') * .22
    im = Image.fromarray(np.clip(fundo, 0, 255).astype('uint8')).convert('RGBA'); im.alpha_composite(marca, (115, 34))
    for i, (a0, b0, *_) in enumerate(TX):
        if a0 <= f < b0:
            e = 1 if i == 0 and f < 0 else sai((f - a0) / 9); s = 1 - sai((f - b0 + 6) / 6) if b0 < N else 1
            lig = not (DES <= f < LIG); v = sai((f - a0) / 6) if i in (1, 2) else 1; p = v if lig else 1 - v
            b = BL[i].copy(); b.putalpha(b.getchannel('A').point(lambda x: int(x * e * s))); im.alpha_composite(b, (115, 380 + int(34 * (1 - e))))
            d = ImageDraw.Draw(im); o = np.array([88, 80, 127]) * (1 - p) + np.array([87, 209, 99]) * p
            g = Image.new('RGBA', (440, 240), (0, 0, 0, 0)); d = ImageDraw.Draw(g); d.rounded_rectangle((0, 0, 431, 231), 116, fill=tuple(int(x) for x in o) + (255,)); x = 26 + 200 * p; d.ellipse((x, 26, x + 180, 206), fill=(255, 255, 255, 255))
            im.alpha_composite(g.resize((110, 60), Image.LANCZOS), (118, 290))
    return im.convert('RGB')
if len(sys.argv) > 1:
    for n in sys.argv[1:]: quadro(int(n)).save(os.environ['TESTE'] + '/v_%s.png' % n)
    sys.exit()
os.makedirs(R + '/assets/video', exist_ok=True); sai_v = R + '/assets/video/fini-led-liga-desliga.mp4'
p = subprocess.Popen(['/Volumes/hd caique becker/Mac Caique/Downloads/ferramentas-ffmpeg/bin/ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-map_metadata', '-1', sai_v], stdin=subprocess.PIPE)
for n in range(1, N + 1): p.stdin.write(quadro(n).tobytes())
p.stdin.close(); p.wait(); quadro(290).resize((1600, 900), Image.LANCZOS).save(R + '/assets/video/poster.webp', quality=88); print('VIDEO OK', round(os.path.getsize(sai_v) / 1e6, 1), 'MB')
