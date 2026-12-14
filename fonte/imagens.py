# PNG dos renders -> webp do deck, com o mesmo recorte dentro de cada grupo (troca de quadro e comparador não pulam)
import glob, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); E = R + '/fonte/renders/'; O = R + '/assets/render/'; os.makedirs(O, exist_ok=True); os.makedirs(R + '/assets/artes', exist_ok=True)
def suave(im):
    # a sombra some antes da borda do quadro; a peça (alfa cheio) não muda
    import numpy as np
    a = np.asarray(im).astype('float32').copy(); h, w = a.shape[:2]; al = a[..., 3]
    x = np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * .16); y = np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * .05)
    m = np.clip(np.minimum(x[None, :], y[:, None] * 1.0), 0, 1); m = m * m * (3 - 2 * m)
    fino = np.clip((al - 3) * 1.02, 0, 255) * m; k = np.clip((al - 170) / 60, 0, 1); a[..., 3] = fino * (1 - k) + al * k
    return Image.fromarray(a.astype('uint8'), 'RGBA')
def caixa(fs):
    b = None
    for f in fs:
        a = Image.open(f).getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); b = a if b is None else (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))
    return b
def folga(b, f):
    W, H = Image.open(f).size; d = int(W * .05); return (max(0, b[0] - d), max(0, b[1] - 6), min(W, b[2] + d), min(H, b[3] + 40))
import shutil
if os.path.exists(E + 'an-sku/f_0000.png'): shutil.copy(E + 'an-sku/f_0000.png', E + 'torre-cam.png')
G = {'esq-t': [E + 'torre-imp-esq.png'] + sorted(glob.glob(E + 'torre-led-esq-*.png')), 'esq-i': [E + 'ilha-imp-esq.png'] + sorted(glob.glob(E + 'ilha-led-esq-*.png')), 'dir-t': [E + 'torre-imp-dir.png'] + sorted(glob.glob(E + 'torre-led-dir-*.png'))}
feito = set()
for k, fs in G.items():
    W = min(Image.open(f).width for f in fs); H = None
    for f in fs:
        im = Image.open(f).convert('RGBA')
        if im.width != W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS); im.save(f)
    b = caixa(fs)
    for f in fs: suave(Image.open(f).convert('RGBA').crop(folga(b, f))).save(O + os.path.basename(f)[:-4] + '.webp', quality=88, method=6); feito.add(f)
for f in glob.glob(E + '*.png'):
    if f in feito or 'sim-' in f: continue
    im = Image.open(f).convert('RGBA'); n = os.path.basename(f)[:-4]
    if not n.startswith('det') and n != 'torre-cam': im = suave(im.crop(folga(caixa([f]), f)))
    if n in ('det-camera', 'det-sensor', 'det-caixa'): im = im.crop({'det-camera': (170, 180, 1010, 1020), 'det-sensor': (250, 180, 950, 880), 'det-caixa': (190, 210, 990, 1010)}[n])
    im.save(O + n + '.webp', quality=88, method=6)
for n in ('torre-imp-dir', 'torre-led-dir-3'):
    Image.open(O + n + '.webp').save(O + {'torre-imp-dir': 'cmp-imp', 'torre-led-dir-3': 'cmp-led'}[n] + '.webp', quality=88)
for n in ('testeira-ilha', 'testeira-modulo', 'lat-dentaduras', 'lat-minhocas', 'lat-beijos', 'lat-amoras', 'verso'):
    im = Image.open(R + '/fonte/artes/png/' + n + '.png').convert('RGB'); im.thumbnail((2400, 1400)); im.save(R + '/assets/artes/' + n + '.webp', quality=86)
for f in sorted(os.listdir(O)): print(f, Image.open(O + f).size, round(os.path.getsize(O + f) / 1e3), 'KB')
