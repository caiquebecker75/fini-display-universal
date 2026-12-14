# quadros transparentes das animações do móvel -> vídeo em tela cheia com a cor da tela, capa e versão parada para o PDF
# python3 fonte/anima_video.py troca|sku|modulos [parcial]
import os, sys, json, subprocess
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W, H = 1920, 1080
COR = {'troca': (255, 244, 248), 'sku': (255, 228, 26), 'modulos': (255, 227, 238)}
CAPA = {'troca': 0, 'sku': 0, 'modulos': 0}; PDF = {'troca': [0, 100, 196], 'sku': [0, 140, 310], 'modulos': [0, 90, 160, 299]}
n = sys.argv[1]; P = R + '/fonte/renders/an-' + n; mapa = json.load(open(P + '/mapa.json')); N = len(mapa); cache = {}
def peca(f):
    k = mapa[str(f)]
    if k not in cache: cache.clear(); cache[k] = Image.open(P + '/f_%04d.png' % k).convert('RGBA')
    return cache[k]
def quadro(f):
    im = Image.new('RGBA', (W, H), COR[n] + (255,)); p = peca(f); im.alpha_composite(p, (W - p.width, 0)); return im.convert('RGB')
def parado():                                                   # PDF: as etapas lado a lado
    im = Image.new('RGBA', (W, H), COR[n] + (255,)); q = PDF[n]
    for i, f in enumerate(q):
        p = peca(f)
        if n == 'modulos': p = p.resize((585, 486), Image.LANCZOS); xy = (690 + (i % 2) * 590, 105 + (i // 2) * 480)
        else: p = p.crop((200, 0, 760, 1080)).resize((372, 717), Image.LANCZOS); xy = (835 + i * 356, 240)
        im.alpha_composite(p, xy)
    return im.convert('RGB')
O = R + '/assets/video/' + n
if len(sys.argv) < 3:
    p = subprocess.Popen(['/Volumes/hd caique becker/Mac Caique/Downloads/ferramentas-ffmpeg/bin/ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', '24', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-g', '24', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-map_metadata', '-1', O + '.mp4'], stdin=subprocess.PIPE)
    for f in range(N): p.stdin.write(quadro(f).tobytes())
    a, z = quadro(N - 1), quadro(0)                              # volta ao começo em meio segundo, sem corte seco
    if n != 'troca':
        for k in range(1, 13): p.stdin.write(Image.blend(a, z, k / 12).tobytes())
    p.stdin.close(); p.wait(); print('VIDEO OK', n, N / 24, 's', round(os.path.getsize(O + '.mp4') / 1e6, 1), 'MB')
    quadro(CAPA[n]).resize((1600, 900), Image.LANCZOS).save(O + '.webp', quality=88); parado().resize((1600, 900), Image.LANCZOS).save(O + '-pdf.webp', quality=90)
else: quadro(0).resize((1600, 900), Image.LANCZOS).save(O + '.webp', quality=88)
