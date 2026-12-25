"""Desenha o ícone do jogo instalado: a letra do título em cima da estrela do soco.

Uso:  python3 ferramentas/gerar_icone.py     (precisa do Pillow)

O desenho tem 64 x 64 quadradinhos, ampliados sem borrar. O Android corta as beiradas do
icone-mascara.png em círculo ou em quadrado redondo, então nele o desenho é menor.
O ícone da aba do navegador é outro: img/icone.png.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
LADO = 64
NOITE, SOL, BRASA, LARANJA, AMARELO = "#1d1026", "#fff0bd", "#dd5426", "#f39d5f", "#ffc13b"       # as cores do css/estilo.css


def desenhar(raio, vale, letra):
    """raio e vale: até onde vão as pontas e os cantos de dentro da estrela. letra: tamanho do F."""
    im = Image.new("RGB", (LADO, LADO), NOITE)
    d = ImageDraw.Draw(im)
    for r, tom in ((44, "#261640"), (36, "#33204f"), (27, "#46296a")):
        d.ellipse((32 - r, 32 - r, 31 + r, 31 + r), fill=tom)
    sorte = random.Random(5)
    for _ in range(26):
        lugar = sorte.randrange(LADO), sorte.randrange(LADO)
        d.point(lugar, fill=sorte.choice((SOL, "#8f6be0", "#5fdcd3", "#8f6be0")))

    for menos, tom in ((-2, NOITE), (0, LARANJA), (4, AMARELO)):
        d.polygon([(31.5 + math.cos(a) * r, 31.5 + math.sin(a) * r) for i in range(18)
                   for a, r in [(-1.66 + i * math.pi / 9, (vale if i % 2 else raio - i // 2 % 2) - menos)]], fill=tom)

    mascara = Image.new("1", im.size)                             # o F, sem suavizar a borda
    m = ImageDraw.Draw(mascara)
    m.fontmode = "1"
    fonte = ImageFont.truetype(str(RAIZ / "fontes" / "Jersey25-Regular.ttf"), letra)
    x0, y0, x1, y1 = m.textbbox((0, 0), "F", font=fonte)
    m.text((32 - (x1 - x0) // 2 - x0, 30 - (y1 - y0) // 2 - y0), "F", font=fonte, fill=1)
    carimbar = lambda dx, dy, tom: d.bitmap((dx, dy), mascara, fill=tom)
    for dx in range(-2, 3):
        for dy in range(-2, 8): carimbar(dx, dy, NOITE)
    for dy in (3, 2, 1): carimbar(0, dy, BRASA)
    carimbar(0, 0, SOL)
    return im


if __name__ == "__main__":
    pasta = RAIZ / "img" / "app"
    pasta.mkdir(parents=True, exist_ok=True)
    ampliar = lambda im, vezes: im.resize((im.width * vezes, im.height * vezes), Image.Resampling.NEAREST)
    inteiro = desenhar(31, 20, 58)
    ampliar(inteiro, 3).save(pasta / "icone-192.png", optimize=True)
    ampliar(inteiro, 8).save(pasta / "icone-512.png", optimize=True)
    ampliar(inteiro.crop((2, 2, 62, 62)), 3).save(pasta / "icone-iphone.png", optimize=True)          # 180 x 180
    ampliar(desenhar(26, 17, 50), 8).save(pasta / "icone-mascara.png", optimize=True)
    print("Ícones gerados em", pasta)
