"""Desenha a turma da Firma por codigo, com o uniforme do IFMS.

Uso:  python3 ferramentas/gerar_alunos.py     (precisa do Pillow)

Cada quadro tem 256 x 160. O meio do corpo fica em x = 100 e o chao em y = 150.
No jogo o desenho aparece no dobro do tamanho, igual ao cenario.
"""
import math
import sys
import random
from multiprocessing import Pool
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import listar_arquivos

IMG = Path(__file__).resolve().parent.parent / "img"
DESENHOS = Path(__file__).resolve().parent                    # partes desenhadas a mao pela turma
LARG, ALT, CX, CHAO = 256, 160, 100, 150


def cor(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def tons(*lista):
    """Tres tons: sombra, base e luz."""
    return [cor(h) for h in lista]


LINHA = cor("#1d1626")
BRANCO = tons("#b7bfd6", "#e9edf5", "#ffffff")
VERDE = tons("#1d6b3a", "#2f9e4f", "#5cc46d")
LIMAO = tons("#5f8f1f", "#8cc030", "#b9e05a")
JEANS = tons("#33548a", "#4a77b8", "#7aa5da")
PRETO = tons("#17151f", "#2b2935", "#454254")
CARVAO = tons("#121019", "#211f2b", "#38354a")
CINZA = tons("#4a4d5c", "#696d7e", "#8b90a1")
BEGE = tons("#9c8a6c", "#c4b18d", "#e0d1b0")
VERMELHO = tons("#9c2430", "#d8404a", "#f27a74")
AZUL = tons("#22386e", "#3557a5", "#5c82d3")
LARANJA = tons("#a34a1c", "#e07a30", "#ffb066")
ROXO = tons("#35206e", "#5b38b0", "#8f6be0")
ACO = tons("#6f7a8e", "#aab5c6", "#e8edf5")
AGUA = tons("#2c6fc0", "#4fa6ea", "#c4e9ff")
TURQUESA = tons("#0e7378", "#17a3a2", "#62d6cc")
VINHO = tons("#470f22", "#74203b", "#a03e5a")
SALMAO = tons("#bd3d3c", "#ec625d", "#ff9c8f")
MOLETOM = tons("#212026", "#2f2e35", "#3b3a43")
COSTURA = cor("#09080c")
FOLHA = tons("#125233", "#1c7c47", "#3fae66")                    # a camisa social do Professor
JEANS_ESCURO = tons("#141c36", "#222f58", "#3d5088")
SINO = tons("#65727d", "#76848f", "#85929c")
ASFALTO = tons("#101418", "#1c2328", "#343d44")
MARINHO = tons("#12123e", "#22246a", "#43469c")
# Tons que so existem na roupa "livre": o jogo troca cada um pela cor que a pessoa escolher (js/lutadores/visual.js).
LIVRE_CAMISA = tons("#a53f1f", "#e2662d", "#ff9d5c")
LIVRE_CALCA = tons("#1b3b3d", "#2a5a5c", "#45827f")
PELES = {
    "palida": tons("#d9b6a5", "#f1ddce", "#fbeee3"),
    "branca": tons("#d8a283", "#f8d3b6", "#ffeadb"),
    "clara": tons("#c98d68", "#efbd95", "#ffdcbc"),
    "trigo": tons("#b87d58", "#e2ab84", "#f8cfac"),
    "parda": tons("#ab744e", "#d79d72", "#f1c39b"),
    "dourada": tons("#a8683f", "#d2935f", "#edb686"),
    "morena": tons("#96603f", "#c68a5e", "#e3ad80"),
    "negra": tons("#5b3626", "#855239", "#a8714f"),
    "bronze": tons("#935739", "#be7b50", "#d69a70"),
    "raiva": tons("#94241f", "#d8432f", "#ff8361"),
    "amarela": tons("#b9851a", "#f0c02c", "#ffe678"),
    "boneco": tons("#8d8798", "#b9b4c4", "#dedbe6"),
}
FUMO = tons("#0b0a11", "#1a1823", "#35323f")
NEVOA = cor("#6f6d80")
VAPOR = tons("#b4b9c9", "#dfe2ea", "#ffffff")
OLHO_ACESO = cor("#fdfeff")
QUIABO = tons("#3d6a20", "#6ea332", "#a9d860")
CEREJA = tons("#7a1424", "#bd2a3c", "#ea5a62")
CABELOS = {
    "preto": tons("#17131f", "#2c2637", "#4c4460"),
    "castanho": tons("#3a2119", "#5d3827", "#875840"),
    "cafe": tons("#1c110d", "#38231a", "#6b4833"),
    "chocolate": tons("#2a1711", "#48291c", "#754b35"),
}


class Tela:
    """Folha de pixels. Cada peca entra com contorno escuro por fora."""

    def __init__(self, larg=LARG, alt=ALT, chao=CHAO, borda=0):
        self.im = Image.new("RGBA", (larg, alt))
        self.px, self.larg, self.alt, self.chao, self.borda = self.im.load(), larg, alt, chao, borda

    def ponto(self, x, y, c):
        x, y = round(x) + self.borda, round(y) + self.borda
        if 0 <= x < self.larg and 0 <= y < min(self.alt, self.chao):
            self.px[x, y] = c

    def colar(self, peca, contorno=LINHA):
        """peca = {(x, y): cor}"""
        if contorno:
            for x, y in peca:
                for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if v not in peca:
                        self.ponto(*v, contorno)
        for (x, y), c in peca.items():
            self.ponto(x, y, c)


def capsula(a, b, ra, rb, t, peca=None):
    peca = {} if peca is None else peca
    dx, dy = b[0] - a[0], b[1] - a[1]
    comp, m = dx * dx + dy * dy or 1e-6, max(ra, rb) + 1
    for y in range(int(min(a[1], b[1]) - m), int(max(a[1], b[1]) + m) + 2):
        for x in range(int(min(a[0], b[0]) - m), int(max(a[0], b[0]) + m) + 2):
            k = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / comp))
            nx, ny = x - a[0] - dx * k, y - a[1] - dy * k
            r = ra + (rb - ra) * k
            if math.hypot(nx, ny) <= r:
                luz = (0.35 * nx - 0.94 * ny) / max(r, 1)
                peca[x, y] = t[2] if luz > 0.55 else t[0] if luz < -0.4 else t[1]
    return peca


def polar(o, graus, dist):
    """0 = para cima; positivo = para a frente (direita)."""
    a = math.radians(graus)
    return o[0] + math.sin(a) * dist, o[1] - math.cos(a) * dist


def dobra(ini, fim, l1, l2, lado):
    """Joelho ou cotovelo entre dois pontos. Devolve (dobra, ponta)."""
    dx, dy = fim[0] - ini[0], fim[1] - ini[1]
    d = max(1e-3, math.hypot(dx, dy))
    al = min(d, l1 + l2 - 0.3)
    ux, uy = dx / d, dy / d
    p = (l1 * l1 - l2 * l2 + al * al) / (2 * al)
    h = math.sqrt(max(0, l1 * l1 - p * p)) * lado
    return (ini[0] + ux * p - uy * h, ini[1] + uy * p + ux * h), (ini[0] + ux * al, ini[1] + uy * al)


# ---------------------------------------------------------------- cabeca
def tufos(centros, t, semente):
    """Cabelo cacheado: varias bolinhas com luz em cima."""
    rnd, peca = random.Random(semente), {}
    for x, y, r in centros:
        capsula((x, y), (x, y), r, r, [t[0], t[1], t[1]], peca)
    for x, y in list(peca):
        if rnd.random() < 0.16 and (x, y - 3) not in peca:
            peca[x, y] = t[2]
    for x, y, r in centros:
        for g in (-50, -20, 10):
            p = polar((x, y), g, r * 0.62)
            if (round(p[0]), round(p[1])) in peca:
                peca[round(p[0]), round(p[1])] = t[2]
    return peca


def black_power(k, t):
    """Black Power: uma nuvem redonda de cachinhos em volta da cabeca. k = tamanho, 1 e o normal."""
    cx, cy, r = 20, 16 - (k - 1) * 9, 14.6 * k
    rnd, peca = random.Random(5), {}
    for y in range(int(cy - r) - 3, int(cy + r) + 4):
        for x in range(int(cx - r) - 3, int(cx + r) + 4):
            dx, dy = x - cx, (y - cy) * 1.04
            g = math.atan2(dy, dx)
            if x > 28 and y > 18 - (x - 28) * 0.62: continue     # nada na frente dos olhos
            if math.hypot(dx, dy) <= r + math.sin(g * round(10 * k)) * 0.8 + math.sin(g * round(5 * k) + 1) * 0.5: peca[x, y] = t[1]
    passo, voltas = 4.6, int(r / 4.6) + 2                       # cada cachinho e uma voltinha: clara em cima, escura embaixo
    for j in range(-voltas, voltas + 1):
        for i in range(-voltas, voltas + 1):
            x, y = cx + (i + (j % 2) * 0.5) * passo + rnd.uniform(-0.9, 0.9), cy + j * passo * 0.8 + rnd.uniform(-0.7, 0.7)
            luz = -(y - cy) * 0.8 + (x - cx) * 0.3
            for gx, gy, tom in ((-1, 0, 2), (0, -1, 2), (1, -1, 2), (2, 0, 0), (1, 1, 0), (0, 1, 0)):
                if tom == 2 and luz < r * 0.12 + rnd.uniform(-4, 4): continue
                c = (round(x + gx), round(y + gy))
                if c in peca: peca[c] = t[tom]
    return peca


def luva(t, punho, g, cores, faixa):
    """Luva de boxe: punho branco, a parte redonda e o polegar."""
    t.colar(capsula(polar(punho, g, -2.4), polar(punho, g, -0.6), 3.9, 4.1, [faixa[0], faixa[1], faixa[1]]))
    t.colar(capsula(polar(punho, g, 3), polar(punho, g, 4.8), 5.2, 5.5, cores))
    dedao = polar(polar(punho, g, 2.6), g - 90, 3.4)
    t.colar(capsula(dedao, polar(dedao, g, 2.6), 1.7, 1.6, [cores[0], cores[1], cores[2]]), cores[0])


def camuflado(u, w):
    """Camisa do interclasse: manchas claras e escuras no roxo."""
    n = math.sin(u * 0.62 + w * 0.35) + math.sin(w * 0.8 - u * 0.3 + 1.7)
    if n > 0.75: return tons("#17133a", "#251c58", "#352a78")
    if n < -0.95: return tons("#5a44b8", "#8f76ea", "#bda9ff")


def estampar(peca, base, estampa, f, origem):
    """Troca a cor de cada pixel da peca pela da estampa, sem perder luz e sombra."""
    for (x, y), c in peca.items():
        t = estampa(origem[1] - y, x - origem[0])
        if t and c in base: peca[x, y] = f(t)[base.index(c)]
    return peca


def mistura(a, b, quanto):
    """Cor entre a e b: 0 e so a primeira, 1 e so a segunda."""
    return tuple(round(m + (n - m) * quanto) for m, n in zip(a[:3], b[:3])) + (255,)


def mancha(*pontos):
    """Pixels dentro de uma curva fechada que passa por todos os pontos."""
    n, curva = len(pontos), []
    for i in range(n):
        a, b, c, e = (pontos[(i + k) % n] for k in (-1, 0, 1, 2))
        for k in range(6):
            t = k / 6
            curva.append(tuple(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t ** 2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1)))
    dentro = set()
    for y in range(int(min(q[1] for q in curva)), int(max(q[1] for q in curva)) + 2):
        for x in range(int(min(q[0] for q in curva)), int(max(q[0] for q in curva)) + 2):
            cruza = [a for a, b in zip(curva, curva[1:] + curva[:1]) if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]]
            if len(cruza) % 2: dentro.add((x, y))
    return dentro


def cabeca(v, humor):
    """Desenha a cabeca olhando para a direita em uma folha de 48 x 48."""
    pele, cab, estilo = v["pele"], v["cor_cabelo"], v["cabelo"]
    borda = 0 if v.get("afro", 1) == 1 else 28                  # cabelo que cresce precisa de uma folha maior
    t = Tela(48 + borda * 2, 48 + borda * 2, 48 + borda * 2, borda)
    if estilo == "black": t.colar(black_power(v.get("afro", 1), cab))
    elif estilo == "cacheado":
        if v.get("nuca"): t.colar(tufos([(13, 28, 3.6), (15.5, 31.5, 3.4), (12, 32, 2.6)], v["nuca"], 3))      # parte de baixo colorida, atras da orelha
        if v.get("juba"): t.colar(tufos([(13, 13, 7), (9, 20, 6.5), (20, 8.5, 6.5), (28, 9, 5), (10, 28, 5.5), (14, 33, 4)], cab, 9))        # cabelo solto, cheio
        t.colar(tufos([(15, 20, 6), (13, 25, 4), (17, 15, 6)], cab, 5))
    elif estilo == "longo":
        t.colar(tufos([(15, 18, 8), (12, 25, 5.8), (12, 30, 5), (15.5, 33, 4.2)], cab, 7))
    elif estilo in ("rabo", "curto"):
        t.colar(capsula((17, 20), (17, 24), 7.5, 5, cab))
    elif estilo == "mullet":                                  # cachos so na nuca, ate embaixo da orelha
        t.colar(tufos([(14.4, 18, 3.8), (13.4, 22, 3.3), (12.8, 26, 3.2), (13.4, 29.6, 3), (12.2, 32, 2.2), (15, 32, 2)], cab, 11))
    elif estilo in ("cachos", "topete"):                      # atras e raspado: o degrade entra depois do cabelo de cima
        nuca = capsula((17.5, 19), (17, 24), 7.2, 4.6, [pele[0], pele[0], pele[1]])
        t.colar(nuca)
    rosto = capsula((23, 22), (24, 26), 8.6, 7.2, pele)
    if estilo is None:                                        # careca, para o kit
        rosto = {**capsula((19, 20), (18, 23), 8.6, 6.4, pele), **rosto}
    if v.get("cheio"):                                        # bochecha e queixo mais largos
        rosto = {**capsula((23.5, 24), (24.5, 28), 8.7, 7.2, [pele[0], pele[1], pele[1]]), **rosto}
        capsula((25, 29.5), (27, 30.5), 5.2, 4.4, [pele[0], pele[1], pele[1]], rosto)
    elif v.get("chad"):                                       # maxilar quadrado e queixo para a frente
        for y in range(27, 38):
            for x in range(16 + max(0, y - 31), 34 - max(0, y - 36)):
                if y < 37 or x > 24: rosto[x, y] = pele[0] if y > 35 or x < 19 + (y - 27) * 0.3 else pele[2] if x > 30 and 31 < y < 35 else pele[1]
        for x, y in ((20, 27), (21, 28), (22, 29), (23, 30), (24, 31)): rosto[x, y] = rosto[x, y + 1] = pele[0]      # o rosto marcado
    else: capsula((26, 29), (27, 30), 4.6, 3.8, [pele[0], pele[1], pele[1]], rosto)
    for y in (25, 26):
        rosto[32, y] = pele[1]                                  # nariz
    if v.get("cheio"): rosto[33, 26] = pele[1]; rosto[33, 25] = pele[2]; rosto[32, 27] = pele[0]
    t.colar(rosto)
    if estilo in ("cachos", "topete"):
        for (x, y), c in nuca.items():
            if x < 17 and y > 21: t.ponto(x, y, pele[0])
    t.colar(capsula((17.5, 25), (17.5, 26), 2.2, 2, pele), None)       # orelha
    t.ponto(18, 26, pele[0]); t.ponto(17, 25, pele[0])

    branco, olho = BRANCO[2], v["iris"] if v.get("iris") and humor in ("normal", "bravo", "grito") else LINHA      # iris = olhos acesos
    if v.get("rosto", True):
        if humor == "normal":
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (23, 24, 25):
                    t.ponto(x, y, c)
            for x in (24, 25, 26, 27): t.ponto(x, 20 + (x > 25), cab[0])
            for x in (30, 31): t.ponto(x, 21, cab[0])
            for x in (26, 27, 28, 29): t.ponto(x, 30, pele[0])
            t.ponto(29, 29, pele[0])
        elif humor == "bravo":
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (23, 24):
                    t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 19 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 22 - i, cab[0])
            for x in range(25, 30):
                t.ponto(x, 29, LINHA); t.ponto(x, 30, branco); t.ponto(x, 31, LINHA)
        elif humor == "mordida":                                 # bocao aberto com presas de vampiro
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (22, 23): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 18 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 21 - i, cab[0])
            for y, x0, x1, c in ((27, 24, 31, LINHA), (28, 23, 32, VERMELHO[0]), (29, 23, 32, VERMELHO[0]), (30, 23, 32, VERMELHO[0]), (31, 24, 32, VERMELHO[1]), (32, 25, 31, VERMELHO[1]), (33, 25, 30, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
            for x in range(25, 32): t.ponto(x, 28, branco)
            for x in (25, 26, 30, 31): t.ponto(x, 29, branco)
            for x in (25, 31): t.ponto(x, 30, branco)
            for x in (26, 30): t.ponto(x, 32, branco)
        elif humor == "grito":                                   # bravo, com a boca toda aberta
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (22, 23): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 18 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 21 - i, cab[0])
            for y, x0, x1, c in ((27, 25, 31, LINHA), (28, 24, 32, branco), (29, 24, 33, VERMELHO[0]), (30, 24, 33, VERMELHO[0]), (31, 25, 32, VERMELHO[1]), (32, 26, 31, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
        elif humor == "riso":                                    # olhos fechados e boca aberta
            for x, y in ((24, 24), (25, 23), (26, 23), (27, 24), (30, 24), (31, 23)): t.ponto(x, y, olho)
            for x in (24, 25, 26, 27): t.ponto(x, 19 + (x in (24, 27)), cab[0])
            for y, x0, x1, c in ((28, 24, 30, LINHA), (29, 24, 30, branco), (30, 24, 30, VERMELHO[0]), (31, 25, 29, VERMELHO[1]), (32, 26, 28, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
        elif humor == "sono":                                    # dormindo: palpebras fechadas e boca aberta
            for x, y in ((24, 24), (25, 25), (26, 25), (27, 24), (30, 24), (31, 25)): t.ponto(x, y, olho)
            for x in (24, 25, 26): t.ponto(x, 19, cab[0])
            for x in (30, 31): t.ponto(x, 19, cab[0])
            for x, y, c in ((27, 29, LINHA), (28, 29, LINHA), (26, 30, LINHA), (27, 30, VERMELHO[0]), (28, 30, VERMELHO[0]), (29, 30, LINHA), (27, 31, LINHA), (28, 31, LINHA)): t.ponto(x, y, c)
        elif humor == "chad":                                    # olhar apertado de quem ja ganhou e um sorriso de canto
            for x in range(23, 28): t.ponto(x, 21, cab[0]); t.ponto(x, 22, cab[0])
            for x in (30, 31, 32): t.ponto(x, 21, cab[0]); t.ponto(x, 22, cab[0])
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)): t.ponto(x, 24, c)
            for x in (24, 25, 26, 27, 30, 31): t.ponto(x, 23, LINHA); t.ponto(x, 25, pele[0])
            for x, y in ((25, 31), (26, 31), (27, 31), (28, 31), (29, 31), (30, 30), (31, 29)): t.ponto(x, y, LINHA)
            for x in (27, 28, 29): t.ponto(x, 33, pele[0])
            t.ponto(29, 35, pele[0]); t.ponto(29, 36, pele[0])
        elif humor == "triste":                                  # sobrancelha caida, boca para baixo e uma lagrima
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (24, 25): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 22 - i * 0.6, cab[0])
            for i, x in enumerate((30, 31, 32)): t.ponto(x, 20 + i * 0.7, cab[0])
            for x, y in ((25, 32), (26, 31), (27, 30), (28, 30), (29, 30), (30, 31)): t.ponto(x, y, LINHA)
            for x, y, c in ((25, 27, AGUA[2]), (25, 28, AGUA[1]), (24, 28, AGUA[1]), (25, 29, AGUA[1])): t.ponto(x, y, c)
        else:                                                    # dor: olhos apertados
            for i, x in enumerate((24, 25, 26, 27)):
                t.ponto(x, 22 + i * 0.7, olho); t.ponto(x, 26 - i * 0.7, olho)
            t.ponto(30, 23, olho); t.ponto(31, 24, olho); t.ponto(30, 25, olho)
            t.colar(capsula((27, 30), (28, 30), 1.8, 1.6, VERMELHO))
    if v.get("sobrancelha"):                                  # uma linha a mais embaixo, para ficar grossa
        for x, y in {"normal": ((23, 21), (24, 21), (25, 21), (30, 20), (31, 20), (24, 20), (25, 20), (26, 20), (27, 20)), "riso": ((25, 20), (26, 20)),
                     "bravo": ((23, 20), (24, 21), (25, 21), (26, 22), (30, 21), (31, 20)), "grito": ((23, 19), (24, 20), (25, 20), (30, 20), (31, 19))}.get(humor, ()): t.ponto(x, y, cab[0])
    if v.get("barba_rala"):                                   # barba fechada, mas fina: a pele aparece por baixo
        for x in range(17, 32):                               # linha do maxilar, da orelha ao queixo
            fim = max([y for y in range(26, 36) if t.px[x, y] in pele], default=None)
            if fim is None: continue
            for k, forca in enumerate((0.8, 0.7, 0.42) if x > 24 else (0.68, 0.52, 0.3) if x > 18 else (0.52, 0.34)):
                if t.px[x, fim - k] in pele: t.ponto(x, fim - k, mistura(pele[0], cab[1], forca))
        for x, forca in ((24, 0.34), (25, 0.5)):              # do bigode ate o queixo
            for y in (29, 30, 31):
                if t.px[x, y] in pele: t.ponto(x, y, mistura(pele[1], cab[1], forca))
        for x in range(25, 32): t.ponto(x, 28, mistura(pele[0], cab[1], 0.55 if x in (25, 31) else 0.82))
        if humor == "normal":                                 # sorriso de canto
            for x in range(26, 32): t.ponto(x, 29, pele[1])
            for x in range(27, 31): t.ponto(x, 30, cor("#a34c3c"))
            t.ponto(26, 29, pele[0])
            for x in (23, 24, 25, 26, 27): t.ponto(x, 19, cab[0]); t.ponto(x, 20, cab[0] if x < 27 else pele[1])      # sobrancelha grossa
            for x in (30, 31): t.ponto(x, 19, cab[0]); t.ponto(x, 20, cab[0])
        if humor in ("normal", "bravo"):
            for y in (23, 24, 25) if humor == "normal" else (23, 24): t.ponto(30, y, branco)
    if v.get("oculos") == "fino":                             # armacao redonda fina e preta, com lente amarela
        metal, claro, lente = cor("#2a2631"), cor("#fff6c9"), cor("#f7c325")
        for x0, x1 in ((23, 28), (30, 33)):
            for x in range(x0, x1 + 1):
                for y in range(22, 27):
                    if t.px[x, y][3] and t.px[x, y] != LINHA: t.ponto(x, y, mistura(t.px[x, y], lente, 0.62))
        for x, y in ((24, 21), (25, 21), (26, 21), (27, 21), (23, 22), (28, 22), (22, 23), (22, 24), (22, 25), (29, 23), (29, 24), (29, 25), (23, 26), (28, 26), (24, 27), (25, 27), (26, 27), (27, 27),
                     (31, 21), (32, 21), (30, 22), (33, 22), (33, 23), (33, 24), (33, 25), (30, 26), (32, 27), (31, 27), (18, 23), (19, 23), (20, 23), (21, 23)): t.ponto(x, y, metal)
        for x, y in ((24, 22), (24, 23), (31, 22)): t.ponto(x, y, claro)
    elif v.get("oculos"):
        for x0, x1 in ((23, 28), (30, 33)):
            for x in range(x0, x1 + 1):
                t.ponto(x, 21, LINHA); t.ponto(x, 27, LINHA)
            for y in range(21, 28):
                t.ponto(x0, y, LINHA); t.ponto(x1, y, LINHA)
        for x in range(18, 23): t.ponto(x, 23, LINHA)
        t.ponto(29, 23, LINHA); t.ponto(24, 22, branco)
    if v.get("olhar"):                                        # na sombra, so os olhos bravos aparecem
        for x, y in ((23, 22), (24, 22), (24, 23), (25, 23), (26, 23), (27, 23), (25, 24), (26, 24), (27, 24), (26, 25), (30, 23), (31, 23), (32, 23), (32, 22), (33, 22), (30, 24), (31, 24), (30, 25)): t.ponto(x, y, v["olhar"])
    if v.get("barba"):
        for x in range(23, 31): t.ponto(x, 33, cab[1])
        for x in range(25, 30): t.ponto(x, 28, cab[1])

    if estilo == "black":
        t.colar(tufos([(15.5, 15, 4.6), (20.5, 13.6, 4.8), (26, 13.6, 4.2), (30, 15.2, 2.6)], cab, 8), None)
    elif estilo == "cacheado":
        t.colar(tufos([(16, 15, 5), (22, 12, 5.6), (28, 13, 5), (31, 16, 3.2), (15, 20, 3.4)], cab, 6))
    elif estilo == "longo":
        t.colar(tufos([(16, 14, 6), (22, 11.5, 6), (28, 13, 4.6), (14, 21, 4.4), (15, 28, 3.6)], cab, 9))
    elif estilo == "cachos":
        topo = {}
        for x, y, r in ((13, 16.4, 3.2), (14.5, 12.8, 3.8), (18.5, 10.4, 4), (23.5, 9.4, 4), (28.5, 10.4, 3.9), (31.6, 13.4, 3), (18, 15.4, 3.2), (22.5, 14, 3.4), (27, 14.2, 3), (30.6, 15.8, 1.8)): capsula((x, y), (x, y), r, r, [cab[1]] * 3, topo)
        for q in ((16, 7), (21, 5), (26, 5), (31, 8), (24, 17), (28, 17), (20, 18), (32, 17)): topo[q] = cab[1]      # pontas soltas
        for x, y in ((13, 16), (14, 12), (18, 9), (23, 7), (28, 8), (32, 12), (18, 14), (22, 12), (27, 13)):      # cada cacho e uma voltinha
            for g, tom in ((-100, 2), (-60, 2), (-20, 2), (20, 2), (60, 2), (120, 0), (160, 0), (200, 0)):
                q = tuple(round(k) for k in polar((x, y), g, 2.1 if tom else 2.6))
                if q in topo: topo[q] = cab[tom]
        t.colar(topo)
        tons_do_degrade = {15: 1, 16: 1, 17: 1, 18: 1, 19: 0.85, 20: 0.62, 21: 0.4, 22: 0.2}
        for x, y in {**nuca, **rosto}:                        # degrade: do cabelo ate a pele, em volta da orelha
            if y in tons_do_degrade and (x, y) not in topo and x < 21 - max(0, y - 18) * 0.6:
                t.ponto(x, y, mistura(pele[0], cab[0], tons_do_degrade[y]))
    elif estilo == "topete":                                  # ondulado, com volume em cima e uma mecha caindo na testa
        topo = dict.fromkeys(mancha((12.4, 17.4), (11.6, 13.6), (13, 10), (16.4, 7.8), (20, 7.4), (23.4, 5.6), (27.6, 5.8), (30.8, 7.8), (32.8, 11), (32.4, 14), (31, 15), (30.6, 17.6), (28.6, 18.8), (27.4, 16.4), (24.6, 15.2), (21.4, 16.4), (17.4, 17.4)), cab[1])
        for x, y in list(topo):                               # mechas em onda: clara em cima, escura embaixo
            onda = (y - 3.6 + math.sin((x - 11) * 0.42) * 1.6 + (x - 22) * 0.12) % 4
            if onda < 1 and y < 14 - abs(x - 23) * 0.16: topo[x, y] = cab[2]
            elif 2.4 < onda < 3.4 or (x, y + 1) not in topo: topo[x, y] = cab[0]
        t.colar(topo)
        tons_do_degrade = {14: 1, 15: 1, 16: 1, 17: 0.95, 18: 0.84, 19: 0.68, 20: 0.52, 21: 0.36, 22: 0.22, 23: 0.1}
        for x, y in {**nuca, **rosto}:                        # degrade: do cabelo ate a pele, em volta da orelha
            if y in tons_do_degrade and (x, y) not in topo and x < 20.5 - max(0, y - 17) * 0.55:
                t.ponto(x, y, mistura(pele[0], cab[0], tons_do_degrade[y]))
    elif estilo == "mullet":
        t.colar(tufos([(15.5, 15.6, 4), (19, 12, 4.6), (24, 10.6, 4.8), (28.6, 12.4, 4.2), (31.4, 15.6, 3), (22, 14.6, 3.2), (27, 16.4, 2.6)], cab, 12))
        for (x, y), c in rosto.items():                       # degrade do lado: some antes da orelha
            if 17 <= x < 24 - max(0, y - 18) * 0.7 and 17 <= y <= 23 and t.im.getpixel((x, y))[:3] in [q[:3] for q in pele]: t.ponto(x, y, mistura(pele[0], cab[0], (0.8, 0.7, 0.56, 0.42, 0.3, 0.18, 0.08)[y - 17]))
    elif estilo == "curto":
        topo = capsula((19, 17), (27, 17), 6.4, 5, cab)
        capsula((15, 18), (15, 22), 3.4, 2, cab, topo)
        t.colar(topo)
    elif estilo == "rabo":
        topo = capsula((20, 17), (26, 16.5), 7.4, 6, cab)
        capsula((14, 18), (16, 24), 3.4, 1.6, cab, topo)
        capsula((25, 16), (32, 21), 3, 1, cab, topo)
        for x in range(21, 27):
            topo.pop((x, 21), None); topo.pop((x, 22), None)
        t.colar(topo)
        for x, y in ((18, 13), (19, 12), (20, 12), (21, 11), (22, 11), (28, 14), (29, 15), (30, 16)): t.ponto(x, y, cab[2])
    if v.get("bone"):
        t.colar(capsula((17, 15), (27, 14.5), 6.8, 5.6, v["bone"]))
        t.colar(capsula((28, 18), (38, 19), 1.8, 1.2, v["bone"]))
        for x, y, c in ((26, 12, VERMELHO[1]), (27, 12, VERDE[1]), (28, 12, VERDE[1]), (26, 13, VERDE[1]),
                        (27, 13, VERDE[1]), (26, 14, VERDE[1]), (27, 14, VERDE[1]), (28, 14, VERDE[1]), (26, 15, VERDE[1])):
            t.ponto(x, y, c)
    return t.im


def cabeca_de(v, humor):
    """A cabeca da pessoa, desenhada por codigo ou por ela mesma, ja com o acessorio (gerar_acessorios.py)."""
    folha = v["cabeca"](humor) if v.get("cabeca") else cabeca(v, humor)
    if v.get("na_cabeca"): v["na_cabeca"](folha, (folha.width - 48) // 2, v)
    return folha


def cabeca_pronta(arquivo):
    """Cabeca que ja veio desenhada, em uma imagem de 48 x 48 olhando para a direita."""
    t = Tela(48, 48, 48)
    t.im.paste(Image.open(DESENHOS / arquivo).convert("RGBA"))
    t.px = t.im.load()
    return t


def cabeca_kevyn(humor):
    """Desenho que o Kevyn mandou. Ele ja e bravo: aqui so mudam a boca, a dor e os olhos acesos."""
    t = cabeca_pronta("kevyn-cabeca.png")
    pele, branco = PELES["bronze"], BRANCO[2]
    def pinta(*linhas):
        for x, y, cores in linhas:
            for i, c in enumerate(cores):
                if c != ".": t.ponto(x + i, y, {"p": pele[1], "s": pele[0], "L": LINHA, "w": branco, "v": VERMELHO[0], "r": VERMELHO[1], "o": OLHO_ACESO}[c])
    if humor == "aceso":                                         # os dois olhos brilhando em branco
        pinta((23, 20, "LL"), (23, 21, "LooLLLLL"), (23, 22, "LooooLoo"), (23, 23, "LooooLoo"), (24, 24, "LoooLoo"), (25, 25, "LLL"), (26, 30, "LLLL"))
    elif humor == "bravo":
        pinta((25, 29, ".LLLL"), (25, 30, "Lwwww"), (25, 31, ".LLLL"))
    elif humor == "dor":
        pinta((24, 20, "pLLppp"), (24, 21, "pppLLp"), (24, 22, "pLLppp"), (24, 23, "pppLLp"), (24, 24, "pppLLp"), (24, 25, "pLLppp"),
              (25, 28, ".LLLL"), (25, 29, "Lvvvv"), (25, 30, "Lrrrr"), (25, 31, ".LLLL"))
    return t.im


def cabeca_aninha(humor):
    """Desenho da propria Aninha, olhando para a direita. So a expressao muda aqui."""
    t = cabeca_pronta("aninha-cabeca.png")
    pele, traco, branco = PELES["palida"], cor("#1c100e"), BRANCO[2]
    def pinta(*linhas):
        for x, y, cores in linhas:
            for i, c in enumerate(cores):
                if c != ".": t.ponto(x + i, y, {"p": pele[1], "s": pele[0], "L": traco, "w": branco, "v": VERMELHO[0], "r": VERMELHO[1]}[c])
    if humor in ("bravo", "mordida"):
        pinta((22, 22, "LLpppppp"), (22, 23, "sLLLpppp"), (22, 24, "wwLLLLpp"), (22, 25, "pswwLLpp"), (22, 26, "ppsLLLpp"),      # sobrancelha caindo para a frente
              (25, 30, "ppLLLL"), (25, 31, "pLwwww"), (25, 32, "ppLLLL"))
    elif humor not in ("normal", "riso"):
        pinta((22, 22, "pppppppp"), (22, 23, "pLLppppp"), (22, 24, "pppLLLpp"), (22, 25, "pppLLLpp"), (22, 26, "pLLppppp"),      # olho apertado
              (25, 29, "pppLLL"), (25, 30, "ppLvvv"), (25, 31, "ppLrrr"), (25, 32, "pppLLL"))
    return t.im


def bufar(t, centro, giro, balanco):
    """Fumaca saindo da cabeca de quem esta com raiva: sobe sem parar, abrindo e sumindo."""
    fase, nuvem = balanco / (2 * math.pi), {}
    for i, (lado, abre) in enumerate(((-30, -7), (2, -1), (32, 6))):
        x, y = polar(centro, giro + lado, 18)
        for j in range(3):
            f = (fase + j / 3 + i * 0.37) % 1
            r = 4.6 * math.sin(math.pi * min(1, f * 0.8 + 0.2)) + 0.8
            cx, cy = x + abre * f + math.sin(f * 7 + i * 2) * 2.2, y - 25 * f
            for dx, dy, k in ((0, 0, 1), (-0.8, 0.3, 0.6), (0.7, -0.5, 0.65)): capsula((cx + dx * r, cy + dy * r), (cx + dx * r, cy + dy * r), r * k, r * k, VAPOR, nuvem)
    t.colar(nuvem, cor("#767c92"))


# ---------------------------------------------------------------- corpo
LOGO = ("rgg", "gg.", "ggg", "gg.")
POSE = dict(quadril=(0, -37), tronco=6, cabeca=3, pe_perto=(-13, -3), pe_longe=(13, -3), mao_perto=(11, -42),
            mao_longe=(27, -61), pe_ang=(0, 0), balanco=0.0, humor="normal", item=None, efeito=None, fundo=None, costas=True,
            cotovelo=(1, 1), olha_tras=False, troca=None)


def por_cabeca(t, v, p, centro):
    """So gira em quedas; em angulos pequenos fica inteira, mais nitida."""
    folha = cabeca_de(v, p["humor"])
    borda, vira = (folha.width - 48) // 2, p.get("olha_tras", False)
    if vira: folha = folha.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if abs(p["cabeca"]) > 14: folha = folha.rotate(-p["cabeca"], Image.NEAREST, center=(23 + borda + vira, 24 + borda))
    ox, oy = round(centro[0] - 23) - borda - vira, round(centro[1] - 24) - borda
    fp = folha.load()
    for y in range(folha.height):
        for x in range(folha.width):
            if fp[x, y][3]: t.ponto(ox + x, oy + y, fp[x, y])


def desenhar(v, **mudancas):
    p = {**POSE, **mudancas}
    if p["troca"]: v = {**v, **p["troca"]}                      # visual so deste quadro: sem luvas, cabelo maior, so a sombra...
    t = Tela()
    P = lambda c: (CX + c[0], CHAO + c[1])
    quadril = P(p["quadril"])
    ombro = polar(quadril, p["tronco"], 25)
    centro = polar(ombro, p["cabeca"], 11)
    if v.get("so_cabeca"):                                      # para o modo Cabecao (gerar_acessorios.py)
        por_cabeca(t, v, p, centro)
        return t.im
    escuro = lambda s: [tuple(int(c * 0.72) for c in k[:3]) + (255,) for k in s]
    camisa, punho, calca, pele = v["camisa"], v["punho"], v["calca"], v["pele"]
    # braco e perna de tras: pele muito clara com a sombra normal parece de outra cor
    pele_fundo = [tuple(int(c * v.get("sombra_pele", 0.72)) for c in k[:3]) + (255,) for k in pele]
    manga = v.get("manga", camisa)
    a = math.radians(p["tronco"])
    moletom = v.get("moletom")
    contorno = v.get("contorno_pele", LINHA)
    magro = v.get("magro", 1)                                # grossura dos bracos e das pernas: 1 e o normal

    def local(u, w):
        """u = altura a partir do quadril; w = para a frente do peito."""
        return quadril[0] + math.sin(a) * u + math.cos(a) * w, quadril[1] - math.cos(a) * u + math.sin(a) * w

    def braco(mao, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(23, desloc)
        cot, pul = dobra(o, P(mao), 13, 13, p["cotovelo"][fundo])
        tom = pele_fundo if fundo else pele
        t.colar(capsula(cot, pul, 3.4 * magro, 2.8 * magro, tom), contorno)
        t.colar(capsula(pul, pul, *[v.get("mao", 3.5)] * 2, tom), contorno)
        if v.get("dedos"):
            g = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
            for lado, ao_longo in ((-1.4, 0.4), (-1.4, 1.4), (1, 0.6), (1, 1.6)):
                t.ponto(*polar(polar(pul, g, ao_longo), g + 90, lado), tom[0])
        if moletom:                                             # manga larga, dobrada logo depois do cotovelo
            fim = (cot[0] + (pul[0] - cot[0]) * 0.12, cot[1] + (pul[1] - cot[1]) * 0.12)
            liso = [f(manga)[0], f(manga)[1], f(manga)[1]]
            peca = capsula(cot, fim, 5, 4.4, liso)
            t.colar(capsula(o, cot, 5.4, 5.2, liso, peca), COSTURA)
            g = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
            for i in range(-4, 5): t.ponto(*polar(polar(fim, g, 1.6), g + 90, i), f(manga)[0])
            return pul
        if v.get("social"):                                     # manga ate o pulso, com o punho abotoado
            no = lambda k: (cot[0] + (pul[0] - cot[0]) * k, cot[1] + (pul[1] - cot[1]) * k)
            t.colar(capsula(no(0.62), no(0.76), 4.1, 3.9, f(punho)))
            peca = capsula(cot, no(0.6), 4.7, 4.1, f(manga))
            t.colar(capsula(o, cot, 5.1, 4.8, f(manga), peca))
            for k in (-1, 0, 1): t.ponto(cot[0] + k, cot[1] + abs(k) - 1, f(manga)[0])       # dobra do cotovelo
            return pul
        if v.get("luvas"): luva(t, pul, math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1])), f(v["luvas"]), f(v.get("faixa", BRANCO)))
        t.colar(capsula(o, cot, 3.6 * magro, 3.5 * magro, tom))
        k = 0.72
        meio = (o[0] + (cot[0] - o[0]) * k, o[1] + (cot[1] - o[1]) * k)
        ini = (o[0] + (cot[0] - o[0]) * (k - 0.14), o[1] + (cot[1] - o[1]) * (k - 0.14))
        t.colar(capsula(ini, meio, 4.6 * magro, 4.8 * magro, f(punho)))
        peca = capsula(o, ini, 5 * magro, 4.8 * magro, f(manga))
        if v.get("estampa"): estampar(peca, f(manga), v["estampa"], f, o)
        t.colar(peca)
        return pul

    def perna(pe, desloc, ang, fundo):
        f = escuro if fundo else (lambda s: s)
        q = (quadril[0] + desloc, quadril[1])
        joe, tor = dobra(q, P(pe), 18, 17.5, -1)
        if v["corte"] == "sino":                                # boca de sino: abre do joelho ate o chao e cobre o calcanhar
            g, k = math.radians(ang), [tuple(int(c * 0.94) for c in m[:3]) + (255,) for m in calca] if fundo else calca
            fx, fy = tor[0] - joe[0], tor[1] - joe[1]
            comp = max(1, math.hypot(fx, fy)); fx, fy = fx / comp, fy / comp
            peca = capsula(q, joe, 6.8, 6.2, k)
            for y in range(int(min(joe[1], tor[1])) - 14, int(max(joe[1], tor[1])) + 15):
                for x in range(int(min(joe[0], tor[0])) - 14, int(max(joe[0], tor[0])) + 15):
                    s, n = (x - joe[0]) * fx + (y - joe[1]) * fy, (x - joe[0]) * fy - (y - joe[1]) * fx
                    if (y - tor[1]) * math.cos(g) - (x - tor[0]) * math.sin(g) > 3.1: continue      # nada passa da sola
                    meia = 6.2 + 2.9 * max(0, s / comp) ** 1.4
                    if 0 <= s <= comp + 2.6 and -meia + 1 <= n <= meia: peca[x, y] = k[0] if n < -meia * 0.42 else k[2] if n > meia * 0.35 else k[1]
            t.colar(peca)
            bico = capsula((tor[0] + 1.5 * math.cos(g), tor[1] + 1.5 * math.sin(g)), (tor[0] + 8.6 * math.cos(g), tor[1] + 8.6 * math.sin(g)), 3.1, 3, v["tenis"])
            t.colar(bico)
            return
        if v["corte"] == "curta":
            t.colar(capsula(joe, tor, 4.4, 3.2, pele_fundo if fundo else pele))
            meia = (joe[0] + (tor[0] - joe[0]) * 0.66, joe[1] + (tor[1] - joe[1]) * 0.66)
            t.colar(capsula(meia, tor, 3.7, 3.3, f(BRANCO)))
            fim = (q[0] + (joe[0] - q[0]) * 0.72, q[1] + (joe[1] - q[1]) * 0.72)
            t.colar(capsula(q, fim, 6.6, 6.4, f(calca)))
        elif v["corte"] == "larga":                             # sobra pano: cai reta e faz dobra em cima do tenis
            peca = capsula(joe, tor, 6.7, 6.3, f(calca))
            capsula(q, joe, 7.1, 6.7, f(calca), peca)
            t.colar({c: k for c, k in peca.items() if (c[1] - tor[1]) * math.cos(math.radians(ang)) - (c[0] - tor[0]) * math.sin(math.radians(ang)) < 1.6})
            for k, w in ((0.62, 4), (0.8, 5)):
                for i in range(-w, w - 1): t.ponto(joe[0] + (tor[0] - joe[0]) * k + i, joe[1] + (tor[1] - joe[1]) * k + (i + 9) % 3 * 0.6, f(calca)[0])
        else:
            peca = capsula(joe, tor, 5.2 * magro, 4.3 * magro, f(calca))
            capsula(q, joe, 6.4 * magro, 5.4 * magro, f(calca), peca)
            t.colar(peca)
        # tenis
        g = math.radians(ang)
        calc = (tor[0] - 2.5 * math.cos(g), tor[1] - 2.5 * math.sin(g))
        bico = (tor[0] + 8 * math.cos(g), tor[1] + 8 * math.sin(g) + 0.6)
        t.colar(capsula(calc, bico, 3.3, 2.5, f(v["tenis"])))
        for i in range(-4, 11):
            t.ponto(tor[0] + i * math.cos(g) - math.sin(g) * 2.4, tor[1] + i * math.sin(g) + math.cos(g) * 2.4, f(v.get("sola", BRANCO))[2])
        for i in (2, 4):
            t.ponto(tor[0] + i * math.cos(g), tor[1] - 2 + i * math.sin(g), f(v.get("cadarco", VERDE))[1])

    # ---- de tras para a frente
    if p["fundo"]: p["fundo"](t, P, atras=False)
    if v["cabelo"] == "rabo":
        ini = polar(centro, p["cabeca"] - 62, 9)
        for i in range(1, 6):
            fim = (ini[0] - 2.6, ini[1] + 3 + math.sin(p["balanco"] + i) * 1.3)
            t.colar(capsula(ini, fim, 3.6 - i * 0.35, 3.3 - i * 0.4, v["cor_cabelo"]), LINHA)
            ini = fim
        t.colar(capsula(polar(centro, p["cabeca"] - 62, 8.6), polar(centro, p["cabeca"] - 62, 8.6), 2, 2, VERDE), None)
    braco(p["mao_longe"], 5, True)
    perna(p["pe_longe"], 3, p["pe_ang"][1], True)
    if v.get("mochila") and p["costas"]:
        t.colar(capsula(local(20, -11), local(7, -12), 6, 6.6, v["mochila"]))
        t.colar(capsula(local(9, -14), local(7, -14), 3, 3, [v["mochila"][0], v["mochila"][0], v["mochila"][1]]), None)
    perna(p["pe_perto"], -3, p["pe_ang"][0], False)

    if moletom and not v.get("careca"): t.colar(capsula(local(20, -8), local(15, -9.5), 5, 5.2, [camisa[0], camisa[1], camisa[1]]), COSTURA)          # capuz caido nas costas
    # o moletom passa do quadril; agachando ou levantando a perna, ele sobe
    alto = min(-p["quadril"][1], 40)
    barra = max(5, 12.5 - max(0, 33 - alto) * 0.45 - max(0, -12 - max(p["pe_perto"][1], p["pe_longe"][1] - 6)) * 0.3) if moletom else 0
    # camiseta: pinta pixel a pixel no sistema do tronco, para girar sem furos
    peca = {}
    for y in range(int(quadril[1]) - 36, int(quadril[1]) + 36):
        for x in range(int(quadril[0]) - 38, int(quadril[0]) + 38):
            dx, dy = x - quadril[0], y - quadril[1]
            u, w = math.sin(a) * dx - math.cos(a) * dy, math.cos(a) * dx + math.sin(a) * dy
            if not -max(4.5, barra) <= u <= 26.5:
                continue
            meia = 8.2 + v.get("largo", 0) + max(0, 4 - abs(u - 19)) * 0.35 - max(0, u - 23) * 1.3
            if moletom: meia = 9.4 + v.get("largo", 0) * min(1, max(0, u - 4) / 10) + max(0, 14 - u) * 0.13 - max(0, u - 21) * 0.9
            if abs(w) > meia:
                continue
            c = camisa[1]
            if w < -meia * 0.45 or u < -2.6: c = camisa[0]
            elif w > meia * 0.25 and u > 8 and not moletom: c = camisa[2]
            if moletom:
                c = camisa[0] if w < -meia * 0.72 else camisa[1]
                if -barra + 3 <= u < -barra + 4: c = COSTURA            # costura da barra
            if v.get("barra") and u < 7 + w * 0.35: c = v["barra"][1] if w > -meia * 0.45 else v["barra"][0]
            if v.get("estampa"): c = (v["estampa"](u, w) or camisa)[camisa.index(c)]
            peca[x, y] = c
    for w in () if moletom else (-2, 0, 1):                      # dobras do tecido
        for u in (2, 3):
            x, y = local(u + w, w * 2 - 1)
            if (round(x), round(y)) in peca and not v.get("barra"): peca[round(x), round(y)] = camisa[0]
    t.colar(peca, COSTURA if moletom else LINHA)
    if v.get("logo", True):
        for i, linha in enumerate(LOGO):
            for j, k in enumerate(linha):
                if k != ".":
                    t.ponto(*local(18 - i, 2 + j), v["cor_logo"] if v.get("cor_logo") else VERMELHO[1] if k == "r" else VERDE[1])
        for j in range(3): t.ponto(*local(13, 2 + j), CINZA[1])
    t.colar(capsula(local(24, 1), polar(ombro, p["cabeca"], 3.5), 3.4, 3.2, [pele[0], pele[0], pele[1]]))   # pescoco
    if v.get("careca"):                                        # moletom sem capuz: so a gola redonda
        t.colar(capsula(local(24, -4.6), local(23.6, 5), 1.8, 1.7, [camisa[0]] * 3), COSTURA)
    elif moletom:                                                # gola do capuz e os cordoes
        t.colar(capsula(local(23.5, -5), local(23, 6), 3.2, 2.6, [camisa[1]] * 3), COSTURA)
        for u in range(13, 22): t.ponto(*local(u, 4.6), COSTURA)
        for u in (21, 20, 19, 18): t.ponto(*local(u, 6), CINZA[2])
    if v.get("social"):                                        # carreira de botoes e colarinho aberto
        for u in range(-3, 22): t.ponto(*local(u, 3.6), camisa[0])
        for u in (0, 5, 10, 15): t.ponto(*local(u, 4.8), BRANCO[2])
        t.colar(capsula(local(23.6, 6.6), local(20.4, 6), 1.5, 1, [camisa[1], camisa[2], camisa[2]]), camisa[0])
        t.colar(capsula(local(24.6, -4), local(21.2, 1.6), 1.9, 1.3, [camisa[1], camisa[2], camisa[2]]), camisa[0])
    for i in () if moletom or v.get("social") else range(-5, 7):                    # gola
        x, y = local(24.4 - (0 if abs(i - 0.5) > 3.6 else 1), i * 0.9 + 0.6)
        t.ponto(x, y, punho[1]); t.ponto(x, y + 1, punho[0])
    if v.get("mochila"):
        for u in range(8, 25): t.ponto(*local(u, -3.6 + (u - 16) * 0.05), v["mochila"][1]); t.ponto(*local(u, -4.6), v["mochila"][0])
    if v.get("no_peito"): v["no_peito"](t, local)

    por_cabeca(t, v, p, centro)
    if v.get("fumaca"): bufar(t, centro, p["cabeca"], p["balanco"])

    if p["efeito"]: p["efeito"](t, P, atras=True)
    pul = braco(p["mao_perto"], -3, False)
    if p["item"]: p["item"](t, pul, v)
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im


# ---------------------------------------------------------------- itens e efeitos dos golpes
def mochila_na_mao(ang):
    def item(t, m, v):
        c = polar(m, ang, 13)
        lado = polar((0, 0), ang + 90, 1)
        t.colar(capsula(m, polar(m, ang, 5), 1.4, 1.4, [v["mochila"][0]] * 3))
        t.colar(capsula((c[0] - lado[0] * 2, c[1] - lado[1] * 2), (c[0] + lado[0] * 2, c[1] + lado[1] * 2), 9.5, 9.5, v["mochila"]))
        b = polar(m, ang, 17)
        t.colar(capsula((b[0] - lado[0] * 3, b[1] - lado[1] * 3), (b[0] + lado[0] * 3, b[1] + lado[1] * 3), 3.6, 3.6,
                        [v["mochila"][0], v["mochila"][0], v["mochila"][2]]))
    return item


def livro(ang, tam=1.0, cores=VERDE, mao=True):
    def item(t, m, v):
        c, l = polar(m, ang, 6 * tam if mao else 0), polar((0, 0), ang + 90, 1)
        n = polar((0, 0), ang, 1)
        capa, folhas = {}, {}
        for i in range(-28, 29):
            for j in range(-18, 19):
                u, w = i / 3, j / 3
                x, y = round(c[0] + (n[0] * w + l[0] * u) * tam), round(c[1] + (n[1] * w + l[1] * u) * tam)
                capa[x, y] = cores[1] if w > -3 else cores[2]
                if 5 < u < 9 and abs(w) < 5: folhas[x, y] = BRANCO[1 if (x + y) % 2 else 0]
        t.colar(capa); t.colar(folhas, None)
        if mao: t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def carimbo(ang):
    def item(t, m, v):
        c, l = polar(m, ang, 15), polar((0, 0), ang + 90, 1)
        t.colar(capsula(polar(m, ang, -3), polar(m, ang, 9), 3.4, 2.6, BEGE))
        t.colar(capsula((c[0] - l[0] * 9, c[1] - l[1] * 9), (c[0] + l[0] * 9, c[1] + l[1] * 9), 4.6, 4.6, ROXO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def megafone(ang):
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, -4), polar(m, ang, 15), 3, 8.5, BRANCO))
        b, l = polar(m, ang, 19), polar((0, 0), ang + 90, 1)
        t.colar(capsula((b[0] - l[0] * 8, b[1] - l[1] * 8), (b[0] + l[0] * 8, b[1] + l[1] * 8), 2.2, 2.2, ROXO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def garrafa(ang, tam=1.0):
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, 20 * tam), polar(m, ang, 22 * tam), 2.8 * tam, 2.6 * tam, PRETO))
        t.colar(capsula(polar(m, ang, 2 * tam), polar(m, ang, 16 * tam), 4.4 * tam, 4.4 * tam, ACO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def arco(cx, cy, raio, g0, g1, grosso, paleta):
    """Rastro em meia-lua do golpe, no sentido g0 -> g1."""
    def efeito(t, P, atras):
        if atras: return
        o = P((cx, cy))
        for k, c in enumerate(paleta):
            g = g0
            while abs(g - g1) > 1:
                f = (g - g0) / (g1 - g0)
                esp = grosso * math.sin(math.pi * min(1, f * 0.75 + 0.12)) * (1 - k * 0.32)
                for e in range(int(esp * 2)):
                    x, y = polar(o, g, raio - k * 0.8 - e / 2)
                    t.ponto(x, y, c)
                g += 0.9 if g1 > g0 else -0.9
    return efeito


def impacto(x, y, tam, paleta):
    """Estrela de pancada na ponta do golpe."""
    def efeito(t, P, atras):
        if atras: return
        ox, oy = P((x, y))
        for k, c in enumerate(paleta):
            r = tam * (1 - k * 0.3)
            for i in range(-int(r), int(r) + 1):
                for j in range(-int(r), int(r) + 1):
                    d, g = math.hypot(i, j), math.atan2(j, i)
                    if d <= r * (0.55 + 0.45 * abs(math.cos(g * 3 + 0.3)) ** 2): t.ponto(ox + i, oy + j, c)
    return efeito


def frente(desenhar_peca):
    """Transforma um desenho simples em efeito, na frente do corpo."""
    return lambda t, P, atras: None if atras else desenhar_peca(t, P)


def poeira(x, tam=5):
    return frente(lambda t, P: [t.colar(capsula(P((x + i * tam * 1.7, -tam * 0.4 - (i == 0) * 2)), P((x + i * tam * 1.7, -tam * 0.4)), tam * k, tam * k, BEGE))
                                for i, k in ((-1.4, 0.7), (1.4, 0.7), (-0.6, 1), (0.6, 1))])


def risco(x0, x1, ys, paleta):
    """Linhas de velocidade na horizontal."""
    return frente(lambda t, P: [t.ponto(*P((x, y + k)), paleta[(i + k) % 3]) for i, y in enumerate(ys) for x in range(x0 + i * 5 % 13, x1 - i * 7 % 11) for k in (0, 1)])


def aura(r, paleta, giro=0):
    """Raios em volta do corpo: o especial esta carregando."""
    def efeito(t, P, atras):
        if atras: return
        for i in range(18):
            g = i * 20 + giro
            for e in range(9 if i % 2 else 5):
                x, y = polar(P((0, -44)), g, r + e)
                for k in (0, 1): t.ponto(x + k, (y - P((0, -44))[1]) * 1.12 + P((0, -44))[1], paleta[min(2, e // 3)])
    return efeito


def anel(raio, y, grosso, paleta, metade):
    """Giro em volta do corpo. metade 1 = parte da frente, -1 = parte de tras."""
    def efeito(t, P, atras):
        if atras: return
        for k, c in enumerate(paleta):
            for g in range(0, 180):
                a = math.radians(g)
                for e in range(max(1, int(grosso * math.sin(a) * (1 - k * 0.3)) + 1)):
                    t.ponto(*P((math.cos(a) * (raio - k), y + metade * math.sin(a) * raio * 0.26 + e - grosso * (1 - k * 0.3) / 2)), c)
    return efeito


def livros_no_ar(*lista):
    return frente(lambda t, P: [livro(g, 0.95, c, mao=False)(t, P((x, y)), None) for x, y, g, c in lista])


def ondas(x, y, raios, paleta, abre=38):
    """Ondas de som saindo para a frente."""
    def efeito(t, P):
        for r in raios:
            for i in range(int(abre * 2 / 0.7)):
                for e, c in enumerate((0, 1, 2, 1, 0)): t.ponto(*polar(P((x, y)), 90 - abre + i * 0.7, r + e), paleta[c])
    return frente(efeito)


def jato(x0, x1, y, r, semente):
    """Jato de agua com respingos."""
    rnd = random.Random(semente)
    gotas = [(rnd.uniform(x0 + 15, x1 + 14), y + rnd.uniform(-2.4, 2.4) * r, rnd.uniform(1.2, 2.4)) for _ in range(12)]
    return frente(lambda t, P: [t.colar(capsula(P((x0, y)), P((x1, y + 3)), 2.4, r, AGUA)), t.colar(capsula(P((x0 + 6, y - 1)), P((x1 - 4, y)), 0.8, r * 0.4, [AGUA[2]] * 3), None)]
                  + [t.colar(capsula(P((a, b)), P((a, b)), c, c, AGUA)) for a, b, c in gotas])


def virar(im):
    """Espelha o quadro sem tirar o corpo do lugar."""
    novo = Image.new("RGBA", im.size)
    novo.paste(im.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (2 * CX - LARG + 1, 0))
    return novo


def juntar(*efeitos):
    return lambda t, P, atras: [e(t, P, atras=atras) for e in efeitos]


RASTRO = [cor("#f2a93b"), cor("#ffe07a"), cor("#fffbe6")]
RASTRO_ROSA = [cor("#d8404a"), cor("#ff9bb0"), cor("#fff0f3")]
RASTRO_ROXO = [cor("#5b38b0"), cor("#b79bff"), cor("#f7f2ff")]
RASTRO_AGUA = [cor("#2c6fc0"), cor("#8fd0ff"), cor("#f2fbff")]
RASTRO_SANGUE = [cor("#7d1030"), cor("#e03a5a"), cor("#ffd0d8")]
RASTRO_VERDE = [cor("#2f9e4f"), cor("#9be36a"), cor("#f6ffe0")]
RASTRO_PRATA = [cor("#7f93b8"), cor("#d3def2"), cor("#ffffff")]


# ---------------------------------------------------------------- golpes: 6 quadros, acerta no 3o ou 4o
def golpe_mochila(d):
    b = dict(humor="bravo", costas=False)
    return [d(quadril=(-4, -36), tronco=-6, mao_perto=(-20, -66), mao_longe=(18, -62), item=mochila_na_mao(-60), **b),
            d(quadril=(-7, -35), tronco=-14, mao_perto=(-20, -84), mao_longe=(12, -66), item=mochila_na_mao(-25), balanco=1, **b),
            d(quadril=(4, -35), tronco=10, pe_perto=(-18, -3), pe_longe=(22, -3), mao_perto=(20, -88), mao_longe=(4, -52), item=mochila_na_mao(35), balanco=2,
              efeito=arco(0, -52, 58, -30, 50, 9, RASTRO), **b),
            d(quadril=(12, -33), tronco=26, pe_perto=(-18, -3), pe_longe=(28, -3), mao_perto=(47, -50), mao_longe=(0, -46), item=mochila_na_mao(100), balanco=3,
              efeito=juntar(arco(4, -52, 72, 10, 112, 10, RASTRO)), **b),
            d(quadril=(12, -32), tronco=30, pe_perto=(-18, -3), pe_longe=(28, -3), mao_perto=(42, -34), mao_longe=(0, -44), item=mochila_na_mao(130), balanco=4, **b),
            d(quadril=(4, -36), tronco=12, pe_longe=(18, -3), mao_perto=(22, -40), item=mochila_na_mao(170), balanco=5, **b)]


def golpe_chute(d):
    b = dict(humor="bravo")
    return [d(quadril=(-2, -36), tronco=-4, pe_longe=(8, -3), mao_perto=(10, -58), mao_longe=(20, -62), **b),
            d(quadril=(0, -37), tronco=-12, pe_perto=(14, -26), pe_longe=(4, -3), pe_ang=(20, 0), mao_perto=(-8, -56), mao_longe=(18, -62), balanco=1, **b),
            d(quadril=(6, -38), tronco=-28, pe_perto=(42, -56), pe_longe=(2, -3), pe_ang=(-55, 0), mao_perto=(-20, -52), mao_longe=(10, -66), balanco=2,
              efeito=juntar(arco(6, -40, 50, 150, 66, 9, RASTRO), impacto(54, -64, 12, RASTRO)), **b),
            d(quadril=(6, -38), tronco=-30, pe_perto=(41, -60), pe_longe=(2, -3), pe_ang=(-60, 0), mao_perto=(-22, -50), mao_longe=(8, -66), balanco=3,
              efeito=impacto(53, -68, 8, RASTRO), **b),
            d(quadril=(2, -37), tronco=-14, pe_perto=(20, -30), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(-6, -54), mao_longe=(18, -62), balanco=4, **b),
            d(balanco=5, **b)]


def golpe_com(item, rastro):
    """Golpe rapido com um objeto na mao: item(angulo) desenha o objeto."""
    def golpe(d):
        b = dict(humor="bravo")
        return [d(quadril=(-3, -36), tronco=0, mao_perto=(-10, -52), mao_longe=(22, -60), item=item(-40), **b),
                d(quadril=(-6, -35), tronco=-10, mao_perto=(-22, -62), mao_longe=(22, -62), item=item(-60), balanco=1, **b),
                d(quadril=(10, -34), tronco=20, pe_perto=(-18, -3), pe_longe=(26, -3), mao_perto=(45, -64), mao_longe=(2, -50), item=item(90), balanco=2,
                  efeito=juntar(arco(6, -54, 60, -35, 88, 10, rastro), impacto(64, -64, 9, rastro)), **b),
                d(quadril=(11, -34), tronco=22, pe_perto=(-18, -3), pe_longe=(27, -3), mao_perto=(46, -60), mao_longe=(2, -48), item=item(95), balanco=3,
                  efeito=impacto(65, -60, 6, rastro), **b),
                d(quadril=(8, -35), tronco=16, pe_longe=(23, -3), mao_perto=(36, -48), mao_longe=(6, -50), item=item(110), balanco=4, **b),
                d(quadril=(2, -37), tronco=8, mao_perto=(18, -50), item=item(60), balanco=5, **b)]
    return golpe


def golpe_soco(d):
    b = dict(humor="bravo")
    return [d(quadril=(-3, -35), tronco=-2, mao_perto=(-12, -50), mao_longe=(24, -62), **b),
            d(quadril=(-7, -33), tronco=-10, mao_perto=(-22, -50), mao_longe=(20, -62), balanco=1, **b),
            d(quadril=(12, -33), tronco=26, pe_perto=(-20, -3), pe_longe=(28, -3), mao_perto=(50, -58), mao_longe=(0, -52), balanco=2,
              efeito=impacto(60, -58, 14, RASTRO), **b),
            d(quadril=(13, -33), tronco=27, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(51, -58), mao_longe=(0, -52), balanco=3,
              efeito=impacto(62, -58, 9, RASTRO), **b),
            d(quadril=(9, -34), tronco=18, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(38, -56), mao_longe=(6, -54), balanco=4, **b),
            d(quadril=(2, -36), tronco=8, mao_perto=(20, -56), balanco=5, **b)]


# ---------------------------------------------------------------- golpes fortes: 6 quadros, acertam no 4o
def forte_mochila(d):
    b = dict(humor="bravo", costas=False)
    fim = dict(quadril=(12, -29), tronco=38, cabeca=18, pe_perto=(-20, -3), pe_longe=(30, -3), mao_perto=(45, -34), mao_longe=(39, -38), item=mochila_na_mao(128))
    return [d(quadril=(-4, -34), tronco=-8, mao_perto=(-20, -62), mao_longe=(10, -58), item=mochila_na_mao(-60), **b),
            d(quadril=(-5, -35), tronco=-14, mao_perto=(-14, -86), mao_longe=(2, -88), item=mochila_na_mao(-18), balanco=1, **b),
            d(quadril=(0, -42), tronco=-4, pe_perto=(-14, -9), pe_longe=(15, -12), pe_ang=(25, 0), mao_perto=(6, -93), mao_longe=(12, -91), item=mochila_na_mao(14), balanco=2, **b),
            d(**fim, balanco=3, efeito=juntar(arco(4, -48, 74, -5, 118, 12, RASTRO), impacto(60, -9, 16, RASTRO), poeira(60, 6)), **b),
            d(**fim, balanco=4, efeito=poeira(62, 8), **b),
            d(quadril=(4, -35), tronco=14, pe_longe=(18, -3), mao_perto=(20, -38), item=mochila_na_mao(165), balanco=5, **b)]


def forte_voadora(d):
    b = dict(humor="bravo")
    ar = dict(quadril=(8, -52), tronco=-34, cabeca=-6, pe_perto=(46, -50), pe_longe=(8, -30), pe_ang=(-12, 30), mao_perto=(-24, -64), mao_longe=(4, -84))
    return [d(quadril=(-3, -32), tronco=10, mao_perto=(-12, -44), mao_longe=(18, -50), **b),
            d(quadril=(-4, -28), tronco=20, mao_perto=(-22, -44), mao_longe=(20, -40), balanco=1, efeito=poeira(-12, 4), **b),
            d(quadril=(2, -48), tronco=-6, pe_perto=(16, -30), pe_longe=(-8, -20), pe_ang=(0, 40), mao_perto=(-12, -62), mao_longe=(18, -74), balanco=2, **b),
            d(**ar, balanco=3, efeito=juntar(risco(-46, -16, (-58, -44, -34), RASTRO), impacto(56, -51, 16, RASTRO)), **b),
            d(**ar, balanco=4, efeito=impacto(57, -51, 10, RASTRO), **b),
            d(quadril=(4, -33), tronco=12, mao_perto=(-2, -42), mao_longe=(24, -50), balanco=5, efeito=poeira(4, 4), **b)]


def forte_com(item, rastro):
    """Golpe forte de cima para baixo com um objeto grande."""
    def forte(d):
        b = dict(humor="bravo")
        fim = dict(quadril=(11, -30), tronco=34, cabeca=16, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(47, -42), mao_longe=(41, -46), item=item(112))
        return [d(quadril=(-3, -35), tronco=-4, mao_perto=(-14, -58), mao_longe=(12, -56), item=item(-50), **b),
                d(quadril=(-5, -35), tronco=-14, mao_perto=(-14, -86), mao_longe=(0, -88), item=item(-20), balanco=1, **b),
                d(quadril=(0, -41), tronco=-2, pe_perto=(-14, -8), pe_longe=(15, -10), pe_ang=(25, 0), mao_perto=(8, -92), mao_longe=(14, -90), item=item(12), balanco=2, **b),
                d(**fim, balanco=3, efeito=juntar(arco(4, -50, 72, -5, 104, 12, rastro), impacto(66, -30, 16, rastro)), **b),
                d(**fim, balanco=4, efeito=impacto(68, -28, 9, rastro), **b),
                d(quadril=(4, -36), tronco=12, pe_longe=(18, -3), mao_perto=(24, -42), item=item(130), balanco=5, **b)]
    return forte


def forte_gancho(d):
    b = dict(humor="bravo")
    alto = dict(quadril=(10, -46), tronco=-6, cabeca=-10, pe_perto=(-4, -12), pe_longe=(17, -8), pe_ang=(30, 10), mao_perto=(29, -94), mao_longe=(-4, -50))
    return [d(quadril=(-2, -33), tronco=6, mao_perto=(-10, -44), mao_longe=(22, -60), **b),
            d(quadril=(0, -27), tronco=22, mao_perto=(-8, -28), mao_longe=(28, -50), balanco=1, **b),
            d(quadril=(6, -29), tronco=20, pe_longe=(20, -3), mao_perto=(20, -26), mao_longe=(26, -52), balanco=2, efeito=poeira(-10, 4), **b),
            d(**alto, balanco=3, efeito=juntar(arco(6, -58, 46, 140, 28, 11, RASTRO), impacto(34, -100, 16, RASTRO)), **b),
            d(**alto, balanco=4, efeito=impacto(34, -104, 10, RASTRO), **b),
            d(quadril=(3, -34), tronco=8, mao_perto=(18, -58), balanco=5, efeito=poeira(4, 4), **b)]


# ---------------------------------------------------------------- especiais: 8 quadros, acertam no 5o
def carga(d, paleta, **pose):
    """Os dois primeiros quadros de todo especial."""
    p = {**dict(quadril=(-2, -33), tronco=2, mao_perto=(4, -52), mao_longe=(16, -54), humor="bravo"), **pose}
    return [d(**p, fundo=aura(44, paleta)), d(**p, balanco=1, fundo=aura(52, paleta, 10))]


def especial_furacao(d):
    b = dict(humor="bravo", costas=False)
    def giro(k, raio, grosso, ao_contrario=False, bate=0):
        fim = [anel(raio, -50, grosso, RASTRO, 1), anel(raio * 0.8, -30, grosso * 0.6, RASTRO, 1)]
        if bate: fim += [impacto(raio - 4, -50, bate, RASTRO)]
        im = lambda f: d(quadril=(0, -38), tronco=4, pe_perto=(-8, -3), pe_longe=(9, -5), pe_ang=(0, 20), mao_perto=(24, -58), mao_longe=(-20, -60), item=mochila_na_mao(92),
                         balanco=k * 2, fundo=juntar(anel(raio, -50, grosso, RASTRO, -1), anel(raio * 0.8, -30, grosso * 0.6, RASTRO, -1)), efeito=f, **b)
        return virar(im(juntar(*fim[:2]))) if ao_contrario else im(juntar(*fim))
    return carga(d, RASTRO, mao_perto=(-16, -50), item=mochila_na_mao(-110), costas=False) + [
        giro(1, 56, 5, True), giro(2, 72, 7), giro(3, 88, 9, bate=17), giro(4, 90, 8, True), giro(5, 74, 5),
        d(quadril=(0, -35), tronco=12, cabeca=10, mao_perto=(18, -36), item=mochila_na_mao(170), costas=False)]


# ---- Gabz: livro, trombada de quadril e coracoes-morcego
def palma(t, m, v):
    """Mao aberta, com os dedos para cima."""
    pele = v["pele"]
    peca = capsula(m, (m[0], m[1] - 2), 3.6, 3.4, pele)
    for i in range(4): capsula((m[0] - 2.7 + i * 1.8, m[1] - 4), (m[0] - 3.1 + i * 2.1, m[1] - 9 - (i in (1, 2)) * 1.4), 0.9, 0.8, pele, peca)
    capsula((m[0] - 3, m[1]), (m[0] - 5.4, m[1] - 3), 1, 0.9, pele, peca)
    t.colar(peca)
    for i in range(3):
        for k in range(4): t.ponto(m[0] - 1.9 + i * 1.95, m[1] - 5 - k, pele[0])


def coracao(x, y, r, paleta=RASTRO_SANGUE):
    def efeito(t, P):
        ox, oy = P((x, y)); peca = {}
        for i in range(-int(r * 1.5), int(r * 1.5) + 1):
            for j in range(-int(r * 1.5), int(r * 1.5) + 1):
                a, b = i / r, -j / r + 0.15
                if (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0: peca[round(ox + i), round(oy + j)] = paleta[2 if i < -r * 0.25 and j < -r * 0.3 else 1 if j < r * 0.45 else 0]
        t.colar(peca)
    return frente(efeito)


def morcego(x, y, r, asa=0, morde=False):
    """Coracao com asas de morcego e presas. asa: 1 = para cima, -1 = para baixo."""
    def asas(t, P):
        ox, oy = P((x, y)); peca = {}
        for lado in (-1, 1):
            for k in range(int(r * 2.1)):
                alto = r * (1.15 - k / (r * 2.6)) - (k % 5 == 4) * 1.6
                topo = oy - asa * k * 0.45 - r * 0.35
                for e in range(max(1, int(alto))): peca[round(ox + lado * (r * 0.7 + k)), round(topo + e)] = cor("#3a1230") if e else cor("#6e2a5c")
        t.colar(peca)
    def presas(t, P):
        ox, oy = P((x, y))
        for lado in (-1, 1):
            t.ponto(ox + lado * 2, oy - r * 0.25, BRANCO[2]); t.ponto(ox + lado * 3, oy - r * 0.25, BRANCO[2])
            for k in range(3 if morde else 2): t.ponto(ox + lado * 2, oy + r * 0.25 + k, BRANCO[2])
    return juntar(frente(asas), coracao(x, y, r), frente(presas))


def dentada(x, y, r, abre):
    """Duas fileiras de dentes que se fecham no lugar da mordida. abre = distancia entre elas."""
    def dentes(t, P):
        ox, oy = P((x, y))
        for lado in (-1, 1):
            peca = {}
            for i in range(-r, r + 1):
                arco = (1 - (i / (r + 1)) ** 2) * r * 0.5
                presa = 7 if abs(abs(i) - r * 0.55) < 1.6 else 5 if abs(abs(i) - r * 0.55) < 2.6 else 2 + (i % 3 == 0)
                for k in range(-2, presa): peca[round(ox + i), round(oy + lado * (abre + arco * 0.6 - k + 3))] = VERMELHO[1] if k < 0 else BRANCO[2] if k < presa - 1 else BRANCO[1]
            t.colar(peca)
    return frente(dentes)


def gotas(semente, n, x, y):
    rnd = random.Random(semente)
    pos = [(x + rnd.uniform(-12, 12), y + rnd.uniform(-4, 24), rnd.uniform(0.9, 1.7)) for _ in range(n)]
    return frente(lambda t, P: [t.colar(capsula(P((a, b - r)), P((a, b + r)), r * 0.6, r, tons("#7d1030", "#c42a48", "#ff8fa0"))) for a, b, r in pos])


def espera_gabz(d):
    """Balanca de leve o quadril, com a mao aberta em frente ao rosto."""
    q = []
    for i in range(8):
        s = math.sin(2 * math.pi * i / 8)
        q.append(d(quadril=(s * 2.6, -36.6 + abs(s) * 0.7), tronco=3 - s * 4, cabeca=2 + s * 2, mao_perto=(19 + s, -78 + abs(s)), mao_longe=(20 + s * 2, -42), item=palma, balanco=2 * math.pi * i / 8))
    return q


def risada(d):
    """Comemora rindo: cabeca para tras, mao na barriga e os ombros pulando."""
    q = []
    for i in range(6):
        s = abs(math.sin(math.pi * i / 3))
        q.append(d(quadril=(-1, -36 + s * 1.4), tronco=-5 + s * 5, cabeca=-12 + s * 8, mao_perto=(11, -50 + s * 2), mao_longe=(18, -46 + s * 2), humor="riso", balanco=i))
    return q


def forte_quadrilada(d):
    """Vira de costas e da uma trombada de quadril na altura da barriga."""
    b = dict(humor="bravo")
    bate = dict(quadril=(-22, -45), tronco=42, cabeca=6, pe_perto=(4, -9), pe_longe=(14, -13), pe_ang=(30, 20), mao_perto=(14, -60), mao_longe=(20, -66))
    return [d(quadril=(-3, -33), tronco=10, mao_perto=(-6, -48), mao_longe=(22, -56), **b),
            virar(d(quadril=(6, -31), tronco=16, mao_perto=(18, -44), mao_longe=(24, -52), balanco=1)),
            virar(d(quadril=(-6, -42), tronco=28, pe_perto=(2, -10), pe_longe=(14, -8), pe_ang=(30, 10), mao_perto=(16, -56), mao_longe=(22, -62), balanco=2, efeito=poeira(8, 4))),
            virar(d(**bate, balanco=3, efeito=juntar(risco(-26, 6, (-60, -44, -30), RASTRO), impacto(-38, -54, 17, RASTRO)))),
            virar(d(**bate, balanco=4, efeito=impacto(-38, -56, 10, RASTRO))),
            d(quadril=(1, -36), tronco=6, mao_perto=(17, -70), mao_longe=(16, -50), balanco=5, efeito=poeira(4, 4))]


def especial_beixus(d):
    """Segura o outro pela camisa, manda um beijinho no ar e da tres mordidas de vampiro no ombro."""
    b = dict(humor="bravo")
    segura = dict(quadril=(5, -34), tronco=12, pe_perto=(-15, -3), pe_longe=(20, -3), mao_perto=(38, -58), mao_longe=(36, -64))
    morde = lambda x, tronco, cabeca, **m: d(**{**segura, "quadril": (x, -32), "tronco": tronco, "cabeca": cabeca, "mao_perto": (38, -48), "mao_longe": (38, -54)}, humor="mordida", **m)
    return [d(quadril=(-2, -34), tronco=2, mao_perto=(12, -58), mao_longe=(18, -62), fundo=aura(44, RASTRO_SANGUE), **b),
            d(quadril=(3, -35), tronco=10, pe_perto=(-13, -3), pe_longe=(19, -5), mao_perto=(32, -62), mao_longe=(34, -68), balanco=1, fundo=aura(52, RASTRO_SANGUE, 10), **b),
            d(**segura, balanco=2, efeito=juntar(coracao(34, -86, 5), morcego(-30, -98, 5, -1))),
            morde(0, -4, -14, balanco=3, efeito=juntar(coracao(48, -98, 4), morcego(-34, -106, 6, 1), dentada(56, -60, 10, 9))),
            morde(12, 32, 20, balanco=4, efeito=juntar(morcego(-28, -110, 6, -1), impacto(56, -58, 12, RASTRO_SANGUE), dentada(56, -58, 10, 1), gotas(1, 4, 56, -52))),
            morde(8, 24, 12, balanco=5, efeito=juntar(morcego(-24, -106, 6, 1), impacto(56, -55, 12, RASTRO_SANGUE), dentada(56, -55, 10, 4), gotas(2, 6, 56, -50))),
            morde(13, 36, 24, balanco=6, efeito=juntar(morcego(-20, -110, 6, -1), impacto(57, -57, 15, RASTRO_SANGUE), dentada(57, -57, 11, 1), gotas(3, 9, 57, -50))),
            d(quadril=(0, -36), tronco=2, mao_perto=(19, -73), mao_longe=(14, -46), balanco=7, efeito=juntar(morcego(-14, -114, 6, 1), coracao(38, -92, 4)))]


# ---- Carol: espada de esgrima, que no especial vira arco e flecha
OURO = tons("#b9791c", "#f2b93b", "#fff0a8")


def lamina(t, a, b, luz=False):
    """Lamina fina, com brilho em cima. luz: brilhando em dourado."""
    t.colar(capsula(a, b, 1.5, 0.7, OURO if luz else ACO))
    t.colar(capsula((a[0], a[1] - 0.6), (b[0], b[1] - 0.3), 0.5, 0.4, [OURO[2]] * 3 if luz else [BRANCO[2]] * 3), None)


def espada(ang, luz=False):
    def item(t, m, v):
        guarda, l = polar(m, ang, 4), polar((0, 0), ang + 90, 1)
        t.colar(capsula(polar(m, ang, -6), polar(m, ang, 3), 1.4, 1.4, VINHO))
        lamina(t, guarda, polar(m, ang, 41), luz)
        t.colar(capsula((guarda[0] - l[0] * 3.6, guarda[1] - l[1] * 3.6), (guarda[0] + l[0] * 3.6, guarda[1] + l[1] * 3.6), 1.7, 1.7, OURO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def brilho(x, y, r, paleta=None):
    """Estrela de quatro pontas."""
    def efeito(t, P):
        ox, oy = P((x, y))
        for k, c in enumerate(paleta or OURO):
            tam = r * (1 - k * 0.3)
            for i in range(-int(tam), int(tam) + 1):
                for j in range(-int(tam), int(tam) + 1):
                    if abs(i) ** 0.6 + abs(j) ** 0.6 <= tam ** 0.6: t.ponto(ox + i, oy + j, c)
    return frente(efeito)


def estocadas(ys, x0=44, x1=84):
    """Varias laminas ao mesmo tempo, como se a espada estivesse em todo lugar."""
    def efeito(t, P):
        for i, (y, dy) in enumerate(ys):
            a, b = P((x0 + i * 7 % 10, y)), P((x1 - i * 5 % 9, y + dy))
            for k in range(41):
                x, w = a[0] + (b[0] - a[0]) * k / 40, a[1] + (b[1] - a[1]) * k / 40
                t.ponto(x, w, RASTRO_PRATA[2 if k > 26 else 1]); t.ponto(x, w + 1, RASTRO_PRATA[1 if k > 26 else 0])
    return frente(efeito)


def arco_de_luz(x, y, corda, raio=25):
    """Arco dourado na mao da frente. corda = ate onde a corda esta puxada, ou None para solta."""
    def efeito(t, P):
        ox, oy = P((x, y)); peca = {}
        curva = lambda g: (ox - 11 + math.cos(math.radians(g)) * 13, oy + math.sin(math.radians(g)) * raio)
        for g in range(-84, 84, 4): capsula(curva(g), curva(g + 4), 1.7 - abs(g) / 90, 1.7 - abs(g) / 90, OURO, peca)
        t.colar(peca)
        meio = P((corda, y)) if corda is not None else (ox - 10, oy)
        for ponta in (curva(-84), curva(84)):
            for k in range(31): t.ponto(ponta[0] + (meio[0] - ponta[0]) * k / 30, ponta[1] + (meio[1] - ponta[1]) * k / 30, OURO[2])
    return frente(efeito)


def flecha(x0, x1, y):
    def efeito(t, P):
        a, b = P((x0, y)), P((x1, y))
        lamina(t, a, (b[0] - 6, b[1]), True)
        for lado in (-1, 1): t.colar(capsula((a[0] + 1, a[1]), (a[0] - 4, a[1] + lado * 3), 1.1, 0.8, OURO))
        t.colar({(round(b[0] - k), round(b[1] + j)): OURO[2 if j < 0 else 1] for k in range(9) for j in range(-(k // 2), k // 2 + 1)})
    return frente(efeito)


def espera_carol(d):
    """Corpo ereto, punho no quadril e o outro braco solto, respirando devagar."""
    q = []
    for i in range(8):
        s = math.sin(2 * math.pi * i / 8)
        q.append(d(quadril=(2, -37.2 + s * 0.5), tronco=-3 - s * 1.2, cabeca=4 + s, pe_perto=(-8, -3), pe_longe=(9, -3), mao_perto=(-8, -43 + s * 0.8), mao_longe=(17, -36 + s * 1.2), balanco=2 * math.pi * i / 8))
    return q


def golpe_estocadas(d):
    """Staccato: uma chuva de estocadas, do 3o ao 7o quadro. A ultima e a mais forte."""
    b = dict(humor="bravo")
    firme = dict(pe_perto=(-20, -3), pe_longe=(28, -3), mao_longe=(-14, -66))
    fura = lambda x, tronco, mao, ang, k, *ef: d(quadril=(x, -33), tronco=tronco, mao_perto=mao, item=espada(ang), balanco=k, efeito=juntar(*ef), **firme, **b)
    P = RASTRO_PRATA
    return [d(quadril=(-3, -35), tronco=-2, mao_perto=(2, -62), mao_longe=(-14, -74), item=espada(76), **b),
            d(quadril=(-6, -33), tronco=-9, mao_perto=(-14, -62), mao_longe=(-20, -72), item=espada(88), balanco=1, efeito=brilho(26, -63, 6, P), **b),
            fura(10, 16, (44, -70), 84, 2, estocadas(((-80, 4), (-56, -2), (-46, 3))), impacto(86, -68, 8, P)),
            fura(7, 12, (37, -56), 99, 3, estocadas(((-86, 6), (-74, 2), (-66, 5), (-44, -2))), impacto(78, -48, 8, P), impacto(84, -78, 5, P)),
            fura(11, 18, (46, -72), 82, 4, estocadas(((-84, 2), (-60, 4), (-52, -3), (-40, 2))), impacto(87, -76, 8, P), impacto(80, -52, 6, P)),
            fura(8, 13, (39, -60), 94, 5, estocadas(((-88, 3), (-80, 5), (-70, 2), (-50, -4), (-42, 3))), impacto(82, -60, 9, P), impacto(86, -80, 6, P)),
            fura(16, 24, (52, -64), 90, 6, risco(-34, 14, (-78, -60, -44), RASTRO), estocadas(((-72, 4), (-58, -3)), 50, 96), impacto(94, -64, 19, RASTRO), brilho(94, -64, 13, P)),
            d(quadril=(4, -36), tronco=9, mao_perto=(24, -52), mao_longe=(-6, -62), item=espada(70), balanco=7, **b)]


def forte_ricochete(d):
    """Ricochete: recua, salta por cima do outro com a espada para o ceu e bate duas vezes na descida.
    A subida e a volta para tras do outro quem faz e o jogo (golpe com salto, em lutador.js)."""
    b = dict(humor="bravo")
    P = RASTRO_PRATA
    agacha = dict(quadril=(-7, -23), tronco=20, cabeca=6, pe_perto=(-20, -3), pe_longe=(11, -3), mao_perto=(-22, -36), mao_longe=(12, -34))
    no_ar = dict(pe_perto=(-15, -13), pe_longe=(10, -20), pe_ang=(45, 15))
    return [d(quadril=(-5, -30), tronco=8, pe_perto=(-18, -3), pe_longe=(12, -3), mao_perto=(-14, -46), mao_longe=(16, -44), item=espada(-118), **b),
            d(**agacha, item=espada(-104), balanco=1, efeito=poeira(8, 4), **b),
            d(quadril=(-2, -44), tronco=16, cabeca=-4, pe_perto=(-20, -6), pe_longe=(-6, -12), pe_ang=(55, 40), mao_perto=(16, -82), mao_longe=(14, -40), item=espada(24), balanco=2, efeito=risco(-30, 0, (-30, -20, -8), P), **b),
            d(quadril=(0, -42), tronco=-4, cabeca=-10, **no_ar, mao_perto=(6, -95), mao_longe=(-14, -48), item=espada(4), balanco=3, efeito=brilho(9, -134, 13, P), **b),
            d(quadril=(0, -43), tronco=-12, cabeca=-4, **no_ar, mao_perto=(-8, -92), mao_longe=(-16, -58), item=espada(-24), balanco=4, efeito=brilho(-22, -128, 8, P), **b),
            d(quadril=(2, -41), tronco=28, cabeca=16, **no_ar, mao_perto=(35, -46), mao_longe=(-14, -58), item=espada(134), balanco=5, efeito=juntar(arco(2, -52, 72, 0, 138, 11, P), impacto(50, -22, 14, RASTRO)), **b),
            d(quadril=(10, -28), tronco=32, cabeca=12, pe_perto=(-20, -3), pe_longe=(28, -3), mao_perto=(44, -32), mao_longe=(-10, -46), item=espada(98), balanco=6,
              efeito=juntar(arco(4, -46, 78, 24, 118, 12, P), impacto(80, -30, 18, RASTRO), brilho(80, -30, 12, P), poeira(-6, 5)), **b),
            d(quadril=(4, -34), tronco=12, pe_longe=(18, -3), mao_perto=(24, -44), mao_longe=(-8, -46), item=espada(118), balanco=7, **b)]


def bola_de_luz(x, y, r):
    """Bola de luz dourada que junta forca na ponta do arco."""
    def efeito(t, P):
        ox, oy = P((x, y))
        for i in range(-r, r + 1):
            for j in range(-r, r + 1):
                d = math.hypot(i, j) / r
                if d > 1: continue
                if d > 0.86: t.ponto(ox + i, oy + j, cor("#ffe9a0"))
                elif d > 0.72 or (i + j) % 2 == 0 and d > 0.42: t.ponto(ox + i, oy + j, cor("#f0a232"))
                elif (i + j) % 2 == 0: t.ponto(ox + i, oy + j, cor("#ffd878"))
    return frente(efeito)


def especial_flecha(d):
    """A espada vira uma flecha, brilha enquanto o arco puxa e dispara. O feixe e desenhado pelo jogo."""
    b = dict(humor="bravo")
    mira = dict(quadril=(-2, -35), tronco=-3, cabeca=3, pe_perto=(-18, -3), pe_longe=(18, -3), mao_longe=(36, -68))
    pose = dict(quadril=(0, -36), tronco=0, mao_perto=(17, -62), mao_longe=(-10, -44))
    return [d(**pose, item=espada(0), fundo=aura(44, RASTRO), **b),
            d(**pose, item=espada(0, True), balanco=1, fundo=aura(52, RASTRO, 10), efeito=brilho(17, -104, 10), **b),
            d(**{**mira, "mao_longe": (33, -68)}, mao_perto=(16, -68), balanco=2, fundo=aura(50, RASTRO, 5), efeito=juntar(flecha(14, 58, -68), arco_de_luz(33, -68, 14), bola_de_luz(36, -68, 17), brilho(36, -68, 21)), **b),
            d(**mira, mao_perto=(-4, -69), balanco=3, fundo=aura(56, RASTRO, 14), efeito=juntar(arco_de_luz(36, -68, -3, 23), flecha(-3, 52, -68), bola_de_luz(42, -68, 24), brilho(42, -68, 32), brilho(12, -98, 5), brilho(20, -36, 4)), **b),
            d(**mira, mao_perto=(-13, -70), balanco=4, efeito=juntar(arco_de_luz(36, -68, None, 27), impacto(48, -68, 23, OURO), brilho(48, -68, 26)), **b),
            d(**mira, mao_perto=(-14, -68), balanco=5, efeito=juntar(arco_de_luz(36, -68, None, 26), impacto(46, -68, 11, OURO)), **b),
            d(**mira, mao_perto=(-13, -66), balanco=6, efeito=juntar(arco_de_luz(36, -68, None, 26), brilho(48, -68, 7)), **b),
            d(quadril=(0, -36), tronco=3, mao_perto=(16, -48), mao_longe=(22, -56), item=espada(64, True), balanco=7)]


# ---- Kevyn: punho de sombra e a forma toda preta, com os olhos acesos
RASTRO_SOMBRA = [cor("#1a1823"), cor("#6f6d80"), cor("#f4f4fa")]


def baforada(t, *bolas):
    """Fumaca preta e espessa: (x, y, raio) de cada bola, com um contorno so."""
    peca = {}
    for i, (x, y, r) in enumerate(bolas):
        for dx, dy, k in ((0, 0, 1), (0.8, -0.35, 0.55), (-0.75, 0.3, 0.6), (0.15, -0.95, 0.42)):
            c = (x + dx * r * (-1) ** i, y + dy * r)
            capsula(c, c, r * k, r * k, [FUMO[0], FUMO[0], FUMO[1]], peca)
    t.colar(peca, NEVOA)


def sombra_solta(semente, n, x0, x1, y0, y1, r=5):
    """Tufos de fumaca preta espalhados."""
    rnd = random.Random(semente)
    bolas = [(rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(r * 0.45, r)) for _ in range(n)]
    return frente(lambda t, P: baforada(t, *[(*P((x, y)), k) for x, y, k in bolas]))


def punho_de_sombra(ang, tam, semente=0):
    """A fumaca cobre o braco e vira um punho gigante depois da mao."""
    def item(t, m, v):
        rnd = random.Random(semente)
        fora = lambda c, along, lado: polar(polar(c, ang, along * tam), ang + 90, lado * tam)
        baforada(t, *[(*fora(m, k * 4 - 13, rnd.uniform(-3, 3)), (4.5 + k * 0.7) * tam) for k in range(1, 5)])      # do braco ate o pulso
        c = fora(m, 17, 0)
        peca = {}
        for ao_longo, lado, r in ((0, -4, 12), (0, 4, 12), (-5, 0, 11)): capsula(fora(c, ao_longo, lado), fora(c, ao_longo, lado), r * tam, r * tam, FUMO, peca)
        t.colar(peca, NEVOA)
        for lado in (-11.5, -4, 3.5, 11): t.colar(capsula(fora(c, 9, lado), fora(c, 1, lado), 4.3 * tam, 4 * tam, FUMO), NEVOA)      # os quatro dedos fechados
        t.colar(capsula(fora(c, -4, 9), fora(c, -5, -5), 4 * tam, 3.6 * tam, FUMO), NEVOA)      # o polegar por cima
        for lado in (-11.5, -4, 3.5, 11): t.ponto(*fora(c, 11.5, lado), RASTRO_SOMBRA[2])
        for _ in range(5):
            x, y = fora(c, rnd.uniform(-14, 10), rnd.choice((-1, 1)) * rnd.uniform(15, 20))
            baforada(t, (x, y, rnd.uniform(1.6, 3.4) * tam))
    return item


def escurecer(im, nivel, semente=0):
    """A sombra sobe dos pes a cabeca (nivel de 0 a 1) e deixa so os olhos acesos."""
    im, rnd = im.copy(), random.Random(semente)
    px, velho = im.load(), im.copy().load()
    limite = CHAO - 100 * nivel
    vazio = lambda x, y: not (0 <= x < LARG and 0 <= y < ALT) or velho[x, y][3] == 0
    for y in range(ALT):
        for x in range(LARG):
            if vazio(x, y) or velho[x, y] in (OLHO_ACESO, NEVOA, *FUMO) or y < limite + math.sin(x * 0.7) * 3: continue
            beira = any(vazio(*q) for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
            px[x, y] = (NEVOA if rnd.random() < 0.8 else RASTRO_SOMBRA[2]) if beira and y < CHAO - 1 else FUMO[0]
    return im


def forte_sombra(d):
    """Os olhos acendem, a fumaca sobe pelo braco e vira um punho enorme la em cima, que desaba. 7 quadros, acerta no 5o."""
    a = dict(humor="aceso")
    ergue = dict(quadril=(-3, -36), tronco=-8, pe_perto=(-16, -3), pe_longe=(14, -3), mao_longe=(20, -60))
    fim = dict(quadril=(12, -29), tronco=36, cabeca=12, pe_perto=(-20, -3), pe_longe=(30, -3), mao_perto=(45, -40), mao_longe=(4, -40))
    return [d(quadril=(-3, -34), tronco=-2, mao_perto=(-14, -48), mao_longe=(22, -60), efeito=sombra_solta(1, 5, -24, -4, -62, -40, 4), **a),
            d(**ergue, mao_perto=(-25, -78), item=punho_de_sombra(-6, 0.75, 1), balanco=1, **a),
            d(**ergue, mao_perto=(-25, -82), item=punho_de_sombra(12, 1.2, 2), balanco=2, **a),
            d(**{**ergue, "tronco": -11}, mao_perto=(-28, -82), item=punho_de_sombra(6, 1.3, 3), balanco=3, **a),
            d(**fim, item=punho_de_sombra(118, 1.3, 4), balanco=4, efeito=juntar(arco(4, -52, 78, -8, 96, 13, RASTRO_SOMBRA), impacto(74, -14, 20, RASTRO_SOMBRA), poeira(72, 6)), **a),
            d(**fim, item=punho_de_sombra(118, 1.15, 5), balanco=5, efeito=juntar(sombra_solta(5, 7, 46, 104, -26, -6, 6), poeira(74, 7)), **a),
            d(quadril=(4, -35), tronco=14, pe_longe=(20, -3), mao_perto=(24, -44), balanco=6, efeito=sombra_solta(6, 6, 14, 70, -58, -14, 4), humor="bravo")]


def especial_apagao(d):
    """Abaixa a cabeca, a sombra toma o corpo, abre os bracos e solta a onda. 11 quadros, solta no 6o."""
    a = dict(humor="aceso")
    curva = dict(quadril=(-1, -34), tronco=20, cabeca=26, mao_perto=(8, -34), mao_longe=(20, -36))
    abre = dict(quadril=(2, -35), tronco=-8, pe_perto=(-17, -3), pe_longe=(19, -3), mao_perto=(-24, -76), mao_longe=(33, -84))
    def fumo(semente, n=7, r=8):
        rnd = random.Random(semente)
        bolas = [(rnd.uniform(-24, 24), rnd.uniform(-98, -6), rnd.uniform(r * 0.5, r)) for _ in range(n)]
        return lambda t, P, atras: baforada(t, *[(*P((x, y)), k) for x, y, k in bolas])
    lanca = lambda k, *ef: escurecer(d(**{**abre, "quadril": (6, -34), "tronco": 6, "mao_perto": (-20, -70 + k), "mao_longe": (40, -72 + k)}, balanco=k, fundo=fumo(20 + k, 9, 9), efeito=juntar(*ef), **a), 1.2, k)
    return [d(**curva, fundo=fumo(1, 3, 5)),
            escurecer(d(**curva, balanco=1, fundo=fumo(2, 6, 7), **a), 0.45),
            escurecer(d(**{**curva, "tronco": 12, "cabeca": 12}, balanco=2, fundo=fumo(3, 9, 8), **a), 1.2, 2),
            escurecer(d(quadril=(0, -35), tronco=0, mao_perto=(-8, -56), mao_longe=(28, -62), balanco=3, fundo=fumo(4, 9, 9), **a), 1.2, 3),
            escurecer(d(**abre, balanco=4, fundo=fumo(5, 11, 10), **a), 1.2, 4),
            lanca(5, impacto(44, -52, 24, RASTRO_SOMBRA), sombra_solta(7, 6, 24, 60, -100, -10, 9)),
            lanca(6, sombra_solta(8, 6, 26, 74, -96, -8, 7)), lanca(7, sombra_solta(9, 4, 30, 70, -80, -8, 5)), lanca(8),
            escurecer(d(quadril=(1, -36), tronco=5, mao_perto=(6, -50), mao_longe=(26, -58), balanco=9, fundo=fumo(10, 5, 6), **a), 0.5, 9),
            d(balanco=10, efeito=sombra_solta(11, 4, -18, 22, -20, -4, 4))]


def onda_de_sombra(t, k):
    """A onda do Apagao: uma parede de fumaca que se curva para a frente. k = quadro, de 0 a 3."""
    rnd, peca = random.Random(40 + k), {}
    crista = [(24 + 50 * s ** 1.7 + math.sin(s * 9 + k * 1.6) * 3, 98 - 84 * s, 23 - 9 * s) for s in [i / 13 for i in range(14)]]
    crista += [(84, 20 + (k % 2) * 2, 11), (92, 29, 8), (95 + k % 2, 38, 5)]                          # a ponta que quebra
    crista += [(rnd.uniform(4, 20), rnd.uniform(28, 100), rnd.uniform(4, 9)) for _ in range(7)] + [(56, 98, 12), (72, 101, 8)]
    for x, y, r in crista: capsula((x, y), (x, y), r, r, [FUMO[0], FUMO[0], FUMO[1]], peca)
    peca = {q: c for q, c in peca.items() if q[1] < t.alt - 1 and 0 < q[0] < t.larg - 1}
    for j in range(5):                                                                                # riscos tortos por dentro
        for i in range(90):
            s = i / 90
            x, y = 12 + j * 9 + 46 * s ** 1.7 + math.sin(s * 11 + k * 1.6 + j) * 3.4, 98 - 82 * s
            if (i + j * 17 + k * 9) % 46 < 26 and (round(x), round(y)) in peca: peca[round(x), round(y)] = (NEVOA, FUMO[2], RASTRO_SOMBRA[2], FUMO[2], NEVOA)[j]
    t.colar(peca, NEVOA)
    for x, y in list(peca):                                                                           # a frente brilha em branco
        if (x + 1, y) not in peca and (x + y + k) % 7: t.ponto(x + 1, y, RASTRO_SOMBRA[2])


# ---- Baiano: dorme em uma rede viva. Quem anda e luta sao os dois postes de madeira.
MADEIRA = tons("#6b4124", "#9c6637", "#cf975c")
CORDA = tons("#9c8a6c", "#d8c7a0", "#f4ead0")
BAHIA_AZUL = tons("#1c3578", "#2b56b8", "#4f7fe0")
BAHIA_VERMELHO = tons("#9c1f2c", "#d8303f", "#f06060")
# (cabo de cima, pe) de cada poste, com o chao em y = 0. O de tras fica a esquerda.
REDE = dict(tras=((-34, -76), (-37, -3)), frente=((34, -76), (37, -3)), folga=15, balanco=0.0, z=None, juba=0, fundo=None, efeito=None, humor="sono", poste_na_frente=False, vazia=False)


def poste(t, topo, pe):
    """Um poste de madeira, com um pe embaixo e um no de corda em cima."""
    peca = capsula(pe, topo, 4.2, 3.4, MADEIRA)
    dx, dy = topo[0] - pe[0], topo[1] - pe[1]
    comp = max(1, math.hypot(dx, dy))
    ux, uy = dx / comp, dy / comp
    for k in range(6, int(comp) - 4):                            # veios da madeira
        for lado, passo, c in ((-1.2, 11, MADEIRA[0]), (1.4, 17, MADEIRA[0]), (0.2, 23, MADEIRA[2])):
            if (k * 3 + int(lado * 7)) % passo < 4:
                q = round(pe[0] + ux * k - uy * lado), round(pe[1] + uy * k + ux * lado)
                if q in peca: peca[q] = c
    t.colar(peca)
    a, b = (pe[0] - uy * -7, pe[1] + ux * -7), (pe[0] - uy * 7, pe[1] + ux * 7)
    t.colar(capsula(a, b, 3, 3, MADEIRA))
    c = (topo[0] - ux * 5, topo[1] - uy * 5)
    t.colar(capsula((c[0] + uy * 3, c[1] - ux * 3), (c[0] - uy * 3, c[1] + ux * 3), 2, 2, CORDA))


def bandeira(u, v):
    """Bandeira da Bahia: quatro listras e o triangulo branco no quadrado azul."""
    if u < 0.38 and v < 0.5: return BAHIA_AZUL                   # o triangulo entra depois, para nao entortar
    return BRANCO if int(min(3.99, v * 4)) % 2 == 0 else BAHIA_VERMELHO


def letra_z(t, x, y, tam):
    peca = {}
    for i in range(tam):
        peca[round(x + i), round(y)] = peca[round(x + i), round(y + tam - 1)] = peca[round(x + tam - 1 - i), round(y + i)] = BRANCO[2]
    t.colar(peca)


def escudo_de_juba(t, x, y, r, cab):
    """O cabelo cresce e vira um escudo cacheado: reto em cima e em ponta embaixo."""
    def meia(q):                                                 # metade da largura na altura q, de -1 (topo) a 1 (ponta)
        return 0.8 - 0.42 * max(0, -q - 0.55) if q < 0 else 0.8 * (1 - q ** 2.1)
    def cachos(linhas, k, tam, paleta, semente):
        bolas = []
        for a in range(linhas):
            q = -0.94 + 1.86 * a / (linhas - 1)
            m = max(0, meia(q)) * k
            n = 0 if m < 0.3 else round(m * r / (tam * 1.25))
            for b in range(-n, n + 1): bolas.append((x + (m * r * b / n if n else 0) + (a % 2) * tam * 0.5, y + q * r * k, tam))
        return tufos(bolas, paleta, semente)
    t.colar(cachos(9, 1, r * 0.17, [cab[1], cab[2], cab[2]], 11))                 # borda clara
    t.colar(cachos(8, 0.74, r * 0.13, cab, 7))                                    # miolo escuro
    for a in range(7):                                           # voltinhas dos cachos, por cima
        q = -0.66 + a * 0.22
        for b in range(-3, 4):
            cx, cy = x + (b + (a % 2) * 0.5) * r * 0.2, y + q * r
            if abs(cx - x) > meia(q) * r * 0.66: continue
            for g in range(-120, 100, 14): t.ponto(*polar((cx, cy), g, r * 0.075), cab[2] if g < 20 else cab[0])


def cabeca_deitada(t, v, p, em):
    folha = cabeca_de(v, p["humor"]).transpose(Image.Transpose.FLIP_LEFT_RIGHT).rotate(-58, Image.NEAREST, center=(24, 24))
    c = em(0.85, 12)
    ox, oy, fp = round(c[0] - 24), round(c[1] - 24), folha.load()
    for y in range(48):
        for x in range(48):
            if fp[x, y][3]: t.ponto(ox + x, oy + y, fp[x, y])


def deitado(t, v, p, em):
    """O corpo dentro da rede, com a cabeca para a frente. em(s, alto) = ponto ao longo do pano."""
    pele, calca, camisa, manga, punho = v["pele"], v["calca"], v["camisa"], v.get("manga", v["camisa"]), v["punho"]
    for s, alto in ((0.235, 4), (0.2, 3)):
        a = em(s, alto)
        t.colar(capsula(a, (a[0] - 2.5, a[1] - 7), 3.4, 2.8, v["tenis"]))
        t.ponto(a[0] - 3, a[1] - 3, v.get("cadarco", VERDE)[1])
    perna = capsula(em(0.25, 3), em(0.4, 9), 4.4, 5.2, calca)
    capsula(em(0.4, 9), em(0.54, 4), 5.2, 6, calca, perna)
    t.colar(perna)
    a, b = em(0.54, 5), em(0.74, 7)
    tronco = capsula(a, b, 7.2, 8, camisa)
    if v.get("barra"):
        for q in tronco:
            if (q[0] - a[0]) < 3: tronco[q] = v["barra"][camisa.index(tronco[q])]
    if v.get("estampa"): estampar(tronco, camisa, v["estampa"], lambda s: s, a)
    t.colar(tronco)

    if p["juba"] and p["juba"] < 14: t.colar(tufos([(em(0.88)[0] + 4, em(0.88)[1] - 13, p["juba"])], v["cor_cabelo"], 2))
    if v.get("no_peito"): v["no_peito"](t, lambda u, w: em(0.54 + u * 0.0092, 8 + w))
    cabeca_deitada(t, v, p, em)
    ombro, cot, mao = em(0.72, 9), em(0.61, 5), em(0.55, 12)     # mao na barriga
    t.colar(capsula(cot, mao, 3, 2.7, pele))
    t.colar(capsula(mao, mao, 3.1, 3.1, pele))
    t.colar(capsula(cot, cot, 4.1, 4.1, punho))
    braco = capsula(ombro, (cot[0] + (ombro[0] - cot[0]) * 0.32, cot[1] + (ombro[1] - cot[1]) * 0.32), 4.7, 4.4, manga)
    if v.get("estampa"): estampar(braco, manga, v["estampa"], lambda s: s, ombro)
    t.colar(braco)


def desenhar_rede(v, **mudancas):
    p = {**REDE, **mudancas}
    t = Tela()
    P = lambda c: (CX + c[0], CHAO + c[1])
    (t1, f1), (t2, f2) = [(P(a), P(b)) for a, b in (p["tras"], p["frente"])]
    if p["fundo"]: p["fundo"](t, P, atras=False)

    # O pano vai de um poste ao outro. s = 0 a 1 ao longo dele; o meio cai e balanca.
    def linha(s):
        k = 4 * s * (1 - s)
        return t1[0] + (t2[0] - t1[0]) * s + p["balanco"] * k, t1[1] + (t2[1] - t1[1]) * s + p["folga"] * k + 6
    INI, FIM = 0.13, 0.87
    grosso = lambda u: 5 + 17 * math.sin(math.pi * u) ** 0.5 if 0 < u < 1 else 5
    em = lambda s, alto=0: (linha(s)[0], linha(s)[1] - alto)
    if v.get("so_cabeca"):
        t = Tela()
        if not p["vazia"]: cabeca_deitada(t, v, p, em)
        return t.im

    poste(t, t1, f1)
    if v.get("mochila") and not p["vazia"]:                      # pendurada no poste de tras
        lado = (t1[0] - 9, t1[1] + 9)
        t.colar(capsula((t1[0], t1[1] + 5), lado, 1, 1, [v["mochila"][0]] * 3))
        t.colar(capsula(lado, (lado[0] - 1, lado[1] + 13), 6, 6.6, v["mochila"]))
        t.colar(capsula((lado[0] - 3, lado[1] + 12), (lado[0] - 1, lado[1] + 14), 3, 3, [v["mochila"][0], v["mochila"][0], v["mochila"][1]]), None)
    if not p["poste_na_frente"]: poste(t, t2, f2)
    for topo, s in ((t1, INI), (t2, FIM)):                       # cordas
        fim = linha(s)
        for k in (0, 2.5, 5):
            for i in range(31): t.ponto(topo[0] + (fim[0] - topo[0]) * i / 30, topo[1] + 4 + (fim[1] + k - topo[1] - 4) * i / 30, CORDA[1 if k else 2])

    # a beirada de la, atras do corpo
    fundo = {}
    for i in range(241):
        u = i / 240
        x, y = linha(INI + (FIM - INI) * u)
        for k in range(int(3 + 4 * math.sin(math.pi * u))): fundo[round(x), round(y) - k] = [BRANCO[0], BAHIA_VERMELHO[0]][k // 2 % 2]
    t.colar(fundo)

    if not p["vazia"]: deitado(t, v, p, em)

    # o pano, na frente do corpo
    pano, feitas = {}, set()
    for i in range(481):
        u = i / 480
        x, y = linha(INI + (FIM - INI) * u)
        if round(x) in feitas: continue               # uma vez por coluna, senao a estampa se quebra
        feitas.add(round(x))
        g = grosso(u)
        for k in range(int(g * 2) + 1):
            q = k / (g * 2)
            tom = 0 if q > 0.86 or math.sin(u * 21 + q * 3) < -0.86 else 2 if q < 0.12 else 1
            pano[round(x), round(y + k / 2)] = bandeira(u, q)[tom]
    t.colar(pano)
    x, y = linha(INI + (FIM - INI) * 0.21)
    for k in range(6):
        for i in range(-k // 2 - (k > 3), k // 2 + 2 + (k > 3)):
            if pano.get((round(x + i), round(y + 1 + k))) in BAHIA_AZUL: t.ponto(x + i, y + 1 + k, BRANCO[2])

    if p["poste_na_frente"]: poste(t, t2, f2)
    if p["juba"] >= 14: escudo_de_juba(t, *P((p["escudo"][0], p["escudo"][1])), p["juba"], v["cor_cabelo"])
    if p["z"] is not None:
        x, y = em(0.85, 32)
        for k in range(2):
            f = (p["z"] + k * 0.5) % 1
            letra_z(t, x + 3 + f * 9 + math.sin(f * 6) * 2, y - f * 17, 4 + round(f * 3))
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im


def acaraje(t, x, y, r, giro=0):
    """Bolinho dourado, aberto em cima, com vatapa, camarao e salada."""
    bolo = tons("#6e3512", "#b8651f", "#e39a42")
    peca, a = {}, math.radians(giro)
    for i in range(-int(r) - 3, int(r) + 4):
        for j in range(-int(r) - 3, int(r) + 4):
            u, w = i * math.cos(a) + j * math.sin(a), -i * math.sin(a) + j * math.cos(a)       # no sistema do bolinho
            if math.hypot(u / 1.1, w) > r: continue
            c = bolo[2] if i * -0.5 - j > r * 0.45 else bolo[0] if i * -0.5 - j < -r * 0.62 else bolo[1]
            if (i * 7 + j * 13) % 11 == 0: c = bolo[0]                                          # casquinha
            if abs(w + r * 0.28 - abs(u) * 0.12) < r * 0.3 and abs(u) < r * 0.98:                # o recheio
                k = int(u + r * 2) // 3 % 4
                c = (cor("#ffd35a"), cor("#f2734a"), cor("#ffe58f"), cor("#5cc46d"))[k]
                if abs(w + r * 0.28 - abs(u) * 0.12) > r * 0.24: c = bolo[0]
            peca[round(x + i), round(y + j)] = c
    t.colar(peca)


def zes(*lista):
    """Letras Z grossas: (x, y, tamanho)."""
    def efeito(t, P):
        for x, y, tam in lista:
            ox, oy = (round(k) for k in P((x, y)))
            h, g, peca = tam // 2, max(1, round(tam / 6)), {}
            for k in range(-h, h + 1):
                for m in range(g + 1): peca[ox - k + m - g // 2, oy + k] = BRANCO[2] if k < 0 else AGUA[2]      # a diagonal
                for m in range(g): peca[ox + k, oy - h + m], peca[ox + k, oy + h - m] = BRANCO[2], AGUA[2]
            t.colar(peca, ROXO[0])
    return frente(efeito)


def feixe(t, x, y, giro, tam=1.0):
    """A rede enrolada: os dois postes quase juntos e a bandeira amassada no meio."""
    for lado in (-1, 1):
        ang = giro + lado * 13
        dx, dy = polar((0, 0), giro + 90, lado * 3 * tam)
        a, b = polar((x + dx, y + dy), ang, 37 * tam), polar((x + dx, y + dy), ang + 180, 37 * tam)
        t.colar(capsula(a, b, 3.4 * tam, 3.4 * tam, MADEIRA))
        t.colar(capsula(polar(b, ang + 90, 6 * tam), polar(b, ang - 90, 6 * tam), 2.6 * tam, 2.6 * tam, MADEIRA))
    pano = {}
    eixo, lado = polar((0, 0), giro, 1), polar((0, 0), giro + 90, 1)
    for i in range(-36, 37):
        for j in range(-36, 37):
            u, w = i * eixo[0] + j * eixo[1], i * lado[0] + j * lado[1]
            meia = (15 + 2.5 * math.sin(u * 0.55)) * tam
            if abs(u) > 23 * tam or abs(w) > meia * math.cos(u / (23 * tam) * 1.15): continue
            faixa = [BAHIA_AZUL, BAHIA_VERMELHO, BRANCO, BAHIA_VERMELHO, BRANCO][min(4, int((w / meia + 1) * 2.5))]
            tom = 0 if math.sin(u * 0.55 + w * 0.2) < -0.6 else 2 if j < -abs(i) * 0.4 - 6 else 1
            pano[round(x + i), round(y + j)] = faixa[tom]
    t.colar(pano)
    for u in (-12, 12):                                          # as cordas que amarram
        c = polar((x, y), giro, u * tam)
        t.colar(capsula(polar(c, giro + 90, 11 * tam), polar(c, giro - 90, 11 * tam), 1.3, 1.3, CORDA))


def feixe_em(x, y, giro, tam=1.0):
    return frente(lambda t, P: feixe(t, *P((x, y)), giro, tam))


def pega_e_joga(calmo, d):
    """Do 4o quadro do especial em diante: ergue a rede e joga. Solta no 5o, e ai ja esta vermelho de raiva (d)."""
    b = dict(humor="bravo")
    solta = dict(quadril=(13, -32), tronco=30, cabeca=12, pe_perto=(-22, -3), pe_longe=(30, -3), mao_perto=(50, -56), mao_longe=(44, -64))
    return [calmo(quadril=(-4, -34), tronco=-10, mao_perto=(-8, -90), mao_longe=(8, -91), efeito=feixe_em(-3, -106, 84), balanco=3, **b),
            d(**solta, balanco=4, efeito=juntar(risco(-24, 26, (-86, -72, -58), RASTRO), impacto(58, -60, 15, RASTRO)), **b),
            d(**solta, balanco=5, efeito=impacto(58, -60, 8, RASTRO), **b), d(**{**solta, "tronco": 27}, balanco=6, **b),
            d(quadril=(7, -34), tronco=16, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(30, -46), mao_longe=(24, -58), balanco=7, **b),
            d(quadril=(2, -36), tronco=4, mao_perto=(14, -44), mao_longe=(22, -56), balanco=8, **b),
            d(quadril=(1, -36), tronco=2, mao_perto=(12, -43), mao_longe=(24, -58), balanco=9, **b)]


def chamas(x0, x1, y, r, semente):
    """Labareda que abre para a frente, com linguas soltas na beirada."""
    rnd = random.Random(semente)
    ondas = [(rnd.uniform(0.12, 0.3), rnd.uniform(0, 6), rnd.uniform(0.6, 1)) for _ in range(3)]
    def efeito(t, P):
        fora = {}
        for camada, (c, k) in enumerate(((cor("#c5261b"), 1), (cor("#f2701d"), 0.76), (cor("#ffc13b"), 0.5), (cor("#fff3c4"), 0.24))):
            for x in range(x0, round(x0 + (x1 - x0) * (1 - camada * 0.1))):
                s = (x - x0) / (x1 - x0)
                meia = (2 + r * s ** 0.8) * k * (1 if s < 0.8 else max(0, (1 - s) / 0.2) ** 0.5)
                treme = sum(math.sin(x * a + b) * g for a, b, g in ondas) * s * 1.8
                for j in range(-round(meia + treme * 0.6), round(meia - treme * 0.4) + 1): fora[CX + x, CHAO + round(y - s * 3) + j] = c
            for g in (-0.55, 0.05, 0.6) if camada < 3 else ():                 # as pontas da labareda
                capsula(P((x1 - r * 0.9, y - 3 + r * g * 0.7)), P((x1 + r * (0.75 - camada * 0.45), y - 3 + r * g * 1.25)), r * 0.42 * k, 0.6, [c] * 3, fora)
        t.colar(fora, cor("#7a1512"))
        for _ in range(7):
            a, b, k = rnd.uniform(x0 + 24, x1 + 6), y - 3 + rnd.choice((-1, 1)) * rnd.uniform(r * 0.9, r * 1.4), rnd.uniform(1, 2.2)
            t.colar(capsula(P((a, b)), P((a + 3, b - 2)), k, k * 0.6, tons("#f2701d", "#ffc13b", "#fff3c4")), None)
    return frente(efeito)


def golpe_fogo(d):
    """Puxa o ar e cospe fogo. 7 quadros, acerta do 3o ao 5o."""
    sopra = dict(quadril=(7, -35), tronco=14, pe_perto=(-17, -3), pe_longe=(22, -3), mao_perto=(-14, -46), mao_longe=(4, -44), humor="grito")
    return [d(quadril=(-3, -35), tronco=-8, mao_perto=(-6, -52), mao_longe=(18, -56), humor="bravo"),
            d(quadril=(-5, -35), tronco=-15, mao_perto=(-14, -56), mao_longe=(14, -58), humor="grito", balanco=1, efeito=chamas(14, 25, -76, 4, 1)),
            d(**sopra, balanco=2, efeito=chamas(27, 82, -65, 13, 2)), d(**sopra, balanco=3, efeito=chamas(27, 92, -65, 16, 3)),
            d(**sopra, balanco=4, efeito=chamas(27, 94, -65, 17, 4)), d(**sopra, balanco=5, efeito=chamas(27, 56, -66, 7, 5)),
            d(quadril=(1, -36), tronco=4, mao_perto=(8, -44), balanco=6, humor="bravo")]


def quiabo(ang, tam=1.0):
    """Um quiabo gigante, segurado pela ponta fina, para bater com o lado grosso."""
    def item(t, m, v):
        comp, eixo, lado = 46 * tam, polar((0, 0), ang, 1), polar((0, 0), ang + 90, 1)
        peca = {}
        for x in range(int(m[0] - comp - 12), int(m[0] + comp + 13)):
            for y in range(int(m[1] - comp - 12), int(m[1] + comp + 13)):
                dx, dy = x - m[0], y - m[1]
                u, w = (dx * eixo[0] + dy * eixo[1] + 6) / (comp + 6), dx * lado[0] + dy * lado[1]
                if not 0 <= u <= 1: continue
                w -= math.sin(u * 2.6) * 3 * tam                              # um pouco torto
                meia = (1.4 + 7.8 * u ** 0.75) * tam * (1 if u < 0.9 else 1 - (u - 0.9) * 2)
                if abs(w) > meia: continue
                q = w / meia
                peca[x, y] = QUIABO[0] if abs(q - 0.45) < 0.1 or abs(q + 0.12) < 0.09 or q > 0.85 else QUIABO[2] if -0.72 < q < -0.36 else QUIABO[1]      # as quinas do quiabo
        t.colar(peca)
        fim = polar(polar(m, ang, comp), ang + 90, math.sin(2.6) * 3 * tam)
        t.colar(capsula(polar(fim, ang + 90, 6 * tam), polar(fim, ang - 90, 6 * tam), 2.6 * tam, 2.6 * tam, [QUIABO[0]] * 2 + [QUIABO[1]]))      # o chapeuzinho e o cabo
        t.colar(capsula(polar(fim, ang, 2 * tam), polar(fim, ang, 9 * tam), 2.4 * tam, 1.8 * tam, QUIABO))
        t.colar(capsula(m, m, 3.5, 3.5, v["pele"]))
    return item


# (posicao do quadril, dos pes e das maos com o chao em y = 0). tam = 1 e o tamanho inteiro.
GIGANTE = dict(quadril=(0, -44), tronco=8, cabeca=0, pe_perto=(-20, -5), pe_longe=(19, -5), mao_perto=(24, -48), mao_longe=(44, -74), humor="bravo", tam=1.0, efeito=None, fundo=None)


def gigante(v, **mudancas):
    """O Baiano virado em um gigante amarelo: enorme, com a camisa e a calca rasgadas. A cabeca continua a dele."""
    p = {**GIGANTE, **mudancas}
    t, g = Tela(), p["tam"]
    P = lambda c: (CX + c[0], CHAO + c[1])
    pele, camisa, calca, a, q = v["pele"], v["camisa"], v["calca"], math.radians(p["tronco"]), P(p["quadril"])
    escuro = lambda s: [tuple(int(c * 0.74) for c in k[:3]) + (255,) for k in s]
    local = lambda u, w: (q[0] + math.sin(a) * u * g + math.cos(a) * w * g, q[1] - math.cos(a) * u * g + math.sin(a) * w * g)
    centro = polar(local(37, 3), p["cabeca"], 13)
    if v.get("so_cabeca"):
        por_cabeca(t, v, p, centro)
        return t.im
    dente = lambda k: abs(k % 6 - 3)                                          # beirada rasgada

    def rasgada(ini, fim, r0, r1, tom, ate):
        """Pedaco de roupa que acaba em farrapos na parte "ate" do caminho."""
        dx, dy = fim[0] - ini[0], fim[1] - ini[1]
        comp = max(1, math.hypot(dx, dy))
        peca = capsula(ini, fim, r0, r1, tom)
        t.colar({k: c for k, c in peca.items() if ((k[0] - ini[0]) * dx + (k[1] - ini[1]) * dy) / comp < comp * ate + dente(((k[1] - ini[1]) * dx - (k[0] - ini[0]) * dy) / comp) * 1.6 - 3})

    def braco(mao, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(33, desloc)
        cot, pul = dobra(o, P(mao), 26 * g, 26 * g, 1)
        t.colar(capsula(cot, pul, 8.6 * g, 6.8 * g, f(pele)))
        ang = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
        t.colar(capsula(pul, polar(pul, ang, 3 * g), 8.4 * g, 8 * g, f(pele)))
        for k in (-4, 0, 4):
            for i in range(4): t.ponto(*polar(polar(pul, ang, (5 + i) * g), ang + 90, k * g), f(pele)[0])
        t.colar(capsula(o, cot, 11.5 * g, 9 * g, f(pele)))
        rasgada(o, cot, 12.2 * g, 10.4 * g, f(v.get("manga", camisa)), 0.42)

    def perna(pe, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(0, desloc)
        joe, tor = dobra(o, P(pe), 22 * g, 22 * g, -1)
        t.colar(capsula(joe, tor, 8.4 * g, 6.4 * g, f(pele)))
        t.colar(capsula((tor[0] - 3 * g, tor[1]), (tor[0] + 11 * g, tor[1] + 0.8), 5 * g, 4 * g, f(pele)))
        for k in (9, 12): t.ponto(tor[0] + k * g, tor[1] + 2, f(pele)[0])
        rasgada(o, (joe[0] + (tor[0] - joe[0]) * 0.3, joe[1] + (tor[1] - joe[1]) * 0.3), 12 * g, 10 * g, f(calca), 0.8)

    if p["fundo"]: p["fundo"](t, P, atras=False)
    braco(p["mao_longe"], 13, True)
    perna(p["pe_longe"], 6, True)
    perna(p["pe_perto"], -6, False)
    tronco = {}
    for y in range(int(q[1] - 60 * g), int(q[1] + 50 * g)):
        for x in range(int(q[0] - 60 * g), int(q[0] + 60 * g)):
            dx, dy = (x - q[0]) / g, (y - q[1]) / g
            u, w = math.sin(a) * dx - math.cos(a) * dy, math.cos(a) * dx + math.sin(a) * dy
            if not -6 <= u <= 41: continue
            meia = 13 + 9 * math.sin(max(0, min(1, u / 30)) * math.pi / 2) ** 2 - max(0, u - 33) * 1.1
            if abs(w) > meia: continue
            roupa = u > 13 + dente(w + 60) * 2                                 # da barriga para baixo a camisa rasgou
            tom = camisa if roupa else calca if u < 1 else pele
            c = tom[0] if w < -meia * 0.5 else tom[2] if w > meia * 0.35 and u > 24 else tom[1]
            if not roupa and u >= 1 and (abs(w - 5) < 0.6 or abs(u - 8) < 0.6) and w > -4: c = tom[0]      # barriga
            if roupa and v.get("estampa"): c = (v["estampa"](u, w) or camisa)[camisa.index(c)]
            tronco[x, y] = c
    t.colar(tronco)
    for i, linha in enumerate(LOGO):
        for j, k in enumerate(linha):
            if k != ".": t.ponto(*local(30 - i, 8 + j), v["cor_logo"] if v.get("cor_logo") else VERMELHO[1] if k == "r" else VERDE[1])
    if v.get("no_peito"): v["no_peito"](t, lambda u, w: local(u * 1.45, w * 1.5))
    por_cabeca(t, v, p, centro)
    braco(p["mao_perto"], -13, False)
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im


def especial_gigante(d, v):
    """Vira o gigante, agarra o outro pelos pes e bate no chao dos dois lados. 16 quadros: agarra no 5o e larga no 14o.
    Quem esta na mao dele e desenhado pelo jogo (carregarNaMao, em js/luta/momentos.js), com as mesmas posicoes de mao daqui."""
    m = {**v, "pele": PELES["amarela"], "fumaca": False}
    G = lambda **k: gigante(m, **k)
    bate = dict(quadril=(4, -34), tronco=54, cabeca=20, pe_perto=(-24, -5), pe_longe=(24, -5), mao_perto=(44, -15), mao_longe=(50, -17), humor="grito", efeito=juntar(impacto(66, -10, 17, RASTRO), poeira(74, 9)))
    alto = dict(quadril=(0, -46), tronco=-4, mao_perto=(-15, -125), mao_longe=(17, -124), humor="grito")
    de_um, de_outro, ergue = G(**bate), virar(G(**bate)), G(**alto)
    return [d(quadril=(-2, -31), tronco=10, mao_perto=(6, -40), mao_longe=(20, -44), humor="grito", fundo=aura(48, RASTRO)),
            G(tam=0.74, quadril=(-1, -33), tronco=6, mao_perto=(14, -38), mao_longe=(30, -46), fundo=aura(60, RASTRO, 10)),
            G(quadril=(0, -46), tronco=-6, mao_perto=(-42, -40), mao_longe=(54, -46), humor="grito", fundo=aura(74, RASTRO)),
            G(quadril=(6, -40), tronco=30, pe_perto=(-26, -5), pe_longe=(26, -5), mao_perto=(42, -54), mao_longe=(52, -66), efeito=risco(-60, -24, (-84, -66, -48), RASTRO)),
            G(**{**bate, "humor": "bravo", "efeito": None, "quadril": (6, -38), "tronco": 44}),
            ergue, de_outro, virar(ergue), de_um, ergue, de_outro, virar(ergue), de_um,
            G(quadril=(0, -46), tronco=-6, mao_perto=(-40, -34), mao_longe=(46, -100), humor="grito"),
            G(tam=0.74, quadril=(0, -34), tronco=2, mao_perto=(12, -38), mao_longe=(28, -46)),
            d(quadril=(0, -36), tronco=6, mao_perto=(10, -40), mao_longe=(24, -52), humor="bravo", balanco=2)]


def defesa_juba(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(14, -58 + i), mao_longe=(18, -48 + i), humor="bravo", balanco=i * 2,
              efeito=frente(lambda t, P, r=35 + i * 2: escudo_de_juba(t, *P((31, -52)), r, CABELOS["preto"]))) for i in range(2)]


def janela(nome, *quadros, icone=False):
    """Janela de terminal, um quadro ao lado do outro. Cada quadro e uma lista de linhas (texto, cor). Vai para a tela sem ampliar."""
    letra = ImageFont.truetype(str(DESENHOS.parent / "fontes" / "Jersey25-Regular.ttf"), 25)
    linhas, lado = max(map(len, quadros)), 34 if icone else 0
    larg = 24 + lado + 2 * math.ceil(max(letra.getlength(texto) for q in quadros for texto, _ in q) / 2)
    alt = 28 + 26 * linhas
    im = Image.new("RGBA", (larg * len(quadros), alt))
    for i, quadro in enumerate(quadros):
        d = ImageDraw.Draw(im); d.fontmode = "1"
        x = i * larg
        d.rectangle((x, 2, x + larg - 1, alt - 3), fill=LINHA); d.rectangle((x + 2, 0, x + larg - 3, alt - 1), fill=LINHA)
        d.rectangle((x + 2, 2, x + larg - 3, alt - 3), fill="#1b192e"); d.rectangle((x + 2, 2, x + larg - 3, 15), fill="#3e3a5c")
        for k, c in enumerate(("#ff5f56", "#ffbd2e", "#27c93f")): d.rectangle((x + 8 + k * 12, 6, x + 13 + k * 12, 11), fill=c)
        if icone:
            t = Tela(15, 17, 17); carimbar(t, (7.5, 8.5), ESTRELA, dict(o=cor("#ffa25c"), e=cor("#ffe2c4")))
            f = t.im.resize((30, 34), Image.NEAREST); im.paste(f, (x + 8, 20), f)
        for k, (texto, c) in enumerate(quadro): d.text((x + 12 + lado, 13 + k * 26), texto, font=letra, fill=c)
    im.save(IMG / "ze" / f"janela-{nome}.png", optimize=True)


def janelas_do_ze():
    verde, claro, rosado, azul = "#86ef96", "#ececf6", "#ff96aa", "#8fe1ff"
    janela("push", [("$ git push --force", verde), ("enviando: 42%", claro)], [("$ git push --force", verde), ("enviando: 99%", claro)])
    janela("claude", *([(f"> {digitado}", verde)] for digitado in ("_", "cla_", "claude,_", "claude, res_", "claude, resuma!")), icone=True)
    janela("resumo", [("Resumo:", rosado), ("", claro)], [("Resumo:", rosado), ("já era.", claro)], icone=True)
    janela("desfazer", [("Ctrl + Z", azul), ("desfazendo.", claro)], [("Ctrl + Z", azul), ("desfazendo..", claro)], [("Ctrl + Z", azul), ("desfazendo...", claro)])
    janela("trocado", [("bug:", rosado), ("esquerda = direita", claro)])
    janela("erro", [("erro 404", rosado), ("", claro)], [("erro 404", rosado), ("vida não encontrada", claro)])


def projeteis():
    """O que sai voando nos golpes: um quadro ao lado do outro. O tamanho dobra na tela."""
    def folha(nome, larg, alt, quadros):
        im = Image.new("RGBA", (larg * len(quadros), alt))
        for i, pinta in enumerate(quadros):
            t = Tela(larg, alt, alt); pinta(t); im.paste(t.im, (i * larg, 0))
        im.save(IMG / nome, optimize=True)
    folha("baiano/acaraje.png", 36, 36, [lambda t, g=g: acaraje(t, 18, 18, 13, g) for g in (0, 90, 180, 270)])
    folha("baiano/sono.png", 48, 36, [lambda t, k=k: zes((31, 18 - k, 22), (11, 21 + k, 13))(t, lambda c: c, atras=False) for k in (0, 1, 0, -1)])
    folha("baiano/rede.png", 96, 96, [lambda t, g=g: feixe(t, 48, 48, g) for g in range(0, 360, 45)])
    folha("ze/bug.png", 48, 32, [lambda t, k=k: besouro(t, 22, 15 - k % 2, k) for k in range(4)])
    folha("ze/rosa.png", 80, 80, [lambda t, g=g: rosa_gigante(t, 40, 40, g) for g in range(0, 72, 12)])
    clara = dict(b=cor("#d3243f"), c=cor("#f2505a"), d=cor("#ff8a94"), e=cor("#ffe0de"))
    def solta(m, cores):                                         # com contorno, para aparecer no tijolo
        x0, y0 = 5 - len(m[0]) // 2, 5 - len(m) // 2
        return lambda t: t.colar({(x0 + x, y0 + y): cores[c] for y, linha in enumerate(m) for x, c in enumerate(linha) if c != "."}, ROSA_VIVA["L"])
    folha("ze/petalas.png", 10, 10, [solta(m, cores) for cores in (clara, ROSA_VIVA) for m in PETALAS])
    janelas_do_ze()
    folha("kevyn/sombra.png", 112, 106, [lambda t, k=k: onda_de_sombra(t, k) for k in range(4)])


def rede(v, pasta):
    """As 17 folhas do Baiano dormindo, em que a rede faz tudo, e as 17 dele acordado."""
    d = lambda **m: desenhar_rede(v, **m)
    volta = 2 * math.pi
    s = lambda i, n=8: math.sin(volta * i / n)
    pe = lambda x, y=-3: (x, y)
    q = {}
    q["parado"] = [d(balanco=s(i) * 3, folga=15 + abs(s(i)), z=i / 8, frente=((34 + s(i) * 0.8, -76), (37, -3 - (i in (5, 6)) * 3))) for i in range(8)]

    q["correr"] = []
    for i in range(8):
        f = volta * i / 8
        anda = lambda x, g: ((x + 6 + 3 * math.cos(g), -74 - 2 * abs(math.sin(f))), (x + 14 * math.cos(g), -3 - max(0, -math.sin(g)) * 11))
        q["correr"].append(d(tras=anda(-34, f), frente=anda(34, f + math.pi), balanco=-4 + 3 * math.sin(f * 2), folga=15 + 2 * math.cos(f * 2)))
    q["pular"] = [d(tras=((-33, -86), (-26, -18 - i)), frente=((35, -88), (27, -22 - i)), folga=19 + i, balanco=-2) for i in range(2)]
    q["cair"] = [d(tras=((-35, -80), (-44, -9)), frente=((34, -80), (45, -11)), folga=8 - i * 2, balanco=2) for i in range(2)]
    baixa = dict(tras=((-36, -46), (22, -3)), frente=((36, -46), (-22, -3)))      # os postes se cruzam, como um banquinho
    q["abaixar"] = [d(**baixa, folga=9 + i) for i in range(2)]

    # soco: o poste da frente da uma cabecada
    q["soco"] = [d(tras=((-38, -75), (-38, -3)), frente=((22, -75), (33, -3)), folga=20, balanco=-3),
                 d(tras=((-28, -74), (-36, -3)), frente=((66, -68), (34, -3)), folga=7, balanco=3, poste_na_frente=True, efeito=impacto(72, -72, 13, RASTRO)),
                 d(tras=((-28, -74), (-36, -3)), frente=((65, -68), (34, -3)), folga=9, balanco=2, poste_na_frente=True),
                 d(tras=((-33, -76), (-37, -3)), frente=((42, -75), (36, -3)), folga=15, balanco=-2)]
    # chute: o poste de tras passa por baixo do pano
    bate = dict(tras=((-12, -68), (57, -43)), frente=((46, -78), (32, -3)))
    q["chute"] = [d(tras=((-36, -76), (-44, -8)), frente=((36, -76), (36, -3)), folga=16, balanco=-3),
                  d(tras=((-22, -74), (2, -10)), frente=((42, -77), (34, -3)), folga=18, balanco=2),
                  d(**bate, folga=17, balanco=-3, efeito=juntar(arco(-10, -66, 74, 160, 112, 7, RASTRO), impacto(65, -41, 11, RASTRO))),
                  d(**bate, folga=18, balanco=-1),
                  d(tras=((-22, -74), (0, -8)), frente=((40, -77), (35, -3)), folga=17, balanco=2)]
    varre = dict(tras=((-42, -46), (-16, -3)), frente=((22, -46), (62, -5)))
    q["rasteira"] = [d(**baixa, folga=9), d(tras=((-40, -46), (8, -3)), frente=((28, -48), (-8, -6)), folga=11),
                     d(**varre, folga=10, efeito=juntar(risco(18, 48, (-12, -7), RASTRO), impacto(66, -7, 10, RASTRO), poeira(46, 4))), d(**varre, folga=11, efeito=poeira(50, 5)),
                     d(tras=((-40, -46), (6, -3)), frente=((30, -46), (10, -4)), folga=10)]
    # no ar: os dois postes vao na frente, como quem chuta. No 4o quadro ela amortece no chao
    voa = dict(tras=((-30, -84), (-12, -22)), frente=((34, -92), (64, -40)))
    q["voadora"] = [d(tras=((-33, -86), (-22, -22)), frente=((33, -90), (30, -24)), folga=20, balanco=-3),
                    d(**voa, folga=13, balanco=5, efeito=juntar(risco(-46, -18, (-60, -44, -30), RASTRO), impacto(71, -38, 12, RASTRO))),
                    d(**voa, folga=15, balanco=3, efeito=risco(-42, -20, (-56, -36), RASTRO)),
                    d(tras=((-37, -60), (-44, -3)), frente=((37, -60), (44, -3)), folga=22, efeito=poeira(0, 5))]
    # agarrao: pesca com o poste da frente, deixa o pano afundar com o peso e atira, como um estilingue
    q["agarrar"] = [d(tras=((-40, -75), (-38, -3)), frente=((26, -78), (34, -3)), folga=17, balanco=-3),
                    d(tras=((-28, -75), (-36, -3)), frente=((58, -72), (35, -3)), folga=9, balanco=4, efeito=risco(-62, -40, (-66, -52, -30), RASTRO), poste_na_frente=True),
                    d(tras=((-32, -76), (-37, -3)), frente=((44, -77), (36, -3)), folga=14, balanco=1),
                    d(tras=((-31, -71), (-40, -3)), frente=((31, -71), (40, -3)), folga=27, balanco=-3),
                    d(tras=((-36, -78), (-35, -3)), frente=((42, -78), (36, -3)), folga=5, balanco=4, efeito=juntar(arco(6, -66, 46, -10, 70, 8, RASTRO), poeira(-14, 4))),
                    d(folga=16, balanco=1)]
    # provocacao: nem acorda. O poste da frente e que chama o outro
    q["provocar"] = [d(tras=((-34, -76), (-37, -3)), frente=((34 + x, -76 + abs(x) * 0.12), (37, -3)), folga=15 - x * 0.3, balanco=x * 0.3, efeito=zes((52 + x * 0.4, -96 - i * 3, 7 + i))) for i, x in enumerate((0, 15, -7, 15, -7, 2))]
    # golpe proprio: o poste da frente faz de catapulta e joga um acaraje. Solta no 4o
    com = lambda x, y, g=0: frente(lambda t, P: acaraje(t, *P((x, y)), 11, g))
    q["atacar"] = [d(tras=((-36, -76), (-37, -3)), frente=((26, -77), (35, -3)), folga=17, balanco=-2, efeito=com(27, -92)),
                   d(tras=((-42, -73), (-36, -3)), frente=((8, -80), (32, -3)), folga=21, balanco=-5, efeito=com(5, -95, -20)),
                   d(tras=((-44, -72), (-36, -3)), frente=((3, -80), (32, -3)), folga=23, balanco=-7, efeito=com(-1, -95, -30)),
                   d(tras=((-30, -76), (-37, -3)), frente=((58, -72), (35, -3)), folga=9, balanco=4, efeito=juntar(arco(28, -22, 76, -26, 34, 7, RASTRO), impacto(64, -80, 11, RASTRO))),
                   d(tras=((-30, -76), (-37, -3)), frente=((60, -71), (35, -3)), folga=10, balanco=3), d(tras=((-32, -76), (-37, -3)), frente=((50, -74), (36, -3)), folga=13, balanco=1),
                   d(tras=((-34, -76), (-37, -3)), frente=((40, -76), (37, -3)), folga=16, balanco=-1)]
    # golpe forte: ronca, junta o sono e sopra os Zs rente ao chao. Solta no 4o
    ronca = lambda k: dict(tras=((-35 - k, -76 + k), (-37, -3)), frente=((33 - k, -76 + k), (37, -3)), folga=15 + k * 2, balanco=-k)
    sopra = dict(tras=((-28, -74), (-38, -3)), frente=((42, -70), (36, -3)), balanco=5)
    q["forte"] = [d(**ronca(0), efeito=zes((44, -96, 9))), d(**ronca(2), efeito=zes((44, -98, 13), (58, -112, 9))), d(**ronca(4), efeito=zes((42, -98, 19), (62, -114, 13), (78, -124, 9))),
                  d(**sopra, folga=11, efeito=juntar(zes((56, -52, 13)), poeira(52, 5))), d(**sopra, folga=12, efeito=poeira(58, 4)), d(**sopra, folga=13),
                  d(tras=((-32, -76), (-37, -3)), frente=((38, -75), (37, -3)), folga=14, balanco=2), d(folga=15, balanco=1, z=0.2)]
    # especial: acorda bravo, levanta, pega a rede e joga. Solta no 5o; o que voa e desenhado pelo jogo
    bravo = {**v, "folhas": None, "juba": True, "humor": "bravo", "pele": PELES["raiva"], "fumaca": True}      # como ele fica depois de jogar a rede
    de_pe, com_raiva = lambda **m: desenhar({**v, "juba": True}, **m), lambda **m: desenhar(bravo, **m)
    vazia = desenhar_rede(v, vazia=True, tras=((-46, -74), (-48, -3)), frente=((20, -74), (22, -3)), folga=9)
    def atras(t, P, atras):
        px = vazia.load()
        for y in range(ALT):
            for x in range(LARG):
                if px[x, y][3]: t.ponto(x, y, px[x, y])
    q["especial"] = [d(folga=17, balanco=-3, fundo=aura(50, RASTRO)), d(folga=12, balanco=3, humor="bravo", fundo=aura(60, RASTRO, 10), efeito=frente(lambda t, P: [t.colar(capsula(P((48, -118)), P((47, -108)), 2.6, 1.6, LARANJA)), t.colar(capsula(P((47, -101)), P((47, -101)), 2, 2, LARANJA))])),
                     de_pe(quadril=(4, -37), tronco=2, mao_perto=(-6, -70), mao_longe=(28, -72), humor="bravo", fundo=atras), *pega_e_joga(de_pe, com_raiva)]
    q["defender"] = [d(tras=((-37, -72), (-37, -3)), frente=((26, -72), (32, -3)), folga=17 + i, juba=37 + i * 2, escudo=(51, -48)) for i in range(2)]

    dor = dict(tras=((-44, -73), (-32, -3)), frente=((22, -82), (28, -12)), balanco=-7, folga=20)
    q["dano"] = [d(tras=((-38, -75), (-36, -3)), frente=((30, -78), (35, -5)), balanco=-4), branquear(d(**dor)), d(**{**dor, "balanco": -5}), d(tras=((-36, -76), (-37, -3)), frente=((32, -76), (36, -3)), balanco=3)]
    caido = lambda k: dict(tras=((-52 - k, -10), (16, -4)), frente=((38 + k, -9), (100, -4)))
    q["derrota"] = [d(**dor), d(tras=((-52, -62), (-24, -3)), frente=((12, -72), (40, -6)), folga=20, balanco=-8), d(tras=((-58, -42), (-2, -3)), frente=((14, -50), (70, -5)), folga=16, balanco=-4),
                    d(tras=((-56, -22), (10, -4)), frente=((26, -26), (92, -5)), folga=4), d(**caido(0), folga=-6), d(**caido(1), folga=-7, z=0.3)]
    for nome, quadros in q.items(): tira(quadros, pasta / f"{nome}.png")
    personagem({**bravo, "golpe": golpe_fogo, "forte": forte_com(quiabo, RASTRO_VERDE), "especial": lambda d: especial_gigante(d, bravo), "defesa": defesa_juba}, pasta / "acordado")


# ---- Ze: programador romantico. Katana do jardim, que pega fogo e vira a chama de rosas
def cores_de(texto): return dict(zip("Labcde", (cor(c) for c in texto.split()), strict=True), g=cor("#1c4a35"), G=cor("#2f8a45"), H=cor("#86d060"))


ROSA_VIVA = cores_de("#2b0a1c #5c0d2a #961536 #d3243f #f2505a #ffa59a")
CHAMA = [cor(c) for c in ("#8a0f3c", "#d61f48", "#ff5a78", "#ffb0b4", "#fff6ec")]      # da borda para o miolo
RASTRO_CHAMA = [CHAMA[1], CHAMA[2], CHAMA[4]]
ROSA_GRANDE = """.....LLLLL......
...LLdeedcLL....
..LdebaabddcL...
.LdcbacdbabecL..
.LebacebdabddL..
LLdbabddbabceLL.
LdLcbaabbacdLdL.
LddLccbbbcdLdcL.
LcedLLcccLLdecL.
LbcddeLLLeddcbL.
.LbcdddeeddcbL..
.LabccdddccbaL..
..LabbccccbaL...
...LGabbbbaGL...
....LGGLLGGL....
.....LLGgLL.....""".split("\n")
ROSA_MEDIA = """...LLLLL...
..LdeedcL..
.LebaabdcL.
LdcacebadbL
LebabdbacdL
LdcLbbbLdcL
LcdeLLLedbL
.LbcdddcbL.
..LabccbL..
..LGabaGL..
...LLGLL...""".split("\n")
PETALAS = [m.split() for m in (".ee. eddc .cb.", "..ee .edc ddcb .b..", "ee.. dde. .cdd ..b.", ".ed. edcb", "ed dc")]
ESTRELA = """.......o....e..
.......o...eee.
......ooo...e..
......ooo......
.....ooooo.....
....ooeeeoo....
.oooooeeeooooo.
....ooeeeoo....
.....ooooo.....
......ooo......
......ooo......
.......o.......
.......o.......""".split("\n")


def carimbar(t, centro, mapa, cores):
    """Desenho feito de letras, sempre em pe, com o meio em centro."""
    x0, y0 = round(centro[0] - len(mapa[0]) / 2), round(centro[1] - len(mapa) / 2)
    for y, linha in enumerate(mapa):
        for x, c in enumerate(linha):
            if c != ".": t.ponto(x0 + x, y0 + y, cores[c])


def lamina_de(t, m, ang, pinta, ate, folga):
    """Pinta pixel a pixel em volta da linha da lamina: pinta(u, w), u = distancia da mao, w = para o lado de baixo."""
    n, l, peca = polar((0, 0), ang, 1), polar((0, 0), ang + 90, 1), {}
    for y in range(int(m[1] - ate - folga), int(m[1] + ate + folga) + 1):
        for x in range(int(m[0] - ate - folga), int(m[0] + ate + folga) + 1):
            dx, dy = x - m[0], y - m[1]
            u, w = dx * n[0] + dy * n[1], dx * l[0] + dy * l[1]
            c = pinta(u, w) if 5 <= u <= ate and abs(w) <= folga else None
            if c: peca[x, y] = c
    return peca


ACO_CLARO = [cor("#7c86a3"), cor("#cfd6e6"), cor("#ffffff")]
curva = lambda u: -5.2 * (max(0, u - 4) / 50) ** 2               # a katana entorta para o lado das costas


def cabo_de_katana(t, m, ang):
    """Cabo comprido, trancado em losangos, com a guarda dourada."""
    peca = capsula(polar(m, ang, -13), polar(m, ang, 5), 1.7, 1.7, PRETO)
    for x, y in peca:
        u, w = -(x - m[0]) * -math.sin(math.radians(ang)) - (y - m[1]) * math.cos(math.radians(ang)), (x - m[0]) * math.cos(math.radians(ang)) + (y - m[1]) * math.sin(math.radians(ang))
        if abs((u + 40) % 5 - 2.5) + abs(w) * 0.9 < 1.5: peca[x, y] = ROSA_VIVA["d"]
    t.colar(peca)
    t.colar(capsula(polar(m, ang, -14), polar(m, ang, -13), 1.9, 1.9, OURO))
    meio = polar(m, ang, 6)
    t.colar(capsula(polar(meio, ang - 90, 6.5), polar(meio, ang + 90, 6.5), 1.3, 1.3, OURO))


def espada_jardim(ang, fase=0):
    """Katana com uma trepadeira subindo da guarda e uma rosa no lugar do escudo."""
    def item(t, m, v):
        def pinta(u, w):
            w -= curva(u)
            if w < -1.9 or w > min(1.9, (54 - u) * 0.62 - 1.9): return None      # a ponta e cortada na diagonal
            if u < 25 and abs(w - 2.3 * math.sin(u / 2.7)) < 0.9: return ROSA_VIVA["G"] if w < 0.6 else ROSA_VIVA["g"]
            return ACO_CLARO[0] if w < -0.8 else ACO_CLARO[2] if w > 0.55 + 0.5 * math.sin(u * 0.9) else ACO_CLARO[1]      # costas, tempera e fio
        cabo_de_katana(t, m, ang)
        t.colar(lamina_de(t, m, ang, pinta, 55, 8))
        ramo = polar(polar(m, ang, 24), ang + 90, curva(24))
        t.colar(capsula(ramo, polar(ramo, ang + 56, 4.5), 1.6, 0.5, VERDE))
        carimbar(t, polar(m, ang, 6), ROSA_MEDIA, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def espada_chama(ang, fase=0, ate=1.0):
    """A mesma katana pegando fogo. ate: quanto da lamina ja queimou, de 0 a 1."""
    fim = 6 + 53 * ate
    def item(t, m, v):
        if ate < 1: espada_jardim(ang)(t, m, v)
        else: cabo_de_katana(t, m, ang)
        def pinta(u, w):
            w -= curva(u)
            k, a, b = (u - 5) / (fim - 5), ((u + fase) % 8.5) / 8.5, ((u * 1.7 + fase * 2 + 3) % 13) / 13
            sobe = (2.8 + 4.4 * a ** 1.6 + 2.2 * b) * (1 - k ** 3) * min(1, (u - 3) / 5)      # linguas de fogo, saindo das costas da lamina
            desce = (2.6 + 0.9 * ((u + fase + 4) % 7) / 7) * (1 - k ** 3)
            q = -w / max(0.1, sobe) if w < 0 else w / max(0.1, desce)
            if q > 1: return None
            if -1.1 < w < 1.5 and u < fim * 0.9: return CHAMA[3] if w < -0.2 else CHAMA[4]      # a lamina em brasa
            return CHAMA[4 if q < 0.2 else 3 if q < 0.45 else 2 if q < 0.74 else 1]
        t.colar(lamina_de(t, m, ang, pinta, fim, 16), CHAMA[0])
        rnd = random.Random(5 + round(fase))
        for _ in range(int(7 * ate)):                            # as brasas sao petalas
            carimbar(t, polar(polar(m, ang, rnd.uniform(14, fim + 6)), ang - 90, rnd.uniform(9, 20)), rnd.choice(PETALAS[:4]), dict(b=CHAMA[0], c=CHAMA[1], d=CHAMA[2], e=CHAMA[3]))
        carimbar(t, polar(m, ang, 6), ROSA_MEDIA, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def rosa(ang):
    """Uma rosa de haste comprida, com folhas e espinhos."""
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, -5), polar(m, ang, 19), 0.9, 0.9, VERDE))
        for d, g in ((6, 60), (11, -58)): t.colar(capsula(polar(m, ang, d), polar(polar(m, ang, d), ang + g, 4.5), 1.6, 0.6, VERDE))
        carimbar(t, polar(m, ang, 22), ROSA_GRANDE, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def petalas(semente, n, x0, x1, y0, y1, cores=ROSA_VIVA):
    """Petalas soltas no ar."""
    rnd = random.Random(semente)
    lista = [((rnd.uniform(x0, x1), rnd.uniform(y0, y1)), rnd.choice(PETALAS[:4])) for _ in range(n)]
    return frente(lambda t, P: [carimbar(t, P(c), m, cores) for c, m in lista])


def corte_de_petalas(semente, rastro, fogo=False):
    """Meia-lua do corte, com petalas indo junto."""
    rnd = random.Random(semente)
    soltas = [(rnd.uniform(-30, 104), rnd.uniform(58, 92), rnd.choice(PETALAS[:4])) for _ in range(22 if fogo else 14)]
    luas = [arco(6, -54, 80, -30 + k, 100, 14, rastro) for k in (0, 0.45)] + [arco(6, -54, 65, -6, 92, 5, rastro)] if fogo else [arco(6, -54, 74, -20 + k, 96, 7, rastro) for k in (0, 0.45)]
    return juntar(*luas, frente(lambda t, P: [carimbar(t, polar(P((8, -54)), g, r), m, ROSA_VIVA) for g, r, m in soltas]))


def redemoinho(giro, raio, n=16):
    """Petalas girando em volta do corpo."""
    def efeito(t, P):
        for i in range(n):
            a = math.radians(giro + i * 360 / n * 2.4)
            carimbar(t, P((math.cos(a) * raio * (0.6 + 0.4 * (i % 3) / 2), -8 - i * 104 / n + math.sin(a) * 7)), PETALAS[i % 4], ROSA_VIVA)
    return frente(efeito)


def espera_ze(d, arma):
    s = lambda i: math.sin(math.pi * i / 4)
    return [d(quadril=(0, -36.4 + s(i) * 1.1), tronco=4, mao_perto=(17, -49 + s(i) * 1.6), mao_longe=(-11, -44 + s(i)), item=arma(30 + s(i) * 2, i * 3.1), balanco=math.pi * i / 4) for i in range(8)]


def golpe_corte(d, arma, rastro, fogo=False):
    """Corte largo, de cima para a frente. 7 quadros, acerta no 4o."""
    b, firme = dict(humor="bravo"), dict(pe_perto=(-18, -3), pe_longe=(26, -3))
    return [d(quadril=(-3, -36), tronco=-4, mao_perto=(-8, -64), mao_longe=(20, -58), item=arma(-28, 0), **b),
            d(quadril=(-6, -35), tronco=-12, mao_perto=(-16, -78), mao_longe=(22, -60), item=arma(-52, 3), balanco=1, **b),
            d(quadril=(1, -36), tronco=4, mao_perto=(8, -86), mao_longe=(12, -54), item=arma(2, 6), balanco=2, **b),
            d(quadril=(10, -33), tronco=20, **firme, mao_perto=(42, -60), mao_longe=(-6, -50), item=arma(92, 9), balanco=3, efeito=corte_de_petalas(2, rastro, fogo), **b),
            d(quadril=(11, -33), tronco=22, **firme, mao_perto=(43, -52), mao_longe=(-7, -48), item=arma(104, 12), balanco=4, efeito=petalas(3, 9, 40, 104, -70, -14), **b),
            d(quadril=(8, -35), tronco=14, pe_longe=(22, -3), mao_perto=(33, -45), mao_longe=(-8, -46), item=arma(112, 15), balanco=5, efeito=petalas(4, 5, 46, 100, -40, -4), **b),
            d(quadril=(2, -36), tronco=7, mao_perto=(20, -50), mao_longe=(-10, -45), item=arma(48, 18), balanco=6, **b)]


def corte_rapido(d, arma, rastro, fogo=False):
    """No lugar do soco: corte curto, de baixo para a frente. 4 quadros, acerta no 2o."""
    b, firme = dict(humor="bravo"), dict(quadril=(6, -35), tronco=13, pe_perto=(-16, -3), pe_longe=(21, -3), mao_longe=(-8, -48))
    lua = juntar(*(arco(4, -56, 80 if fogo else 76, 138 - k, 66, 9 if fogo else 5, rastro) for k in (0, 0.45)))
    return [d(quadril=(-2, -35), tronco=2, mao_perto=(-9, -42), mao_longe=(20, -58), item=arma(-128, 0), **b),
            d(**firme, mao_perto=(29, -61), item=arma(80, 4), balanco=1, efeito=juntar(lua, petalas(8, 7 if fogo else 4, 50, 92, -60, -20)), **b),
            d(**firme, mao_perto=(28, -68), item=arma(56, 8), balanco=2, efeito=petalas(9, 4, 50, 96, -92, -50), **b),
            d(quadril=(2, -36), tronco=7, mao_perto=(20, -54), mao_longe=(-10, -45), item=arma(38, 12), balanco=3, **b)]


def forte_empurra(d, arma, altura=-62):
    """Empurra com a mao livre: o que sai voando e desenhado pelo jogo. 7 quadros, sai no 4o."""
    b = dict(humor="bravo")
    vai = dict(quadril=(9, -33), tronco=17, pe_perto=(-18, -3), pe_longe=(25, -3), mao_perto=(-15, -45), mao_longe=(47, altura))
    return [d(quadril=(-3, -35), tronco=-6, mao_perto=(-8, -47), mao_longe=(8, -58), item=arma(-50, 0), **b),
            d(quadril=(-6, -34), tronco=-13, mao_perto=(-17, -50), mao_longe=(-4, -60), item=arma(-64, 3), balanco=1, **b),
            d(quadril=(-5, -33), tronco=-10, mao_perto=(-18, -48), mao_longe=(-2, -56), item=arma(-70, 6), balanco=2, efeito=petalas(1, 5, -20, 24, -80, -40), **b),
            d(**vai, item=arma(-78, 9), balanco=3, efeito=impacto(56, altura, 9, RASTRO_ROSA), **b),
            d(**vai, item=arma(-80, 12), balanco=4, **b),
            d(quadril=(6, -35), tronco=11, pe_longe=(20, -3), mao_perto=(-10, -46), mao_longe=(34, altura + 8), item=arma(-66, 15), balanco=5, **b),
            d(quadril=(1, -36), tronco=5, mao_perto=(10, -48), mao_longe=(4, -48), item=arma(10, 18), balanco=6, **b)]


def especial_claude(d):
    """Escreve um textao, pede um resumo e atira a rosa que sobrou; as petalas voltam e acendem a espada. 20 quadros, dispara no 11o.
    O textao, a janela e a rosa sao desenhados pelo jogo (janelas.js)."""
    J, C, b = espada_jardim, espada_chama, dict(humor="bravo")
    digita = lambda i: d(quadril=(-2, -36), tronco=3, cabeca=8, mao_perto=(-14, -44), mao_longe=(23 + (i % 2) * 3, -56 - (i % 2) * 5), item=J(-150 - i % 2), balanco=i, humor="normal")
    junta = dict(quadril=(-4, -35), tronco=-8, mao_perto=(-15, -46), mao_longe=(28, -72))
    aponta = dict(quadril=(7, -34), tronco=14, pe_perto=(-17, -3), pe_longe=(22, -3), mao_perto=(-14, -46), mao_longe=(46, -66))
    acende = lambda k, y, ang, **e: d(quadril=(0, -36), tronco=2, mao_perto=(17, y), mao_longe=(-12, -46), balanco=6 + k * 4, item=C(ang, k * 9, k), **b, **e)
    return carga(d, RASTRO_ROSA, mao_perto=(14, -48), mao_longe=(-8, -46), item=J(24)) + [digita(i) for i in range(5)] + [
        d(**junta, item=J(-64), balanco=5, **b), d(**junta, item=J(-66), balanco=6, **b), d(quadril=(-6, -34), tronco=-13, mao_perto=(-17, -48), mao_longe=(20, -70), item=J(-70), balanco=7, **b),
        d(**aponta, item=J(-76), balanco=8, efeito=impacto(56, -66, 13, RASTRO_ROSA), **b), d(**aponta, item=J(-78), balanco=9, **b),
        *[d(quadril=(2, -36), tronco=3, mao_perto=(-12, -47), mao_longe=(30 - i * 5, -64 + i * 5), item=J(-84 - i * 8), balanco=10 + i, humor="normal") for i in range(3)],      # espera as petalas voltarem
        acende(0.25, -56, 20, efeito=redemoinho(0, 58)), acende(0.55, -60, 14, efeito=redemoinho(50, 50)), acende(0.85, -64, 8, efeito=redemoinho(100, 38)),
        acende(1, -66, 4, efeito=petalas(7, 18, -40, 64, -140, -30), fundo=aura(50, RASTRO_CHAMA)), acende(1, -54, 26)]


def especial_declaracao(d):
    """Ajoelha, oferece a rosa, some em um corte e a chama se apaga. 15 quadros, corta no 7o."""
    J, C, b = espada_jardim, espada_chama, dict(humor="bravo")
    joelho = dict(quadril=(-4, -22), tronco=2, cabeca=0, pe_perto=(-24, -3), pe_longe=(14, -3), pe_ang=(48, 0), mao_perto=(-16, -26), mao_longe=(30, -56))
    oferta = frente(lambda t, P: rosa(18)(t, P((30, -56)), dict(pele=PELES["dourada"])))
    saque = dict(quadril=(-6, -28), tronco=26, cabeca=8, pe_perto=(-26, -3), pe_longe=(18, -3), mao_perto=(-14, -40), mao_longe=(14, -40))
    passou = dict(quadril=(8, -31), tronco=24, pe_perto=(-24, -3), pe_longe=(26, -3), mao_perto=(42, -66), mao_longe=(-16, -44))
    guarda = lambda k, ang, item, **e: d(quadril=(1, -36), tronco=4, mao_perto=(18, -50), mao_longe=(-11, -45), balanco=k, item=item, **e)
    return [d(**joelho, item=C(-128, 0), efeito=oferta), d(**joelho, item=C(-128, 4), balanco=1, efeito=juntar(oferta, petalas(1, 6, 10, 60, -110, -40))),
            d(**joelho, item=C(-128, 8), balanco=2, efeito=juntar(oferta, petalas(2, 12, 0, 80, -124, -20))),
            d(quadril=(-5, -33), tronco=12, mao_perto=(-12, -44), mao_longe=(8, -46), item=C(-112, 12), balanco=3, efeito=redemoinho(30, 62), **b),
            d(**saque, item=C(-108, 16), balanco=4, efeito=redemoinho(80, 48), **b), d(**saque, item=C(-108, 20), balanco=5, efeito=juntar(redemoinho(130, 32), brilho(-24, -50, 14, [CHAMA[2], CHAMA[3], CHAMA[4]])), **b),
            d(**passou, item=C(74, 24), balanco=6, efeito=corte_de_petalas(5, RASTRO_CHAMA, True), **b),
            d(**passou, item=C(76, 28), balanco=6, efeito=petalas(6, 12, -60, 90, -120, -20), **b), d(**passou, item=C(76, 32), balanco=7, efeito=petalas(7, 9, -60, 90, -90, -8), **b),
            d(quadril=(5, -34), tronco=12, pe_longe=(20, -3), mao_perto=(32, -48), mao_longe=(-14, -44), item=C(104, 36), balanco=8),
            guarda(9, 0, C(40, 40)), guarda(10, 0, C(36, 44, 0.7)), guarda(11, 0, C(33, 48, 0.4)), guarda(12, 0, C(31, 52, 0.15)), guarda(13, 0, J(30))]


def defesa_espada(d, arma):
    return [d(quadril=(-2, -35), tronco=-3, mao_perto=(19, -46), mao_longe=(24, -68), humor="bravo", item=arma(6, i * 4), balanco=i) for i in range(2)]


def segura_espada(arma):
    """Correndo, apanhando ou caindo, a espada continua com ele. Caido, ela fica no chao."""
    def segura(acao, m):
        fase, y = m.get("balanco", 0) * 3, m.get("quadril", (0, -37))[1]
        if acao == "correr": return {**m, "mao_perto": (-13, -46 + math.sin(fase / 3) * 1.5), "item": arma(-106 + math.sin(fase / 3) * 4, fase)}
        if acao == "soco": return m                              # e um corte: a pose ja vem com a espada
        if acao == "agarrar":                                    # guarda nas costas, para ficar com as duas maos livres
            ombro = polar(m["quadril"], m.get("tronco", 0), 27)
            return {**m, "fundo": lambda t, P, atras: arma(m.get("tronco", 0) - 146, fase)(t, P((ombro[0] - 7, ombro[1])), dict(pele=VERDE))}
        if acao == "queda" and y > -24:                          # soltou
            baixo = {-22: (30, -34, 128), -12: (36, -16, 104)}.get(y, (38, -5, 90))
            larga = lambda t, P, atras: (arma if y == -22 else espada_jardim)(baixo[2], fase)(t, P(baixo[:2]), dict(pele=VERDE))
            return {**m, "fundo": larga}
        return {**m, "item": arma({"pular": 38, "cair": -42, "chute": -64, "voadora": -64, "rasteira": -80, "abaixar": 44, "provocar": -150, "queda": -62 if y == -31 else 58}[acao], fase)}
    return segura


def vitoria_ze(d, arma):
    """Finca a espada no chao e cheira uma rosa enquanto chovem petalas."""
    def fincada(i): return lambda t, P, atras: arma(180, i * 3)(t, P((33, -50)), dict(pele=VERDE))
    chuva = random.Random(12)
    gotas = [(chuva.uniform(-46, 58), chuva.uniform(0, 128), PETALAS[k % 4]) for k in range(13)]
    cai = lambda i: frente(lambda t, P: [carimbar(t, P((x + 5 * math.sin(i * math.pi / 4 + y), -132 + (y + i * 16) % 128)), m, ROSA_VIVA) for x, y, m in gotas])
    s = lambda i: math.sin(math.pi * i / 4)
    return [d(quadril=(0, -36.5 + s(i)), tronco=-2, cabeca=1, mao_perto=(12, -50 + s(i)), mao_longe=(-10, -42), humor="riso", item=rosa(8), balanco=math.pi * i / 4, fundo=fincada(i), efeito=cai(i)) for i in range(8)]


def romantico(v, pasta):
    """Os dois modos: a katana do jardim e, dentro de chama/, a mesma katana pegando fogo."""
    corpo = {k: x for k, x in v.items() if k != "folhas"}
    def modo(arma, golpe, forte, especial, destino):
        rastro = RASTRO_ROSA if arma is espada_jardim else RASTRO_CHAMA
        personagem({**corpo, "soco": lambda d: corte_rapido(d, arma, rastro, arma is espada_chama), "segura": segura_espada(arma), "parado": lambda d: espera_ze(d, arma), "vitoria": lambda d: vitoria_ze(d, arma), "defesa": lambda d: defesa_espada(d, arma),
                    "golpe": golpe, "forte": forte, "especial": especial}, destino)
    modo(espada_jardim, lambda d: golpe_corte(d, espada_jardim, RASTRO_ROSA), lambda d: forte_empurra(d, espada_jardim), especial_claude, pasta)
    modo(espada_chama, lambda d: golpe_corte(d, espada_chama, RASTRO_CHAMA, True), lambda d: forte_empurra(d, espada_chama, -30), especial_declaracao, pasta / "chama")


def besouro(t, x, y, passo):
    """Um bug, literalmente."""
    for i, px in enumerate((-5, -1, 3)):
        for lado in (-1, 1):
            k = 1 if (i + passo) % 2 else 0
            for e in range(4): t.ponto(x + px + (k if e > 1 else 0) - (e == 3), y + 3 + e, LINHA) if lado > 0 else t.ponto(x + px + 1 - k, y + 4 + e * 0.6, LINHA)
    t.colar(capsula((x - 3, y), (x + 3, y), 5.4, 5, [cor("#5a1020"), cor("#c9203f"), cor("#ff7a86")]))
    t.colar(capsula((x + 8, y + 1), (x + 8, y + 1), 2.8, 2.8, [cor("#1c1626"), cor("#2c2438"), cor("#5b4c74")]))
    for dx, dy in ((-4, -2), (0, 1), (-3, 3), (3, -3)): t.ponto(x + dx, y + dy, LINHA); t.ponto(x + dx + 1, y + dy, LINHA)
    t.ponto(x + 9, y, cor("#9ff0ea"))
    for e in range(4): t.ponto(x + 9 + e, y - 2 - e, LINHA)


def rosa_gigante(t, cx, cy, giro):
    """O textao inteiro resumido em uma rosa. Cinco petalas por volta: girando 72 graus, repete."""
    c = [ROSA_VIVA[k] for k in "abcde"]
    for longe, meia, alto, tons_, g0 in ((23, 15, 11, (c[0], c[1], c[2], c[3]), 0), (16, 13, 10, (c[1], c[2], c[3], c[4]), 36), (9.5, 9.5, 8, (c[1], c[2], c[3], c[4]), 10), (4.5, 6, 5.5, (c[0], c[2], c[3], c[4]), 48)):
        for k in range(5):
            g = g0 + giro + k * 72
            mx, my = polar((cx, cy), g, longe)
            fx, fy = polar((0, 0), g, 1)                         # para fora
            peca = {}
            for y in range(int(my) - 18, int(my) + 19):
                for x in range(int(mx) - 18, int(mx) + 19):
                    n, l = (x - mx) * fx + (y - my) * fy, (x - mx) * -fy + (y - my) * fx
                    borda = alto * math.sqrt(max(0, 1 - (l / meia) ** 2)) + (1.4 if abs(l) < meia * 0.2 else 0) - 1.2 * (abs(l) < meia * 0.08)      # a borda tem uma pontinha
                    if abs(l) > meia or not -alto <= n <= borda: continue
                    perto = borda - n
                    peca[x, y] = tons_[3] if perto < 1.7 and l < meia * 0.5 else tons_[2] if perto < alto * 0.62 else tons_[1] if perto < alto * 1.15 else tons_[0]
            t.colar(peca, ROSA_VIVA["L"])
    for i in range(46):                                          # miolo enrolado
        x, y = polar((cx, cy), giro + i * 17, 0.6 + i * 0.075)
        t.ponto(x, y, c[4] if i % 23 < 9 else c[0])


# ---------------------------------------------------------------- Vitor: boxe e CSS
GUARDA = dict(quadril=(0, -35), tronco=9, cabeca=1, pe_perto=(-14, -3), pe_longe=(14, -3), mao_perto=(15, -56), mao_longe=(28, -64))
SOMBRA = tons("#0d0818", "#180f2c", "#2b1c4d")
SO_A_SOMBRA = dict(pele=SOMBRA, cor_cabelo=SOMBRA, camisa=SOMBRA, manga=SOMBRA, punho=SOMBRA, barra=None, estampa=None, calca=SOMBRA, tenis=SOMBRA, cadarco=SOMBRA, sola=SOMBRA, luvas=SOMBRA, faixa=SOMBRA,
                   logo=False, rosto=False, olhar=cor("#f3e9ff"), na_cabeca=None, no_peito=None, mochila=None)


def opacidade(im, quanto):
    """opacity do CSS: 1 aparece inteiro, 0 some."""
    im = im.copy()
    im.putalpha(im.getchannel("A").point(lambda a: round(a * quanto)))
    return im


def achatar(im, quanto):
    """A figura sobe do chao: 1 e a altura de sempre."""
    alto = max(1, round(CHAO * quanto))
    novo = Image.new("RGBA", im.size)
    novo.paste(im.crop((0, 0, LARG, CHAO)).resize((LARG, alto), Image.NEAREST), (0, CHAO - alto))
    return novo


def espera_vitor(d):
    """Postura de boxe: guarda alta e pulinhos na ponta dos pes."""
    quadros = []
    for i in range(8):
        a, b = math.sin(math.pi * i / 4), abs(math.sin(math.pi * i / 4))
        quadros.append(d(**{**GUARDA, "quadril": (a * 1.2, -34.4 - b * 2.6), "pe_perto": (-14 + a, -3 - max(0, b - 0.6) * 4), "pe_longe": (14 + a, -3 - max(0, b - 0.6) * 3), "pe_ang": (16 * b, 5 * b),
                            "mao_perto": (15 + a, -56 - b * 1.6), "mao_longe": (28 + a * 2.4, -64 + a * 2 - b)}, balanco=i))
    return quadros


def golpe_flex(d):
    """7 quadros, ativa no 3o: mostra os musculos dos dois bracos. Flex, como no display."""
    forca = dict(quadril=(0, -36), tronco=-3, cabeca=2, pe_perto=(-16, -3), pe_longe=(16, -3), cotovelo=(-1, 1), humor="riso")
    alto = dict(**forca, mao_perto=(-13, -77), mao_longe=(19, -78))
    baixo = dict(**forca, mao_perto=(-12, -73), mao_longe=(20, -74))
    luz = lambda r: juntar(brilho(-14, -92, r), brilho(23, -93, r))
    return [d(quadril=(-1, -34), tronco=12, cabeca=6, mao_perto=(16, -42), mao_longe=(21, -44), humor="bravo"),
            d(quadril=(0, -35), tronco=3, mao_perto=(-18, -58), mao_longe=(27, -60), cotovelo=(-1, 1), humor="bravo", balanco=1),
            d(**alto, balanco=2, efeito=luz(9)), d(**baixo, balanco=3, efeito=luz(6)), d(**alto, balanco=4, efeito=luz(8)), d(**baixo, balanco=5, efeito=luz(4)),
            d(**GUARDA, balanco=6)]


def solta_quadrado(d):
    """6 quadros, solta no 3o: joga os bracos para cima e o quadrado nasce."""
    alto = dict(quadril=(7, -38), tronco=5, cabeca=-6, pe_perto=(-14, -3), pe_longe=(20, -3), pe_ang=(18, 0), mao_perto=(28, -84), mao_longe=(33, -78), humor="grito")
    return [d(quadril=(-2, -32), tronco=14, cabeca=6, mao_perto=(-6, -36), mao_longe=(18, -40), humor="bravo"),
            d(quadril=(-3, -27), tronco=22, cabeca=8, mao_perto=(-10, -24), mao_longe=(16, -28), humor="bravo", balanco=1),
            d(**alto, balanco=2, efeito=juntar(arco(6, -56, 44, 120, 40, 8, RASTRO_ROXO), brilho(38, -92, 10))), d(**alto, balanco=3, efeito=brilho(39, -94, 6)),
            d(quadril=(4, -36), tronco=9, mao_perto=(24, -70), mao_longe=(32, -68), humor="bravo", balanco=4), d(**GUARDA, balanco=5)]


def centraliza_div(d):
    """9 quadros, puxa no 6o: junta forca embaixo e ergue os bracos, levando o outro junto."""
    def junta(k):
        return d(quadril=(-2, -29 + k % 2), tronco=17, cabeca=5, pe_perto=(-16, -3), pe_longe=(17, -3), mao_perto=(9, -33 - k % 2), mao_longe=(20, -35 + k % 2), humor="bravo", balanco=k,
                 troca=dict(afro=1 + k * 0.07), efeito=juntar(brilho(17, -41, 5 + k * 2), anel(30 - k * 5, -26, 3, RASTRO_ROXO, 1)))
    alto = dict(quadril=(1, -39), tronco=-5, cabeca=-8, pe_perto=(-11, -3), pe_longe=(13, -3), pe_ang=(16, 10), mao_perto=(-11, -88), mao_longe=(21, -89), humor="grito")
    return [junta(0), junta(1), junta(2), junta(3),
            d(quadril=(-1, -33), tronco=6, mao_perto=(-8, -56), mao_longe=(26, -58), humor="grito", balanco=4, troca=dict(afro=1.3)),
            d(**alto, balanco=5, troca=dict(afro=1.35), efeito=juntar(brilho(-12, -103, 10), brilho(24, -104, 10), arco(6, -56, 46, 150, 25, 8, RASTRO_ROXO))),
            d(**alto, balanco=6, troca=dict(afro=1.3), efeito=juntar(brilho(-12, -103, 6), brilho(24, -104, 6))),
            d(**{**alto, "quadril": (1, -37)}, balanco=7, troca=dict(afro=1.15)), d(**GUARDA, balanco=8)]


def forte_giro(d):
    """Spinning back kick, 7 quadros, acerta no 4o: gira de costas e chuta com o calcanhar."""
    b = dict(humor="bravo")
    costas = lambda **m: virar(d(olha_tras=True, **b, **m))
    vento = lambda r, m: juntar(anel(r, -44, 5, RASTRO_PRATA, m), anel(r * 0.8, -30, 3, RASTRO_PRATA, m))
    chute = dict(quadril=(-13, -40), tronco=42, cabeca=-26, pe_perto=(-48, -53), pe_longe=(-7, -3), pe_ang=(84, 0), mao_perto=(20, -58), mao_longe=(22, -66))
    return [d(quadril=(2, -33), tronco=16, cabeca=4, pe_longe=(18, -3), mao_perto=(20, -50), mao_longe=(22, -58), **b),
            costas(quadril=(-1, -35), tronco=6, pe_perto=(-9, -3), pe_longe=(8, -3), mao_perto=(12, -56), mao_longe=(20, -60), balanco=1, fundo=vento(34, -1), efeito=vento(34, 1)),
            costas(quadril=(-6, -38), tronco=24, cabeca=-14, pe_perto=(-14, -27), pe_longe=(-4, -3), pe_ang=(60, 0), mao_perto=(16, -56), mao_longe=(24, -62), balanco=2, fundo=vento(30, -1), efeito=vento(30, 1)),
            costas(**chute, balanco=3, efeito=juntar(risco(-40, -12, (-60, -50, -42), RASTRO_PRATA), impacto(-59, -54, 17, RASTRO))),
            costas(**chute, balanco=4, efeito=impacto(-60, -54, 10, RASTRO)),
            costas(quadril=(-7, -37), tronco=22, cabeca=-12, pe_perto=(-20, -25), pe_longe=(-4, -3), pe_ang=(50, 0), mao_perto=(16, -56), mao_longe=(24, -62), balanco=5),
            d(**GUARDA, balanco=6, **b)]


def especial_css(d):
    """Mr. Css, 20 quadros, acerta no 15o. Levanta os bracos, o cabelo cresce, flutua e some. Volta como uma sombra."""
    b = dict(humor="bravo")
    def ergue(sobe, afro, k, **m):
        return d(**{**dict(quadril=(0, -36 - sobe), tronco=-3, cabeca=-4, pe_perto=(-9 + min(sobe, 5) * 0.4, -3 - sobe), pe_longe=(9 - min(sobe, 5) * 0.4, -4 - sobe * 1.1), pe_ang=(min(sobe, 9) * 4, min(sobe, 9) * 3),
                        mao_perto=(-15, -82 - sobe), mao_longe=(20, -83 - sobe), balanco=k, humor="grito"), **m}, troca=dict(afro=afro))
    voa = lambda k: ergue(17 + math.sin(k) * 1.4, 1.95, k)
    def vulto(afro=1.6, **m):
        return d(**{**dict(quadril=(-1, -37), tronco=4, cabeca=6, pe_perto=(-9, -3), pe_longe=(10, -3), mao_perto=(-16, -78), mao_longe=(27, -76)), **m}, troca={**SO_A_SOMBRA, "afro": afro})
    assusta = dict(quadril=(2, -38), tronco=9, cabeca=7, pe_ang=(14, 0), mao_perto=(-13, -84), mao_longe=(31, -83))
    nada = Image.new("RGBA", (LARG, ALT))
    return [d(quadril=(0, -31), tronco=14, cabeca=8, mao_perto=(10, -34), mao_longe=(18, -38), **b),
            ergue(0, 1.1, 1), ergue(3, 1.3, 2), ergue(8, 1.55, 3), ergue(13, 1.8, 4), voa(0), voa(1.6), voa(3.2),
            opacidade(voa(4), 0.66), opacidade(voa(4.6), 0.3), nada,
            opacidade(achatar(vulto(1.2), 0.3), 0.8), achatar(vulto(1.4), 0.65), vulto(), vulto(1.7, **assusta), vulto(1.7, **assusta, balanco=1), vulto(1.6, **assusta, balanco=2),
            ergue(0, 1.35, 1, mao_perto=(20, -70), mao_longe=(29, -70), humor="riso"), d(**GUARDA, humor="riso", troca=dict(afro=1.15)), d(**GUARDA, humor="riso", balanco=1)]


def notebook(t, P):
    """Aberto no colo, com a tela virada para quem digita."""
    t.colar(capsula(P((5, -19)), P((21, -20)), 1.4, 1.4, ACO))
    tampa = {}
    for i in range(17):
        for k in range(3): tampa[round(P((21 + i * 0.42 + k, 0))[0]), round(P((0, -21 - i))[1])] = ACO[2] if k == 2 else ACO[1] if k else cor("#8fe8ff")
    t.colar(tampa)
    for x, y in ((25, -29), (26, -29), (25, -30), (26, -30)): t.ponto(*P((x + 1, y)), ACO[0])
    for i in range(18):                                          # luz da tela, so onde nao tem nada
        for x in range(12 - i // 4, 21 + i // 3):
            q = tuple(round(n) for n in P((x, -21 - i)))
            if not t.px[q][3]: t.px[q] = (170, 240, 255, 40 + (x - 8) * 7)


def vitoria_vitor(d):
    """Senta no chao com o notebook no colo, digitando no ritmo. As setas de tras quem desenha e o jogo."""
    quadros = []
    for i in range(8):
        s, bate = math.sin(math.pi * i / 2), i % 2
        def cena(t, P, atras):
            if atras: return notebook(t, P)
            for x in (-31, -20): luva(t, P((x, -4)), 90 if x < -25 else 78, VERMELHO, BRANCO)
        quadros.append(d(quadril=(-8, -9.5), tronco=5, cabeca=9 + s * 3, pe_perto=(27, -5), pe_longe=(20, -4), pe_ang=(-72, -50), mao_perto=(9, -21 - bate * 2), mao_longe=(14, -21 - (1 - bate) * 2),
                         humor="riso" if i in (3, 7) else "normal", troca=dict(luvas=None), efeito=cena, balanco=i))
    return quadros


def especial_chutes(d):
    b = dict(humor="bravo")
    chute = lambda pe, ang, k, *ef: d(quadril=(6, -38), tronco=-28, pe_perto=pe, pe_longe=(2, -3), pe_ang=(ang, 0), mao_perto=(-20, -52), mao_longe=(10, -66), balanco=k, efeito=juntar(*ef), **b)
    r = lambda ys: risco(20, 62, ys, RASTRO)
    return carga(d, RASTRO, mao_perto=(8, -58), mao_longe=(22, -64)) + [
        chute((43, -44), -20, 1, r((-62, -34)), impacto(54, -46, 9, RASTRO)),
        chute((41, -62), -60, 2, r((-46, -34)), impacto(54, -46, 6, RASTRO), impacto(55, -70, 11, RASTRO)),
        chute((44, -52), -40, 3, r((-72, -36)), impacto(60, -54, 20, RASTRO), impacto(50, -78, 8, RASTRO), impacto(52, -30, 8, RASTRO)),
        chute((43, -40), -15, 4, r((-66, -54)), impacto(56, -40, 12, RASTRO), impacto(62, -62, 8, RASTRO)),
        chute((41, -62), -60, 5, impacto(55, -70, 9, RASTRO)),
        d(quadril=(2, -37), tronco=-6, pe_perto=(4, -14), pe_longe=(2, -3), mao_perto=(0, -54), mao_longe=(20, -62), **b)]


def especial_livros(d):
    capa, rastro = ROXO, RASTRO_ROXO
    ergue = dict(quadril=(-2, -36), tronco=-6, cabeca=-8, mao_perto=(6, -92), mao_longe=(22, -84), humor="bravo", item=livro(0, 1.1, capa))
    aponta = dict(quadril=(4, -35), tronco=12, pe_longe=(19, -3), mao_perto=(38, -66), mao_longe=(14, -52), humor="bravo", item=livro(80, 1.1, capa))
    A, B, C, D = AZUL, LARANJA, BRANCO, VERDE
    return carga(d, rastro, **{k: v for k, v in ergue.items() if k != "humor"}) + [
        d(**ergue, balanco=2, efeito=livros_no_ar((48, -132, 20, A), (78, -124, -30, B), (104, -134, 50, C))),
        d(**aponta, balanco=3, efeito=livros_no_ar((50, -96, 60, A), (80, -84, 10, B), (106, -100, 90, C), (66, -128, -20, D))),
        d(**aponta, balanco=4, efeito=juntar(impacto(58, -46, 14, rastro), impacto(96, -40, 18, rastro), livros_no_ar((52, -56, 110, A), (82, -40, 50, B), (110, -62, 140, C), (72, -90, 30, D)))),
        d(**aponta, balanco=5, efeito=juntar(impacto(74, -24, 13, rastro), livros_no_ar((54, -14, 160, A), (86, -10, 80, B), (112, -22, 190, C), (74, -48, 70, D)), poeira(94, 5))),
        d(**aponta, balanco=6, efeito=juntar(livros_no_ar((56, -6, 180, A), (88, -6, 90, B), (114, -6, 184, C), (74, -14, 100, D)), poeira(76, 6))),
        d(quadril=(1, -37), tronco=6, mao_perto=(20, -52), item=livro(60, 1.1, capa), efeito=livros_no_ar((56, -5, 180, A), (88, -5, 90, B), (114, -5, 184, C)))]


def especial_agua(d):
    abre = dict(quadril=(4, -34), tronco=10, pe_perto=(-16, -3), pe_longe=(20, -3), mao_perto=(36, -58), mao_longe=(26, -52), humor="bravo", item=garrafa(90, 1.2))
    return carga(d, RASTRO_AGUA, mao_perto=(14, -54), item=garrafa(10, 1.2)) + [
        d(quadril=(-4, -34), tronco=-8, mao_perto=(-10, -70), mao_longe=(20, -60), item=garrafa(-20, 1.2), humor="bravo", balanco=2),
        d(**abre, balanco=3, efeito=jato(64, 80, -58, 6, 1)), d(**abre, balanco=4, efeito=juntar(jato(64, 112, -58, 13, 2), impacto(112, -56, 20, RASTRO_AGUA))),
        d(**abre, balanco=5, efeito=jato(64, 122, -57, 14, 3)), d(**abre, balanco=6, efeito=jato(66, 104, -52, 7, 4)),
        d(quadril=(1, -37), tronco=6, mao_perto=(20, -48), item=garrafa(150, 1.2))]


def especial_carregado(d):
    """Modelo neutro, usado no kit de quem vai desenhar."""
    b = dict(humor="bravo")
    soco = dict(quadril=(13, -32), tronco=28, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(51, -58), mao_longe=(0, -52))
    return carga(d, RASTRO) + [
        d(quadril=(-7, -32), tronco=-12, mao_perto=(-24, -50), mao_longe=(20, -62), balanco=2, fundo=aura(56, RASTRO), **b),
        d(quadril=(4, -33), tronco=12, pe_longe=(20, -3), mao_perto=(20, -56), mao_longe=(8, -54), balanco=3, **b),
        d(**soco, balanco=4, efeito=juntar(risco(0, 44, (-74, -44), RASTRO), impacto(72, -58, 26, RASTRO)), **b),
        d(**soco, balanco=5, efeito=impacto(74, -58, 18, RASTRO), **b),
        d(quadril=(9, -34), tronco=18, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(38, -56), mao_longe=(6, -54), balanco=6, **b),
        d(quadril=(2, -36), tronco=8, mao_perto=(20, -56), balanco=7, **b)]


# ---------------------------------------------------------------- defesa: 2 quadros que se repetem
def defesa_bracos(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=8, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(17, -72 + i), mao_longe=(20, -66 + i), humor="bravo", balanco=i * 2) for i in range(2)]


def defesa_mochila(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(15, -70 + i), mao_longe=(20, -50 + i), humor="bravo", costas=False,
              item=mochila_na_mao(145), balanco=i * 2) for i in range(2)]


def defesa_livro(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(19, -62 + i), mao_longe=(20, -52 + i), humor="bravo",
              item=livro(84, 1.45, ROXO), balanco=i * 2) for i in range(2)]


# ---------------------------------------------------------------- Lucas: binlada, seringa e gigachad
CAVEIRA = """r.rr.rr.r.r
rr.r.r.rr.r
...........
..olloor...
.olloooro..
.oooooorr..
.r..or..r..
.r..or..r..
.orr.oorr..
..ooooor...
..o.o.r....
..r.o.r....""".split()
ESTAMPA = [cor("#e8552c"), cor("#ffa24a")]
RASTRO_BINLADA = [cor("#8f1420"), cor("#ff4b3e"), cor("#ffe3d6")]
CESIO = [cor("#1c7a2c"), cor("#4fe05a"), cor("#d8ffc8")]
ANATOMICA = dict(quadril=(0, -37), tronco=0, cabeca=0, pe_perto=(-7, -3), pe_longe=(7, -3), mao_perto=(-17, -35), mao_longe=(16, -35))


def caveira(t, local):
    """A estampa do moletom: o nome da banda em vermelho e a caveira laranja embaixo."""
    for i, linha in enumerate(CAVEIRA):
        for j, c in enumerate(linha):
            if c != ".": t.ponto(*local(20 - i, j - 2.6), {"r": VERMELHO[1], "o": ESTAMPA[0], "l": ESTAMPA[1]}[c])


def oculos_na_mao(ang):
    def item(t, m, v):
        a, b = polar(m, ang, 5), polar(m, ang, 12)
        for o in (a, b):
            for g in range(0, 360, 30): t.ponto(*polar(o, g, 3), LINHA)
            t.ponto(o[0] - 1, o[1] - 1, BRANCO[2])
    return item


def espera_lucas(d, chad=False):
    """Posicao anatomica: em pe, reto, bracos ao lado do corpo e as palmas para a frente. O chad faz o mesmo de peito estufado."""
    s = lambda i: math.sin(math.pi * i / 4)
    if chad: return [d(**{**ANATOMICA, "quadril": (0, -37.4 + s(i) * 0.8), "tronco": -5, "cabeca": -2, "pe_perto": (-10, -3), "pe_longe": (10, -3), "mao_perto": (-18, -37 + s(i)), "mao_longe": (17, -37 + s(i))}, cotovelo=(1, -1), balanco=i) for i in range(8)]
    return [d(**{**ANATOMICA, "quadril": (0, -37 + s(i) * 0.7), "mao_perto": (-17, -35 + s(i)), "mao_longe": (16, -35 + s(i))}, balanco=i) for i in range(8)]


def injecao(t, m, pele):
    """Uma seringa na mao fechada, com a agulha para a frente."""
    x, y = m
    t.colar(capsula((x - 7, y), (x, y), 0.8, 0.8, ACO))
    t.colar(capsula((x - 7, y - 2), (x - 7, y + 2), 0.9, 0.9, ACO))
    for k in range(9): t.ponto(x + 12 + k, y, ACO[2 if k % 3 else 1])
    t.colar(capsula((x + 3, y), (x + 11, y), 2.5, 2.5, BRANCO))
    t.colar(capsula((x + 5, y), (x + 10.5, y), 1.6, 1.6, CESIO), None)
    t.colar(capsula(m, m, 3.6, 3.4, pele))


def punhos(lista, rastro):
    """As seringas que ficaram para tras: de tao rapido, parece que ele tem varios bracos."""
    def efeito(t, P):
        for x, y, comp in lista:
            m = P((x, y))
            for k in (-2, 0, 2):
                for i in range(comp): t.ponto(m[0] - comp + i, m[1] + k, rastro[min(2, i * 3 // comp)])
            injecao(t, m, PELES["morena"])
    return frente(efeito)


def golpe_rajada(d, r=RASTRO_BINLADA):
    """Rajada de binlada: oito injecoes sem parar, uma por quadro, com uma seringa em cada mao. 12 quadros, acerta do 3o ao 10o."""
    b = dict(humor="grito")
    na_mao = lambda x, y: frente(lambda t, P: injecao(t, P((x, y)), PELES["morena"]))
    segura = lambda t, m, v: injecao(t, m, v["pele"])
    alturas = (-72, -52, -64, -78, -46, -68, -56, -74)
    quadros = [d(quadril=(-3, -34), tronco=-4, mao_perto=(-9, -50), mao_longe=(12, -50), item=segura, humor="bravo"),
               d(quadril=(-5, -32), tronco=-8, mao_perto=(-16, -52), mao_longe=(6, -54), balanco=1, fundo=aura(46, r), item=segura, efeito=na_mao(6, -54), humor="bravo")]
    for i, y in enumerate(alturas):
        soca = dict(mao_perto=(36, y), mao_longe=(12, -56)) if i % 2 == 0 else dict(mao_perto=(6, -54), mao_longe=(37, y))
        resto = [(31 - k * 4, alturas[(i + 2 + k * 2) % 8] + k, 9 - k) for k in range(3)]
        quadros.append(d(quadril=(8 + i % 2, -33), tronco=16 + i % 2 * 3, pe_perto=(-20, -3), pe_longe=(24, -3), balanco=i + 2, **soca,
                         item=segura, efeito=juntar(punhos(resto, r), na_mao(36 + i % 2, y), impacto(58, y, 13 if i == 7 else 8, r)), **b))
    return quadros + [d(quadril=(5, -34), tronco=12, pe_perto=(-16, -3), pe_longe=(18, -3), mao_perto=(28, -56), mao_longe=(16, -54), balanco=10, item=segura, humor="bravo"),
                      d(quadril=(1, -36), tronco=4, mao_perto=(10, -46), mao_longe=(18, -48), balanco=11, humor="bravo")]


def forte_te_peguei(d):
    """Te peguei!!: salto longo para cima, some, e aparece nas costas do outro ja com o soco armado. 9 quadros, acerta no 7o.
    Quem leva ele para as costas do outro e o jogo (golpe com surge, em lutador.js). No 5o quadro nao tem ninguem."""
    b, p = dict(humor="bravo"), RASTRO_PRATA
    soco = dict(quadril=(11, -33), tronco=26, pe_perto=(-20, -3), pe_longe=(27, -3), pe_ang=(14, 0), mao_perto=(47, -60), mao_longe=(-3, -52), humor="grito")
    return [d(quadril=(-2, -29), tronco=14, mao_perto=(-12, -36), mao_longe=(16, -36), **b),
            d(quadril=(-3, -21), tronco=24, cabeca=-8, pe_perto=(-14, -3), pe_longe=(12, -3), mao_perto=(-24, -30), mao_longe=(4, -28), balanco=1, efeito=poeira(0, 5), **b),
            d(quadril=(0, -46), tronco=2, cabeca=-10, pe_perto=(-6, -8), pe_longe=(4, -12), pe_ang=(60, 60), mao_perto=(8, -100), mao_longe=(-6, -38), balanco=2, efeito=risco(-14, 12, (-2, 2, 6), p), **b),
            opacidade(d(quadril=(0, -48), tronco=0, cabeca=-10, pe_perto=(-4, -10), pe_longe=(3, -13), pe_ang=(70, 70), mao_perto=(4, -102), mao_longe=(-6, -40), balanco=3, efeito=brilho(0, -60, 16, p), **b), 0.5),
            Image.new("RGBA", (LARG, ALT)),
            d(quadril=(-4, -32), tronco=2, pe_perto=(-17, -3), pe_longe=(14, -3), mao_perto=(-22, -54), mao_longe=(20, -58), balanco=5, humor="riso", efeito=brilho(-24, -58, 9, p)),
            d(**soco, balanco=6, efeito=juntar(risco(-20, 36, (-70, -58, -48), RASTRO), impacto(58, -60, 18, RASTRO))),
            d(**soco, balanco=7, efeito=impacto(58, -60, 11, RASTRO)),
            d(quadril=(3, -35), tronco=10, pe_longe=(17, -3), mao_perto=(20, -50), mao_longe=(14, -52), balanco=8, **b)]


def seringa(ang, cheia=1.0, tam=1.0):
    """Seringa gigante com o liquido verde do cesio. cheia = quanto ainda falta injetar."""
    def item(t, m, v):
        P = lambda k, lado=0: polar(polar(m, ang, k * tam), ang + 90, lado * tam)
        t.colar(capsula(P(-13 * cheia - 3), P(0), 1, 1, ACO))                                      # embolo
        t.colar(capsula(P(-13 * cheia - 4, -4), P(-13 * cheia - 4, 4), 1.4, 1.4, ACO))
        t.colar(capsula(P(0, -5.4), P(0, 5.4), 1.3, 1.3, ACO))
        for k in range(36): t.ponto(*P(21 + k / 3), ACO[2 if k % 3 else 1])                        # agulha
        t.colar(capsula(P(2), P(19), 4.4 * tam, 4.4 * tam, BRANCO))
        if cheia > 0.08: t.colar(capsula(P(19 - 16 * cheia), P(19), 3.3 * tam, 3.3 * tam, CESIO), None)
        for k in (6, 10, 14): t.ponto(*P(k, 3), LINHA); t.ponto(*P(k, 2), LINHA)
        t.colar(capsula(m, m, 2.9, 2.9, v["pele"]))
    return item


def especial_seringa(d):
    """Seringa cesio 137: tira do bolso, ergue brilhando, enfia no outro, aperta ate o fim e ri. 15 quadros, acerta no 8o."""
    b = dict(humor="bravo")
    r = CESIO
    firme = dict(quadril=(10, -32), tronco=22, pe_perto=(-20, -3), pe_longe=(27, -3), pe_ang=(14, 0), mao_perto=(40, -54), mao_longe=(24, -58))
    alto = dict(quadril=(0, -36), tronco=-4, cabeca=-6, mao_perto=(14, -84), mao_longe=(20, -52), humor="riso")
    return carga(d, r, mao_perto=(-6, -36), mao_longe=(18, -46)) + [
        d(quadril=(-1, -35), tronco=8, cabeca=12, mao_perto=(-6, -33), mao_longe=(20, -46), balanco=2, **b),                # a mao no bolso
        d(quadril=(-1, -36), tronco=2, cabeca=6, mao_perto=(8, -50), mao_longe=(20, -46), item=seringa(40), balanco=3, **b),
        d(**alto, item=seringa(20), balanco=4, fundo=aura(50, r, 7), efeito=brilho(24, -108, 9, r)),
        d(**alto, item=seringa(20), balanco=5, fundo=aura(56, r, 17), efeito=brilho(24, -108, 13, r)),
        d(quadril=(-6, -33), tronco=-10, pe_perto=(-18, -3), pe_longe=(16, -3), mao_perto=(-16, -58), mao_longe=(24, -60), item=seringa(84), balanco=6, **b),
        d(**firme, item=seringa(92), balanco=7, humor="grito", efeito=juntar(risco(-24, 26, (-66, -56, -46), r), impacto(72, -53, 14, r))),
        d(**firme, item=seringa(92, 0.7), balanco=8, humor="grito", efeito=impacto(72, -53, 10, r)),
        d(**firme, item=seringa(92, 0.35), balanco=9, humor="riso", efeito=impacto(72, -53, 13, r)),
        d(**firme, item=seringa(92, 0), balanco=10, humor="riso", efeito=impacto(72, -53, 17, r)),
        d(quadril=(2, -35), tronco=4, mao_perto=(20, -50), mao_longe=(22, -50), item=seringa(60, 0), balanco=11, humor="riso"),
        d(quadril=(-1, -37), tronco=-8, cabeca=-6, mao_perto=(-8, -40), mao_longe=(36, -64), item=seringa(150, 0), balanco=12, humor="riso"),      # aponta e ri
        d(quadril=(-1, -36), tronco=-5, cabeca=-2, mao_perto=(-8, -40), mao_longe=(37, -63), item=seringa(150, 0), balanco=13, humor="riso"),
        d(quadril=(0, -37), tronco=2, mao_perto=(-6, -38), mao_longe=(22, -48), balanco=14)]


def rebolado(d):
    """Vitoria: rebola lentinho, com as maos para cima, de um lado para o outro. 8 quadros."""
    quadros = []
    for i in range(8):
        s, c = math.sin(math.pi * i / 4), math.cos(math.pi * i / 4)
        quadros.append(d(quadril=(s * 6, -34.5 + abs(s) * 1.5), tronco=-s * 11, cabeca=s * 7, pe_perto=(-10, -3), pe_longe=(10, -3), mao_perto=(-13 + s * 3, -74 + c * 4), mao_longe=(18 + s * 3, -76 - c * 4), cotovelo=(-1, 1), humor="riso", balanco=i))
    return quadros


def passinho_triste(d):
    """Depois de cair, senta, levanta e danca o passinho do sabor chorando. 11 quadros a mais na derrota; os 8 ultimos se repetem."""
    t = dict(humor="triste")
    quadros = [d(quadril=(-10, -9), tronco=-40, cabeca=-24, pe_perto=(24, -4), pe_longe=(27, -5), pe_ang=(-30, -30), mao_perto=(-38, -8), mao_longe=(-20, -10), humor="dor"),
               d(quadril=(-7, -17), tronco=22, cabeca=16, pe_perto=(-13, -3), pe_longe=(13, -3), mao_perto=(6, -12), mao_longe=(18, -18), balanco=1, **t),
               d(quadril=(0, -36), tronco=6, cabeca=12, pe_perto=(-6, -3), pe_longe=(7, -3), mao_perto=(-6, -33), mao_longe=(14, -33), balanco=2, **t)]
    for i in range(8):                                           # um pe cruza na frente e volta, e os bracos remam para o lado contrario
        k, lado = i % 4, 1 if i < 4 else -1
        abre = (0, 0.6, 1, 0.5)[k]
        frente_, tras = (7 + 13 * abre, -3 - (k == 1) * 7), (-7 - 4 * abre, -3)
        pes = dict(pe_perto=tras, pe_longe=frente_) if lado > 0 else dict(pe_perto=(-7 - 13 * abre, -3 - (k == 1) * 7), pe_longe=(7 + 4 * abre, -3))
        quadros.append(d(quadril=(-lado * abre * 4, -35 + (k in (1, 3)) * -1.5 + (k == 2) * 2), tronco=lado * abre * 9, cabeca=6 - lado * abre * 5, **pes,
                         mao_perto=(-6 - lado * abre * 17, -46 - abre * (7 if lado > 0 else -4)), mao_longe=(16 - lado * abre * 15, -48 - abre * (-4 if lado > 0 else 9)), balanco=i + 3, **t))
    return quadros


def transformacao(d):
    """Com 25% de vida: segura os oculos, tira, joga fora e estufa o peito. 10 quadros."""
    sem = dict(troca=dict(oculos=None))
    chad = dict(troca=dict(oculos=None, chad=True, largo=2.6), humor="chad")
    r = [cor("#c98a1e"), cor("#ffd75e"), cor("#fff8dc")]
    estufa = dict(quadril=(0, -37.5), tronco=-9, cabeca=-5, pe_perto=(-11, -3), pe_longe=(11, -3), cotovelo=(1, -1))
    return [d(quadril=(0, -36), tronco=6, cabeca=12, mao_perto=(-10, -34), mao_longe=(14, -36), humor="dor"),
            d(quadril=(0, -36), tronco=6, cabeca=10, mao_perto=(21, -68), mao_longe=(14, -36), balanco=1),
            d(quadril=(0, -36), tronco=4, cabeca=8, mao_perto=(24, -67), mao_longe=(14, -36), balanco=2),
            d(quadril=(0, -36.5), tronco=2, cabeca=4, mao_perto=(28, -58), mao_longe=(14, -36), item=oculos_na_mao(80), balanco=3, **sem),
            d(quadril=(0, -37), tronco=0, cabeca=0, mao_perto=(-24, -62), mao_longe=(14, -36), item=oculos_na_mao(-60), balanco=4, **sem),
            d(**estufa, mao_perto=(-18, -36), mao_longe=(17, -36), balanco=5, fundo=aura(46, r), **chad),
            d(**{**estufa, "tronco": -12}, mao_perto=(-20, -38), mao_longe=(18, -38), balanco=6, fundo=aura(54, r, 10), efeito=brilho(22, -92, 9, r), **chad),
            d(**{**estufa, "tronco": -12}, mao_perto=(-20, -38), mao_longe=(18, -38), balanco=7, fundo=aura(60, r, 4), efeito=brilho(22, -92, 13, r), **chad),
            d(**{**estufa, "tronco": -10}, mao_perto=(-19, -37), mao_longe=(18, -37), balanco=8, fundo=aura(54, r, 14), efeito=brilho(22, -92, 8, r), **chad),
            d(**{**estufa, "tronco": -6}, mao_perto=(-18, -37), mao_longe=(17, -37), balanco=9, **chad)]


def mogador(v, pasta):
    """Os dois modos do Lucas: o de sempre e, dentro de chad/, sem oculos, de rosto gigachad e peito estufado."""
    corpo = {**{k: x for k, x in v.items() if k != "folhas"}, "golpe": golpe_rajada, "forte": forte_te_peguei, "especial": especial_seringa, "defesa": defesa_bracos, "vitoria": rebolado, "depois_de_cair": passinho_triste}
    personagem({**corpo, "parado": espera_lucas, "extras": {"transformar": transformacao}}, pasta)
    serio = lambda v, **m: desenhar(v, **{**m, "humor": "chad" if m.get("humor") in ("normal", "bravo", "riso") else m.get("humor", "chad")})
    personagem({**corpo, "oculos": None, "chad": True, "largo": 2.6, "pinta": serio, "parado": lambda d: espera_lucas(d, True)}, pasta / "chad")


# ---------------------------------------------------------------- Professor: kickboxing, aura e codigo
POATAN = dict(quadril=(-1, -35), tronco=4, cabeca=1, pe_perto=(-16, -3), pe_longe=(15, -3), mao_perto=(13, -63), mao_longe=(31, -62))
RASTRO_GO = [cor("#1a7fd0"), cor("#4fe0f5"), cor("#effffb")]
AURA = [cor("#e6fffa"), cor("#35c9f5"), cor("#1f86e0"), cor("#2fe58a"), cor("#17a866")]


def espera_professor(d):
    """Parado como quem estuda o outro: base larga, corpo quase imovel e a mao da frente medindo a distancia."""
    quadros = []
    for i in range(8):
        s, mede = math.sin(math.pi * i / 4), max(0, math.sin(math.pi * i / 4 - 0.6))
        quadros.append(d(**{**POATAN, "quadril": (-1 + s * 0.8, -35 + abs(s) * 0.8), "mao_perto": (13, -63 + s * 0.8), "mao_longe": (30 + mede * 5, -61 - mede * 2)}, balanco=math.pi * i / 4))
    return quadros


def soco_gancho(d, rastro):
    """No lugar do soco comum: um cruzado curto, com o cotovelo alto. 4 quadros, acerta no 2o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(8, -35), tronco=16, pe_perto=(-16, -3), pe_longe=(21, -3), pe_ang=(16, 0), mao_perto=(39, -69), mao_longe=(6, -58))
    return [d(quadril=(-3, -34), tronco=-4, mao_perto=(-13, -62), mao_longe=(26, -60), **b),
            d(**bate, balanco=1, efeito=juntar(arco(6, -48, 47, 14, 66, 8, rastro), impacto(50, -68, 11, rastro)), **b), d(**{**bate, "mao_perto": (39, -66)}, balanco=2, efeito=impacto(51, -66, 6, rastro), **b),
            d(**{**POATAN, "quadril": (2, -35), "mao_perto": (17, -58)}, balanco=3, **b)]


def esfera(x, y, r, paleta, fase=0):
    """Bola de energia, com faiscas em volta."""
    def efeito(t, P):
        (ox, oy), rnd, peca = P((x, y)), random.Random(fase), {}
        for i in range(-int(r) - 3, int(r) + 4):
            for j in range(-int(r) - 3, int(r) + 4):
                longe = math.hypot(i, j) + math.sin(math.atan2(j, i) * 9 + fase * 1.9) * r * 0.035 + math.sin(math.atan2(j, i) * 4 - fase) * r * 0.03
                if longe <= r: peca[round(ox + i), round(oy + j)] = paleta[2 if longe < r * 0.5 else 1 if longe < r * 0.8 else 0]
        t.colar(peca, None)
        for k in range(7):
            g, longe = fase * 37 + k * 51, r + 2 + rnd.uniform(0, r * 0.5)
            for e in range(int(2 + r * 0.3)): t.ponto(*polar((ox, oy), g + math.sin(e) * 5, longe + e), paleta[1 if e % 3 else 2])
    return frente(efeito)


def golpe_aura(d, rastro):
    """Farma Aura Six Seven: as duas maos sobem e descem, quatro socos seguidos e um direto cheio de energia. 9 quadros, acerta do 3o ao 7o."""
    b = dict(humor="bravo")
    base = dict(pe_perto=(-18, -3), pe_longe=(22, -3))
    fim = dict(quadril=(13, -33), tronco=26, pe_perto=(-21, -3), pe_longe=(29, -3), pe_ang=(14, 0), mao_perto=(51, -60), mao_longe=(-3, -54), humor="grito")
    return [d(quadril=(-2, -35), tronco=0, mao_perto=(20, -68), mao_longe=(27, -44), fundo=aura(42, rastro), humor="riso"),
            d(quadril=(-2, -35), tronco=0, mao_perto=(20, -44), mao_longe=(28, -72), balanco=1, fundo=aura(50, rastro, 10), humor="riso"),
            d(**base, quadril=(4, -35), tronco=8, mao_perto=(9, -62), mao_longe=(50, -68), balanco=2, efeito=juntar(risco(20, 44, (-70, -64), rastro), impacto(57, -68, 9, rastro)), **b),
            d(**base, quadril=(8, -34), tronco=19, mao_perto=(48, -62), mao_longe=(14, -60), balanco=3, efeito=juntar(risco(10, 40, (-66, -56), rastro), impacto(58, -62, 10, rastro)), **b),
            d(**base, quadril=(6, -35), tronco=8, mao_perto=(7, -58), mao_longe=(48, -76), balanco=4, efeito=juntar(arco(6, -50, 50, 5, 58, 6, rastro), impacto(56, -77, 10, rastro)), **b),
            d(**base, quadril=(8, -28), tronco=26, mao_perto=(44, -42), mao_longe=(15, -58), balanco=5, efeito=juntar(risco(12, 36, (-46, -38), rastro), impacto(54, -42, 10, rastro)), **b),
            d(**fim, balanco=6, fundo=aura(52, rastro, 5), efeito=juntar(risco(-24, 34, (-76, -68, -50, -44), rastro), impacto(66, -60, 24, rastro), esfera(52, -60, 9, rastro, 2))),
            d(**fim, balanco=7, efeito=juntar(impacto(68, -60, 15, rastro), esfera(52, -60, 6, rastro, 3))),
            d(**{**POATAN, "quadril": (4, -35), "tronco": 10, "mao_perto": (24, -56)}, balanco=8, **b)]


def forte_machado(d, rastro):
    """Chute Machado: a perna sobe reta ate em cima da cabeca e desce de calcanhar. 7 quadros, acerta no 4o."""
    b = dict(humor="bravo")
    desce = dict(quadril=(10, -33), tronco=20, cabeca=6, pe_perto=(45, -5), pe_longe=(6, -3), pe_ang=(-14, 0), mao_perto=(-16, -48), mao_longe=(22, -54), humor="grito")
    return [d(quadril=(-4, -31), tronco=14, mao_perto=(4, -50), mao_longe=(24, -56), **b),
            d(quadril=(2, -39), tronco=-14, pe_perto=(33, -58), pe_longe=(3, -3), pe_ang=(-86, 0), mao_perto=(-17, -54), mao_longe=(12, -62), balanco=1, efeito=arco(4, -38, 36, 150, 62, 7, rastro), **b),
            d(quadril=(4, -41), tronco=-24, cabeca=-8, pe_perto=(17, -77), pe_longe=(5, -3), pe_ang=(-140, 18), mao_perto=(-22, -52), mao_longe=(-2, -66), balanco=2,
              efeito=juntar(arco(4, -40, 42, 120, 24, 8, rastro), brilho(19, -88, 9, rastro[::-1])), **b),
            d(**desce, balanco=3, efeito=juntar(arco(6, -38, 56, 4, 128, 14, rastro), impacto(50, -8, 19, rastro), poeira(50, 6))),
            d(**desce, balanco=4, efeito=juntar(impacto(51, -7, 11, rastro), poeira(52, 8))),
            d(quadril=(5, -35), tronco=12, pe_perto=(27, -10), pe_longe=(4, -3), pe_ang=(8, 0), mao_perto=(2, -54), mao_longe=(26, -60), balanco=5, efeito=poeira(54, 5), **b),
            d(**POATAN, balanco=6, **b)]


def especial_raio(d, rastro):
    """Raio Desbugador, 18 quadros, dispara no 11o. Ergue os bracos, junta a energia em cima da cabeca e empurra tudo para a frente. O raio quem desenha e o jogo."""
    b = dict(humor="bravo")
    alto = lambda k, r: d(quadril=(0, -36 - k * 0.3), tronco=-3, cabeca=-5, pe_perto=(-15, -3), pe_longe=(15, -3), mao_perto=(-12 + k % 2, -86), mao_longe=(20 - k % 2, -87), balanco=k,
                          fundo=aura(48 + k * 2, rastro, k * 7), efeito=esfera(4, -100 - r * 0.6, r, rastro, k), humor="grito" if k > 5 else "bravo")
    atira = lambda k, r: d(quadril=(8 - k % 2, -32), tronco=13, pe_perto=(-23, -3), pe_longe=(24, -3), pe_ang=(16, 0), mao_perto=(47 - k % 2, -57), mao_longe=(48 - k % 2, -66), balanco=k,
                           efeito=esfera(56, -62, r, rastro, k), humor="grito")
    return carga(d, rastro, mao_perto=(8, -44), mao_longe=(19, -46)) + [
        d(quadril=(-1, -35), tronco=0, mao_perto=(-17, -62), mao_longe=(30, -64), balanco=2, fundo=aura(50, rastro, 14), **b),
        alto(3, 5), alto(4, 8), alto(5, 11), alto(6, 13.5), alto(7, 16), alto(8, 18),
        d(quadril=(-6, -33), tronco=-12, pe_perto=(-19, -3), pe_longe=(18, -3), mao_perto=(-13, -56), mao_longe=(2, -62), balanco=9, efeito=esfera(-10, -61, 11, rastro, 9), **b),
        atira(10, 13), atira(11, 12), atira(12, 13), atira(13, 11), atira(14, 8),
        d(quadril=(2, -35), tronco=8, mao_perto=(28, -50), mao_longe=(34, -56), balanco=15, efeito=esfera(44, -54, 3, rastro, 15), **b),
        d(quadril=(0, -37), tronco=-4, cabeca=-8, mao_perto=(4, -92), mao_longe=(-6, -46), balanco=16, fundo=aura(50, RASTRO_GO, 6), efeito=juntar(brilho(5, -103, 13, RASTRO_GO[::-1]), esfera(5, -97, 5, RASTRO_GO, 4)), humor="grito"),
        d(**POATAN, balanco=17, fundo=aura(56, RASTRO_GO, 16), **b)]


def vitoria_professor(d):
    """Joga coracoes para todos: junta as maos no peito e abre os bracos, para um lado e para o outro. 8 quadros."""
    def quadro(i):
        k, lado = i % 4, 1 if i < 4 else -1
        solta = [dict(mao_perto=(14, -52), mao_longe=(17, -54)), dict(mao_perto=(12, -56), mao_longe=(18, -57)),
                 dict(mao_perto=(32, -76), mao_longe=(29, -64)) if lado > 0 else dict(mao_perto=(-26, -74), mao_longe=(20, -62)),
                 dict(mao_perto=(34, -70), mao_longe=(31, -60)) if lado > 0 else dict(mao_perto=(-28, -68), mao_longe=(22, -58))][k]
        ar = [coracao(18, -56, 4 + k * 1.6)] if k < 2 else [coracao(lado * (42 + (k - 2) * 20), -84 - (k - 2) * 9, 6), coracao(lado * (36 + (k - 2) * 16), -104 - (k - 2) * 8, 4), coracao(lado * (50 + (k - 2) * 17), -62 - (k - 2) * 5, 4)]
        antes = [coracao(-lado * (78 + k * 13), -102 - k * 8, 5 - k), coracao(-lado * (66 + k * 11), -122 - k * 7, 3.4 - k * 0.6)] if k < 2 else []      # os da vez anterior ainda sobem
        return d(quadril=(lado * (k > 1) * 2, -36.5 + (k == 1)), tronco=(k > 1) * lado * 5 - 1, cabeca=-3 if k > 1 else 3, balanco=i, humor="riso", efeito=juntar(*ar, *antes), **solta)
    return [quadro(i) for i in range(8)]


LETRAS_DE_RAIVA = {"#": ".#.#.|#####|.#.#.|#####|.#.#.", "@": ".###.|#..##|#.#.#|#.##.|.##..", "!": "##|##|##|..|##", "%": "##..#|##.#.|..#..|.#.##|#..##", "*": "#.#.#|.###.|#####|.###.|#.#.#", "?": "###|..#|.##|...|.#."}


def balao(x, y, texto, treme=0):
    """Balao de xingamento, com o rabinho para a cabeca dele."""
    def efeito(t, P):
        ox, oy = P((x, y))
        larg = sum(len(LETRAS_DE_RAIVA[c].split("|")[0]) + 2 for c in texto) + 4
        peca = {(ox + i, oy + j): BRANCO[2] for i in range(larg) for j in range(13) if not (i in (0, larg - 1) and j in (0, 12))}
        for k in range(6): peca.update({(ox + 6 + k - i, oy + 12 + k): BRANCO[2] for i in range(5 - k if k < 5 else 1)})
        t.colar(peca)
        cx = ox + 3
        for n, c in enumerate(texto):
            linhas = LETRAS_DE_RAIVA[c].split("|")
            for j, linha in enumerate(linhas):
                for i, q in enumerate(linha):
                    if q == "#": t.ponto(cx + i, oy + 4 + j + ((n + treme) % 2), VERMELHO[1] if n % 2 else LINHA)
            cx += len(linhas[0]) + 2
    return frente(efeito)


def cabisbaixo(d):
    """Depois de cair, senta, abaixa a cabeca e xinga o FlutterFlow. 5 quadros a mais na derrota; os dois ultimos se repetem."""
    senta = dict(quadril=(-10, -9), pe_perto=(17, -3), pe_longe=(23, -3), mao_perto=(9, -20), mao_longe=(16, -22), humor="sono")
    return [d(quadril=(-10, -9), tronco=-46, cabeca=-30, pe_perto=(24, -4), pe_longe=(27, -5), pe_ang=(-30, -30), mao_perto=(-40, -8), mao_longe=(-20, -10), humor="dor"),
            d(**{**senta, "humor": "dor"}, tronco=2, cabeca=12, balanco=1), d(**senta, tronco=20, cabeca=38, balanco=2),
            d(**senta, tronco=22, cabeca=42, balanco=3, efeito=balao(24, -76, "#@!%")), d(**senta, tronco=21, cabeca=36, balanco=4, efeito=balao(24, -76, "*?#!", 1))]


def com_aura(v, **m):
    """A Forma Suprema: fogo azul e verde em volta do corpo em todos os quadros. O contorno sai so do corpo, sem os efeitos."""
    corpo = desenhar(v, **{**m, "efeito": None, "fundo": None})
    fase, tem = m.get("balanco", 0) * 1.3 + m.get("quadril", (0, 0))[0] * 0.2, corpo.getchannel("A").load()
    im = Image.new("RGBA", corpo.size)
    px = im.load()
    for x in range(1, LARG - 1):
        longe = 99
        alto = 6.5 + 3.4 * math.sin(x * 0.9 + fase * 2.2) + 2.4 * math.sin(x * 0.37 - fase * 1.4)      # cada lingua de fogo tem uma altura
        verde = math.sin(x * 0.16 + fase * 0.8) > 0
        for y in range(CHAO - 1, 0, -1):
            longe = 0 if tem[x, y] else longe + 1
            perto = min((k for k in (1, 2, 3) if (x + k < LARG and tem[x + k, y]) or (x - k >= 0 and tem[x - k, y])), default=9)
            f = min(longe / max(2.5, alto), (perto - 0.4) / 2.7)
            if 0 < f <= 1: px[x, y] = (AURA[0] if f < 0.3 else AURA[3 if verde else 1] if f < 0.66 else AURA[4 if verde else 2])[:3] + (235 if f < 0.3 else 205 if f < 0.66 else 130,)
    im.alpha_composite(desenhar(v, **m))
    return im


def programador(v, pasta):
    """Os dois modos do Professor: preso ao FlutterFlow e, dentro de go/, a Forma Suprema da Programacao."""
    corpo = {k: x for k, x in v.items() if k != "folhas"}
    def modo(rastro, destino, **muda):
        personagem({**corpo, **muda, "parado": espera_professor, "soco": lambda d: soco_gancho(d, rastro), "golpe": lambda d: golpe_aura(d, rastro), "forte": lambda d: forte_machado(d, rastro),
                    "especial": lambda d: especial_raio(d, rastro), "defesa": defesa_bracos, "vitoria": vitoria_professor, "depois_de_cair": cabisbaixo}, destino)
    modo(RASTRO_VERDE, pasta)
    modo(RASTRO_GO, pasta / "go", pinta=com_aura, iris=cor("#1fb4ff"))


cantiga = lambda ang: livro(ang, 1.1, tons("#1c5a3c", "#2f8a58", "#f0bf3c"))      # capa verde e dourada
mangas = lambda tam: lambda ang: livro(ang, tam, ROXO)
BRANCA = dict(camisa=BRANCO, punho=VERDE, manga=BRANCO, barra=None)          # os tres modelos de uniforme
LIMA = dict(camisa=BRANCO, punho=LIMAO, manga=LIMAO, barra=None)
LIMA_CHEIA = {**LIMA, "barra": LIMAO}
UNIFORMES = {"branca": BRANCA, "mangaverde": LIMA, "barraverde": LIMA_CHEIA}

# Visual de cada integrante. Com foto ou cartaz na pasta do Drive: ze, vitor, carol, baiano e lucas.
# Ana e Kevyn mandaram o proprio desenho.
ALUNOS = {
    "ze": dict(pele=PELES["dourada"], cabelo="cachos", cor_cabelo=CABELOS["cafe"], barba_rala=True, oculos="fino", **LIMA, calca=PRETO, calca_sempre=True, corte="longa", tenis=BRANCO,
               folhas=romantico),
    "vitor": dict(pele=PELES["parda"], cabelo="black", cor_cabelo=CABELOS["preto"], luvas=VERMELHO, **LIMA_CHEIA, calca=PRETO, corte="longa", tenis=BRANCO,
                  golpe=golpe_flex, forte=forte_giro, especial=especial_css, defesa=defesa_bracos, parado=espera_vitor, vitoria=vitoria_vitor, extras={"quadrado": solta_quadrado, "centralizar": centraliza_div}),
    # Carol: branca, magra e de oculos (descricao do Ze); o tom do cabelo vem da foto
    "carol": dict(pele=PELES["branca"], sombra_pele=0.84, magro=0.8, largo=-1.6, mao=3.1, cabelo="longo", cor_cabelo=CABELOS["chocolate"], oculos=True, **LIMA, calca=JEANS, corte="longa", tenis=VERMELHO, cadarco=BRANCO,
                  golpe=golpe_estocadas, forte=forte_ricochete, especial=especial_flecha, defesa=defesa_bracos, parado=espera_carol),
    "baiano": dict(pele=PELES["morena"], cabelo="cacheado", cor_cabelo=CABELOS["preto"], **BRANCA, calca=JEANS, corte="longa", tenis=BRANCO,
                   folhas=rede),
    # Lucas: feito pela ficha dele. O moletom da caveira e so da roupa dele; a calca larga vai com todas
    "lucas": dict(pele=PELES["morena"], cabelo="mullet", cor_cabelo=CABELOS["preto"], oculos=True, **BRANCA, calca=JEANS_ESCURO, calca_sempre=True, corte="larga", tenis=PRETO, cadarco=BRANCO,
                  roupa=dict(camisa=MOLETOM, manga=MOLETOM, punho=MOLETOM, barra=None, logo=False, moletom=True, careca=True, no_peito=caveira), folhas=mogador),
    # Aninha: feita a partir do desenho que ela mesma mandou
    "ana": dict(pele=PELES["palida"], sombra_pele=0.92, contorno_pele=cor("#2e1c18"), dedos=True, mao=3.7, cabelo=None, cabeca=cabeca_aninha, **BRANCA, calca=SINO, corte="sino", tenis=ASFALTO,
                roupa=dict(camisa=MOLETOM, manga=MOLETOM, punho=MOLETOM, barra=None, logo=False, moletom=True),
                golpe=golpe_com(garrafa, RASTRO_AGUA), forte=forte_com(lambda ang: garrafa(ang, 1.5), RASTRO_AGUA), especial=especial_agua, defesa=defesa_bracos),
    "gabz": dict(pele=PELES["branca"], sombra_pele=0.86, cabelo="cacheado", cor_cabelo=CABELOS["preto"], nuca=CEREJA, **BRANCA, calca=PRETO, corte="curta", tenis=BRANCO,
                 roupa=dict(camisa=PRETO, manga=PRETO, punho=PRETO, barra=None, cor_logo=BRANCO[1], calca=CARVAO, corte="longa", tenis=PRETO, cadarco=CINZA),
                 golpe=golpe_com(cantiga, RASTRO_VERDE), forte=forte_quadrilada, especial=especial_beixus, defesa=defesa_bracos, parado=espera_gabz, vitoria=risada),
    # Kevyn: feito a partir do desenho que ele mandou
    "kevyn": dict(pele=PELES["bronze"], sombra_pele=0.63, cabelo=None, cabeca=cabeca_kevyn, **LIMA_CHEIA, calca=PRETO, corte="curta", tenis=VERDE, cadarco=BRANCO,
                  golpe=golpe_soco, forte=forte_sombra, especial=especial_apagao, defesa=defesa_bracos),
    # Professor: feito pela ficha dele. A camisa social verde e so dele, nao esta nas SKINS
    "professor": dict(pele=PELES["trigo"], cabelo="topete", cor_cabelo=CABELOS["preto"], cheio=True, sobrancelha=True, largo=0.7, **BRANCA, calca=JEANS_ESCURO, corte="longa", tenis=PRETO, cadarco=BRANCO,
                      roupa=dict(camisa=FOLHA, manga=FOLHA, punho=[FOLHA[1], FOLHA[2], FOLHA[2]], barra=None, logo=False, social=True), padrao="social", folhas=programador),
}


# Outras roupas: cada uma troca so o que esta aqui e vai para img/<aluno>/<roupa>/.
# Os nomes precisam bater com SKINS, em js/lutadores/personagens.js.
SKINS = {
    **UNIFORMES,
    "preta": dict(camisa=PRETO, manga=PRETO, punho=PRETO, barra=None, cor_logo=BRANCO[1], calca=CINZA),
    "azul": dict(camisa=MARINHO, manga=MARINHO, punho=MARINHO, barra=None, cor_logo=BRANCO[2]),
    "turquesa": dict(camisa=TURQUESA, manga=TURQUESA, punho=AZUL, barra=None, cor_logo=BRANCO[2]),
    "vinho": dict(camisa=VINHO, manga=VINHO, punho=VINHO, barra=None, cor_logo=BRANCO[2]),
    "salmao": dict(camisa=SALMAO, manga=SALMAO, punho=SALMAO, barra=None, cor_logo=BRANCO[2]),
    "interclasse": dict(camisa=ROXO, manga=ROXO, punho=PRETO, barra=None, estampa=camuflado, cor_logo=BRANCO[2], calca=PRETO),
    "livre": dict(camisa=LIVRE_CAMISA, manga=LIVRE_CAMISA, punho=LIVRE_CAMISA, barra=None, cor_logo=BRANCO[2], calca=LIVRE_CALCA),
}


def tira(quadros, destino):
    im = Image.new("RGBA", (LARG * len(quadros), ALT))
    for i, q in enumerate(quadros):
        im.paste(q, (i * LARG, 0))
    im.save(destino, optimize=True)


def branquear(im):
    im = im.copy()
    px = im.load()
    for y in range(ALT):
        for x in range(LARG):
            if px[x, y][3]: px[x, y] = (255, 255, 255, 255)
    return im


# ---------------------------------------------------------------- iguais para todos
def soco_comum(d):
    """4 quadros, acerta no 2o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(7, -35), tronco=15, pe_perto=(-16, -3), pe_longe=(21, -3), mao_perto=(43, -67), mao_longe=(4, -56))
    return [d(quadril=(-2, -35), tronco=-2, mao_perto=(-8, -56), mao_longe=(24, -62), **b),
            d(**bate, balanco=1, efeito=impacto(52, -67, 10, RASTRO), **b), d(**bate, balanco=2, **b),
            d(quadril=(2, -36), tronco=8, mao_perto=(18, -54), balanco=3, **b)]


def chute_comum(d):
    """5 quadros, acerta no 3o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(6, -38), tronco=-20, pe_perto=(43, -40), pe_longe=(1, -3), pe_ang=(-32, 0), mao_perto=(-18, -50), mao_longe=(14, -64))
    return [d(quadril=(0, -37), tronco=-6, pe_perto=(12, -20), pe_longe=(3, -3), pe_ang=(25, 0), mao_perto=(-4, -56), mao_longe=(20, -62), **b),
            d(quadril=(2, -38), tronco=-14, pe_perto=(18, -32), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(-12, -54), mao_longe=(18, -64), balanco=1, **b),
            d(**bate, balanco=2, efeito=juntar(risco(14, 40, (-46, -34), RASTRO), impacto(55, -42, 11, RASTRO)), **b), d(**bate, balanco=3, **b),
            d(quadril=(2, -37), tronco=-6, pe_perto=(16, -20), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(0, -54), mao_longe=(20, -62), balanco=4, **b)]


ABAIXADO = dict(quadril=(-4, -15), tronco=15, cabeca=6, pe_perto=(-15, -3), pe_longe=(16, -3), mao_perto=(13, -27), mao_longe=(24, -40), humor="bravo")


def abaixar(d):
    return [d(**{**ABAIXADO, "quadril": (-4, -15 + i)}, balanco=i * 2) for i in range(2)]


def rasteira(d):
    """5 quadros, acerta no 3o."""
    bate = dict(quadril=(-2, -13), tronco=-24, cabeca=4, pe_perto=(39, -4), pe_longe=(10, -3), pe_ang=(-8, 0), mao_perto=(-28, -6), mao_longe=(12, -40), humor="bravo")
    return [d(**ABAIXADO), d(**{**ABAIXADO, "tronco": -6, "pe_perto": (8, -5), "mao_perto": (-18, -14)}, balanco=1),
            d(**bate, balanco=2, efeito=juntar(risco(6, 36, (-14, -9), RASTRO), impacto(50, -7, 10, RASTRO), poeira(38, 4))), d(**bate, balanco=3, efeito=poeira(42, 5)),
            d(**{**ABAIXADO, "tronco": 4, "pe_perto": (2, -4)}, balanco=4)]


def voadora(d):
    """Golpe no ar. 4 quadros: encolhe, chuta no 2o, segura o chute ate cair e, no 4o, amortece no chao."""
    b = dict(humor="bravo")
    estica = dict(quadril=(4, -45), tronco=-24, cabeca=-2, pe_perto=(45, -31), pe_longe=(4, -25), pe_ang=(-14, 34), mao_perto=(-21, -63), mao_longe=(13, -78))
    return [d(quadril=(0, -43), tronco=4, pe_perto=(12, -27), pe_longe=(9, -18), pe_ang=(8, 22), mao_perto=(-8, -60), mao_longe=(22, -66), **b),
            d(**estica, balanco=1, efeito=juntar(risco(-40, -10, (-56, -44, -30), RASTRO), impacto(55, -32, 12, RASTRO)), **b),
            d(**{**estica, "mao_longe": (12, -80)}, balanco=2, efeito=risco(-36, -14, (-52, -36), RASTRO), **b),
            d(quadril=(-1, -26), tronco=20, cabeca=2, pe_perto=(-14, -3), pe_longe=(17, -3), mao_perto=(-9, -33), mao_longe=(23, -37), balanco=3, efeito=poeira(2, 4), **b)]


def agarrar(d):
    """Agarrao. 6 quadros: abre os bracos, pega no 2o, segura pela roupa, ergue em cima da cabeca, joga e se recompoe.
    Quem esta sendo jogado e colocado no lugar pelo jogo (js/luta/agarrao.js)."""
    b = dict(humor="bravo")
    firme = dict(pe_perto=(-17, -3), pe_longe=(20, -3))
    return [d(quadril=(-3, -33), tronco=6, pe_perto=(-16, -3), pe_longe=(15, -3), mao_perto=(-7, -58), mao_longe=(26, -70), **b),
            d(**firme, quadril=(8, -33), tronco=20, mao_perto=(43, -58), mao_longe=(41, -68), balanco=1, efeito=risco(-48, -18, (-70, -54, -38), RASTRO), **b),
            d(**firme, quadril=(4, -33), tronco=8, mao_perto=(31, -59), mao_longe=(33, -66), balanco=2, **b),
            d(quadril=(0, -36), tronco=-5, cabeca=-6, pe_perto=(-15, -3), pe_longe=(14, -3), mao_perto=(-12, -90), mao_longe=(18, -91), balanco=3, humor="grito"),
            d(**firme, quadril=(9, -32), tronco=29, cabeca=8, mao_perto=(43, -52), mao_longe=(40, -60), balanco=4, efeito=juntar(arco(4, -52, 58, 10, 78, 8, RASTRO), poeira(-14, 4)), humor="grito"),
            d(quadril=(2, -35), tronco=10, pe_longe=(17, -3), mao_perto=(20, -46), mao_longe=(25, -56), balanco=5, **b)]


def provocar(d):
    """Provocacao: mao na cintura e a outra chamando o adversario, duas vezes. 6 quadros."""
    base = dict(quadril=(-2, -37), tronco=-6, cabeca=2, pe_perto=(-10, -3), pe_longe=(12, -3), mao_perto=(-10, -42), humor="riso")
    chama = lambda k, x, y, i: d(**{**base, "cabeca": 2 + k}, mao_longe=(x, y), balanco=i)
    return [chama(0, 24, -54, 0), chama(1, 41, -60, 1), chama(6, 23, -80, 2), chama(1, 41, -61, 3), chama(6, 22, -81, 4), chama(1, 25, -56, 5)]


def personagem(v, pasta):
    """Gera as 17 folhas de animacao de um aluno."""
    pasta.mkdir(parents=True, exist_ok=True)
    if v.get("folhas"): return v["folhas"](v, pasta)            # nao e um corpo em pe: desenha tudo do seu jeito
    pinta = v.get("pinta", desenhar)                             # quem tem aura pinta o corpo de outro jeito
    d = lambda **m: pinta(v, **{"humor": v.get("humor", "normal"), **m})
    segura = v.get("segura") or (lambda acao, m: m)              # quem nunca larga a arma: muda a pose para ela caber na mao
    livre = d
    com = lambda acao: lambda **m: livre(**segura(acao, m))
    volta = 2 * math.pi
    s = lambda i, n=8: math.sin(volta * i / n)
    if v.get("vitoria"): tira(v["vitoria"](d), pasta / "vitoria.png")
    tira(v["parado"](d) if v.get("parado") else [d(quadril=(0, -36.6 + s(i) * 1.1), mao_perto=(11, -42 + s(i) * 1.5), mao_longe=(27, -61 + s(i) * 1.5),
            balanco=volta * i / 8) for i in range(8)], pasta / "parado.png")

    correr = []
    for i in range(8):
        f = volta * i / 8
        pe = lambda g: (2 + 21 * math.cos(g), -3 - max(0, -math.sin(g)) * 14)
        ang = lambda g: 38 * max(0, -math.sin(g)) * (1 if math.cos(g) < 0.3 else -0.4)
        correr.append(com("correr")(quadril=(0, -37 - abs(math.sin(f)) * 2.4), tronco=15, cabeca=6, pe_perto=pe(f), pe_longe=pe(f + math.pi),
                        pe_ang=(ang(f), ang(f + math.pi)), mao_perto=(8 - 19 * math.cos(f), -46 - 5 * math.sin(f)),
                        mao_longe=(13 + 17 * math.cos(f), -48 + 5 * math.sin(f)), balanco=f * 2))
    tira(correr, pasta / "correr.png")

    tira([com("pular")(quadril=(0, -41), tronco=10, pe_perto=(-12, -14), pe_longe=(15, -22 + i), pe_ang=(35, 10), mao_perto=(18, -72 + i),
            mao_longe=(26, -78 + i), balanco=i * 2) for i in range(2)], pasta / "pular.png")
    tira([com("cair")(quadril=(0, -41), tronco=2, pe_perto=(-12, -6), pe_longe=(11, -9), pe_ang=(20, 15), mao_perto=(-18, -70 + i),
            mao_longe=(26, -72 - i), balanco=i * 2 + 1) for i in range(2)], pasta / "cair.png")
    for chave, arquivo in (("golpe", "atacar"), ("forte", "forte"), ("especial", "especial"), ("defesa", "defender")):
        tira(v[chave](d), pasta / f"{arquivo}.png")
    for arquivo, poses in v.get("extras", {}).items(): tira(poses(d), pasta / f"{arquivo}.png")      # folhas que so esta pessoa tem
    for arquivo, poses in (("soco", v.get("soco", soco_comum)), ("chute", chute_comum), ("abaixar", abaixar), ("rasteira", rasteira),
                           ("voadora", voadora), ("agarrar", agarrar), ("provocar", provocar)):
        tira(poses(com(arquivo)), pasta / f"{arquivo}.png")

    d = com("queda")
    dor = dict(quadril=(-4, -36), tronco=-15, cabeca=-22, mao_perto=(2, -46), mao_longe=(16, -50), humor="dor")
    tira([d(quadril=(-2, -36), tronco=-6, cabeca=-8, humor="dor"), branquear(d(**dor)), d(**dor, balanco=1),
          d(quadril=(-2, -36), tronco=-4, cabeca=-5, humor="dor", balanco=2)], pasta / "dano.png")
    tira([d(**dor),
          d(quadril=(-8, -31), tronco=-30, cabeca=-38, mao_perto=(-14, -58), mao_longe=(10, -60), humor="dor"),
          d(quadril=(-11, -22), tronco=-52, cabeca=-58, pe_perto=(4, -3), pe_longe=(20, -6), mao_perto=(-34, -46), mao_longe=(-6, -52), humor="dor"),
          d(quadril=(-10, -12), tronco=-74, cabeca=-78, pe_perto=(18, -6), pe_longe=(24, -12), mao_perto=(-46, -28), mao_longe=(-20, -32), humor="dor"),
          d(quadril=(-8, -9), tronco=-85, cabeca=-86, pe_perto=(26, -4), pe_longe=(28, -7), pe_ang=(-40, -40), mao_perto=(-46, -5), mao_longe=(-14, -5), humor="dor"),
          d(quadril=(-8, -9), tronco=-86, cabeca=-88, pe_perto=(26, -4), pe_longe=(28, -6), pe_ang=(-45, -45), mao_perto=(-48, -4), mao_longe=(-12, -4), humor="dor"),
          *(v["depois_de_cair"](d) if v.get("depois_de_cair") else [])],
         pasta / "derrota.png")


def gerar(quem):
    nome, skin = quem
    aluno = ALUNOS[nome]
    troca = aluno.get("roupa", {}) if skin is None else SKINS.get(skin, {})
    if aluno.get("calca_sempre") and skin != "livre": troca = {k: x for k, x in troca.items() if k != "calca"}      # a mesma calca em todas as roupas
    personagem({**aluno, **troca}, IMG / nome / (skin or ""))


def padrao(nome):
    """Qual skin e a roupa padrao da pessoa. Quem tem "roupa" propria veste preto, a nao ser que diga outra em "padrao"."""
    aluno = ALUNOS[nome]
    if "padrao" in aluno: return aluno["padrao"]
    return "preta" if "roupa" in aluno else next(s for s, u in UNIFORMES.items() if all(aluno[c] is u[c] for c in u))


def skins_de(nome):
    """None = a roupa padrao, com as imagens soltas na pasta."""
    return [None, *(s for s in SKINS if s != padrao(nome))]


if __name__ == "__main__":
    # Sem nada, desenha todos. Com nomes, so eles: gerar_alunos.py ana vinho
    pedidos = set(sys.argv[1:])
    estranhos = pedidos - {*ALUNOS, *SKINS, *map(padrao, ALUNOS)}
    if estranhos: sys.exit(f"Nao conheco: {', '.join(sorted(estranhos))}")
    nomes = [n for n in ALUNOS if n in pedidos] or ALUNOS
    quais = pedidos - {*ALUNOS}
    with Pool(4) as varios:                                      # quatro de cada vez
        varios.map(gerar, [(nome, skin) for nome in nomes for skin in skins_de(nome) if not quais or (skin or padrao(nome)) in quais], chunksize=1)
    projeteis()
    print("Alunos gerados em", IMG)
    listar_arquivos.listar()
