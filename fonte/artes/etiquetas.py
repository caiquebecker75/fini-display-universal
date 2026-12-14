# etiqueta de ponta de gancho (3,4 x 3,1 cm), uma por sabor
from PIL import Image, ImageDraw, ImageFont
import os
A = os.path.dirname(os.path.abspath(__file__)); O = A + '/png/'
N = dict(dentaduras80='DENTADURAS', minhocas80='MINHOCAS', bananas80='BANANAS', ursinhos80='URSINHOS', amoras80='AMORAS', beijos80='BEIJOS', oceanitos80='OCEANITOS', ovos80='OVOS', sorvetinho80='SORVETINHO', rato80='RATINHOS', mix80='MIX', morango80='MORANGO', sapo80='SAPOS')
for k, n in N.items():
    im = Image.new('RGB', (340, 310), '#FFFFFF'); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 340, 118), fill='#FE2E7A')
    s = 60
    while True:
        f = ImageFont.truetype(A + '/../fontes/TitanOne-Regular.ttf', s)
        if d.textlength(n, font=f) < 300: break
        s -= 1
    d.text((170, 59), n, font=f, fill='#FFFFFF', anchor='mm')
    g = ImageFont.truetype(A + '/../fontes/Nunito-wght.ttf', 64); g.set_variation_by_axes([900])
    d.text((170, 215), '80 g', font=g, fill='#2E2483', anchor='mm')
    im.save(O + 'et-' + k + '.png')
