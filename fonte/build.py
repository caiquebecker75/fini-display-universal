#!/usr/bin/env python3
# Monta index.html, assets/deck.css e assets/deck.js a partir de src/. Rodar da raiz: python3 fonte/build.py
# Atalho nas telas: {{marcas claro|(03)|Rótulo}} ou {{marcas escuro|(03)|Rótulo}} vira o cabeçalho com as duas marcas.
import pathlib, time, re
R = pathlib.Path(__file__).resolve().parent.parent
S = R / 'src'
v = time.strftime('%Y%m%d%H%M%S')
(R / 'versao.txt').write_text(v + '\n')


def marcas(m):
    tema, num, rot = m.group(1), m.group(2).strip(), m.group(3).strip()
    lab = 'assets/logos/75lab-branco.svg' if tema == 'escuro' else 'assets/logos/75lab-preto.svg'
    eb = f'<span class="eyebrow"><b>{num}</b> {rot}</span>' if rot else ''
    return (f'<div class="marcas"><div class="par"><img class="bd" src="assets/logos/fini.svg" alt="Logo Fini"><span class="x">×</span>'
            f'<img class="lab" src="{lab}" alt="Logo 75 LAB"></div>{eb}</div>')


telas = ''.join((S / f).read_text() for f in sorted(p.name for p in S.glob('s[0-9]*.html')))
cont = iter(range(2, 99))
telas = re.sub(r'\|\(\d+\)\|', lambda m: '|(%02d)|' % next(cont), telas)       # numera pela ordem
telas = re.sub(r'\{\{marcas (claro|escuro)\|([^|]*)\|([^}]*)\}\}', marcas, telas)
shell = (S / 'shell.html').read_text()
html = shell.replace('__ICONES__', (S / 'icones.svg').read_text()).replace('__TELAS__', telas).replace('__VERSAO__', v)
(R / 'index.html').write_text(html)
css_lista = ['base.css', 'layout.css', 'fini.css', 'celular.css']
css = ''.join((S / f).read_text() for f in css_lista if (S / f).exists())
(R / 'assets/deck.css').write_text(css)
(R / 'assets/deck.js').write_text((S / 'deck.js').read_text() + '\n' + (S / 'fini.js').read_text() + '\n' + (S / 'fini2.js').read_text() + '\n' + (S / 'fini3.js').read_text() + '\n' + (S / 'fini4.js').read_text())
tudo = html + css + (R / 'assets/deck.js').read_text()
bad = [x for x in ('—', '–') if x in tudo]
n = html.count('<section class="tela')
rot = html.count('<aside class="roteiro"')
print('telas', n, '· roteiros', rot, '· versão', v, '· TRAVESSÃO!' if bad else '· sem travessão')
for m in re.finditer(r'(?:a definir|lorem|TBD|XXX|\[__|\{\{)', html, re.I):
    print('TEXTO PROVISÓRIO:', html[max(0, m.start() - 40):m.end() + 40].replace('\n', ' '))
for m in set(re.findall(r'(?:src|data-amplia|data-src|href)="(assets/[^"?]+)[^"]*"', html)):
    if not (R / m).exists():
        print('IMAGEM FALTANDO:', m)
