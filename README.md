# Fini × 75 LAB · Display Universal

Apresentação em HTML do Display Universal com a arte da Fini, em 14 telas: torre, ilha e pequeno (90 cm), impresso ou com placa de LED, por aluguel (R$ 499 por módulo sem LED, R$ 1.500 com LED), com câmera e sensores embutidos.

- No ar: https://projetos.75lab.com.br/fini-display-universal/
- Realidade aumentada: https://projetos.75lab.com.br/ar/fini-display-universal/
- Abrir: `index.html` (setas para navegar, **M** para o sumário, **N** para o roteiro de fala).
- PDF: `fini-display-universal.pdf`. A página 1 leva para a versão em HTML.

## Editar

As telas ficam em `src/` (`s01-capa.html` a `s14-fim.html`; o limite é 15 telas). O CSS está em `base.css`, `layout.css`, `fini.css` e `celular.css`. O JS está em `deck.js`, `fini.js` (escolha do display em 3D e vídeos), `fini2.js` (aluguel, câmera embutida e simulação) e `fini3.js` (leituras da câmera). Depois de editar:

```
python3 fonte/build.py
```

## Conferir

- `node fonte/sobreposicao.mjs <endereço>`: procura texto sobre texto.
- `node fonte/celular.mjs <endereço> <saida.jpg>`: confere o celular.
- `node fonte/fotos.mjs <pasta>`: fotografa cada tela.
- `node fonte/uma.mjs <pasta> 2,7,11`: fotografa só algumas telas.

## Imagens, vídeo e RA

- `fonte/video.py`: junta os quadros do LED ligando e desligando.
- `fonte/anima_video.py troca|sku|modulos`: junta os quadros da troca de comunicação, das prateleiras e dos módulos.
- Os arquivos de 3D ficam só na pasta do projeto, fora do repositório.
- `fonte/gerar-pdf.mjs <endereço> <saida.pdf>`: gera o PDF.
- Realidade aumentada com LED: na página e no Android o filme é desenhado na hora (`led/arte.js`). No iPhone ele vai dentro do `.usdz`: `node fonte/artes/filme-ra.mjs` gera as folhas e `fonte/3d/usdz_filme.py torre|ilha` monta o arquivo com 168 quadros.
