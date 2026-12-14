# Fini × 75 LAB · Display Universal

Apresentação em HTML do Display Universal com a arte da Fini, em 15 telas: torre, ilha e pequeno (90 cm), impresso ou com placa de LED, por aluguel (R$ 499 por módulo sem LED, R$ 1.500 com LED), com câmera e sensores embutidos.

- No ar: https://projetos.75lab.com.br/fini-display-universal/
- Realidade aumentada: https://projetos.75lab.com.br/ar/fini-display-universal/
- Abrir: `index.html` (setas para navegar, **M** para o sumário, **N** para o roteiro de fala).
- PDF: `fini-display-universal.pdf`. A página 1 leva para a versão em HTML.

## Editar

As telas ficam em `src/` (`s01-capa.html` a `s15-fim.html`; o limite é 15 telas). O CSS está em `base.css`, `layout.css`, `fini.css` e `celular.css`. O JS está em `deck.js`, `fini.js` (escolha do display em 3D e vídeos), `fini2.js` (aluguel, câmera embutida e simulação) `fini3.js` (leituras da câmera) e `fini4.js` (abertura, vídeo da câmera e preço). Depois de editar:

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

Ritmo de lançamento: a capa abre no escuro com três perguntas e a placa acende. `data-teaser` em uma tela mostra uma frase sozinha antes dela, só na ida. Na tela do aluguel, o primeiro clique revela o preço e o segundo abre a conta. Um clique ou uma seta pula qualquer uma dessas passagens, e `?direto=1` abre sem elas. Nada disso entra no PDF nem no celular.

O vídeo da câmera (`assets/video/leitura.mp4`) sai de `fonte/leitura.py`, com vídeo de banco de imagens. Os tempos da mão no produto, em `fini4.js`, são os que o sistema mediu.
