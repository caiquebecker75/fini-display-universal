# Fini × 75 LAB · Display Universal

Apresentação em HTML do Display Universal com a arte da Fini: torre e ilha, impressas ou com placa de LED, por aluguel, com leitura pela câmera da loja.

- No ar: https://projetos.75lab.com.br/fini-display-universal/
- Realidade aumentada: https://projetos.75lab.com.br/ar/fini-display-universal/
- Abrir: `index.html` (setas para navegar, **M** para o sumário, **N** para o roteiro de fala).
- PDF: `fini-display-universal.pdf`. A página 1 leva para a versão em HTML.

## Editar

As telas ficam em `src/` (`s01-capa.html` a `s26-fim.html`; tela nova entra com letra, como `s20b-tudo.html`). O CSS está em `base.css`, `layout.css`, `fini.css` e `celular.css`. O JS está em `deck.js`, `fini.js` (LED, 3D e comparador), `fini2.js` (aluguel e simulações) e `fini3.js` (leituras da câmera e produto). Depois de editar:

```
python3 fonte/build.py
```

## Conferir

- `node fonte/sobreposicao.mjs <endereço>`: procura texto sobre texto.
- `node fonte/celular.mjs <endereço> <saida.jpg>`: confere o celular.
- `node fonte/fotos.mjs <pasta>`: fotografa cada tela.

## Imagens, vídeo e RA

- `fonte/video.py`: junta os quadros do LED ligando e desligando.
- Os arquivos de 3D ficam só na pasta do projeto, fora do repositório.
- `fonte/gerar-pdf.mjs <endereço> <saida.pdf>`: gera o PDF.
