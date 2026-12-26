"""Enfeites que servem para mais de uma arte: gota, raios, estrela, livro, coracao e codigo."""
import math
import random

from .base import TINTA, forma, grupo, risco


def gota(x, y, tam=1.0, giro=0):
    return grupo(forma("M0,-26 C15,-4 20,6 20,14 A20,20 0 0 1 -20,14 C-20,6 -15,-4 0,-26 Z", "#8fd8ff", 7) + risco("M-8,12 A9,9 0 0 0 0,21", "#ffffff", 4), x, y, giro, tam)


def raios(x, y, r, cor="#fff0bd", n=9):
    pontos = [(x + math.cos(math.pi * k / n) * (r if k % 2 else r * .5), y + math.sin(math.pi * k / n) * (r if k % 2 else r * .5)) for k in range(2 * n)]
    return forma("M" + " L".join(f"{a:.0f},{b:.0f}" for a, b in pontos) + " Z", cor, 8)


def livro(x, y, giro, cor, tam=1):
    return grupo(forma("M-62,-84 L62,-84 L62,84 L-62,84 Z", cor) + '<path d="M50,-76 L50,76" stroke="#fff" stroke-width="12"/>' + risco("M-42,-84 L-42,84", TINTA, 5) + '<rect x="-24" y="-56" width="56" height="34" fill="#fff" opacity="0.85"/>', x, y, giro, tam)


def estrela(x, y, r, cor="#fff6cf"):
    k = r * 0.16
    return forma(f"M{x},{y - r} Q{x + k},{y - k} {x + r},{y} Q{x + k},{y + k} {x},{y + r} Q{x - k},{y + k} {x - r},{y} Q{x - k},{y - k} {x},{y - r} Z", cor, 6)


def coracao(x, y, tam=1.0, cor="#e03a5a", giro=0, brilho=True):
    s = forma("M0,46 C-76,-2 -58,-60 -22,-56 C-8,-54 0,-42 0,-32 C0,-42 8,-54 22,-56 C58,-60 76,-2 0,46 Z", cor, 8)
    if brilho: s += '<path d="M-40,-26 C-38,-42 -26,-46 -18,-44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/>'
    return grupo(s, x, y, giro, tam)


def fumaca(x, y, tam, cor="#0b0a11", contorno="#5d5a6e"):
    return f'<path d="M-46,22 C-74,4 -50,-34 -18,-26 C-10,-58 40,-54 40,-22 C74,-20 72,24 40,26 C24,42 -24,40 -46,22 Z" fill="{cor}" stroke="{contorno}" stroke-width="{5 / tam:.1f}" transform="translate({x} {y}) scale({tam})"/>'


# Letras de 5 x 7 pixels, uma coluna por numero. Desenhadas como quadradinhos, porque imagem nao carrega a fonte do jogo.
LETRAS = {c: [int(x, 16) for x in h.split()] for c, h in {
    "!": "0 0 5f 0 0", "&": "36 49 56 20 50", "(": "0 1c 22 41 0", ")": "0 41 22 1c 0", "-": "8 8 8 8 8", ".": "0 0 60 60 0", "/": "20 10 8 4 2", "0": "3e 51 49 45 3e", "1": "0 42 7f 40 0", "6": "3c 4a 49 49 31",
    "7": "41 21 11 9 7", ":": "0 0 14 0 0", ";": "0 40 34 0 0", "<": "0 8 14 22 41", "=": "14 14 14 14 14", ">": "0 41 22 14 8", "[": "0 7f 41 41 41", "]": "0 41 41 41 7f", "{": "0 8 36 41 0", "}": "0 41 36 8 0",
    "a": "20 54 54 78 40", "b": "7f 28 44 44 38", "c": "38 44 44 44 28", "d": "38 44 44 28 7f", "e": "38 54 54 54 18", "f": "0 8 7e 9 2", "g": "18 a4 a4 9c 78", "h": "7f 8 4 4 78", "i": "0 44 7d 40 0", "k": "7f 10 28 44 0",
    "l": "0 41 7f 40 0", "m": "7c 4 78 4 78", "n": "7c 8 4 4 78", "o": "38 44 44 44 38", "p": "fc 18 24 24 18", "r": "7c 8 4 4 8", "s": "48 54 54 54 24", "t": "4 4 3f 44 24", "u": "3c 40 40 20 7c", "x": "44 28 10 28 44", "y": "4c 90 90 90 7c"}.items()}


def codigo(texto, x, y, tam, cor, giro=0, contorno=True):
    """Um pedaco de codigo em letras de pixel, com o meio em (x, y)."""
    d = "".join(f"M{n * 6 + i},{j}h1v1h-1z" for n, c in enumerate(texto) if c != " " for i, coluna in enumerate(LETRAS[c]) for j in range(8) if coluna >> j & 1)
    borda = f' stroke="{TINTA}" stroke-width="{16 / tam:.1f}" stroke-linejoin="round" paint-order="stroke"' if contorno else ""
    return f'<g transform="translate({x} {y}) rotate({giro})"><g class="codigo"><path d="{d}" fill="{cor}"{borda} transform="scale({tam}) translate({-len(texto) * 3 + 0.5} -4)"/></g></g>'


def labaredas(cx, cy, rx, ry, alto, cor, semente, n=30):
    """Fogo de energia em volta de quem esta em (cx, cy): as pontas de cima sao as maiores."""
    rnd, volta = random.Random(semente), 2 * math.pi / n
    lugar = lambda g, k: (round(cx + math.cos(g) * rx * k), round(cy + math.sin(g) * ry * k))
    d = "M%d,%d" % lugar(0, 1)
    for i in range(n):
        g = i * volta
        h = alto * rnd.uniform(0.55, 1) * (1.25 - 0.75 * math.sin(g)) / ry
        a, ponta, b, fim = lugar(g + volta * 0.2, 1 + h * 0.45), lugar(g + volta * 0.42, 1 + h), lugar(g + volta * 0.6, 1 + h * 0.3), lugar(g + volta, 1)
        d += " Q%d,%d %d,%d Q%d,%d %d,%d" % (*a, ponta[0], ponta[1] - round(h * 50), *b, *fim)
    return f'<path d="{d} Z" fill="{cor}"/>'
