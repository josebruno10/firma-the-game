"""Desenha os cenarios 2D do IFMS Tres Lagoas, com base nas fotos do campus.

Uso:  python3 ferramentas/gerar_cenarios.py [nome...]     (precisa do Pillow; sem nome, faz todos)

Cada cenario e uma pasta com camadas PNG de 640 x 288. A tela mostra 512 de
largura; a sobra aparece quando a camera anda. Os pes ficam em y = 260.

O que se mexe e salvo em tiras: os quadros lado a lado, na mesma imagem. Os
numeros de quadros e as posicoes precisam bater com js/cenarios.js.
"""
import math
import random
import sys
from multiprocessing import Pool
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

import listar_arquivos

RAIZ = Path(__file__).resolve().parent.parent
L, A = 640, 288
QUADROS = 8                 # quadros de cada animacao


def cor(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def tons(*lista):
    return [cor(h) for h in lista]


CEU = tons("#4f9fe8", "#69b2f0", "#87c5f6", "#a8d8fa", "#c9e8fc")
MATA = tons("#2c5e3a", "#3f7d45", "#5b9e50", "#83bf5e")
FOLHA = tons("#1f4a30", "#2f6b38", "#4a8f41", "#76b64d")
GRAMA = tons("#3f8a3f", "#58a546", "#74bd4f", "#98d462")
VIDRO = tons("#0f5f5c", "#1a8c80", "#2fb7a0", "#7fe3c8")
PAREDE = tons("#a9b4c8", "#d5dce8", "#f4f7fb")
OCRE = tons("#b67a2c", "#dba03f", "#efbf62")
VERDE_PILAR = tons("#123a2c", "#1d5a42", "#2f8260")
TIJOLO = tons("#8a4f40", "#a7644e", "#b9765c", "#c98a6c")
ESCURO = cor("#2a2438")


class Camada:
    def __init__(self, semente=1, fase=None):
        self.fase = fase                                         # momento do vento, de 0 a 2 pi (None = parado)
        self.im = Image.new("RGBA", (L, A))
        self.d = ImageDraw.Draw(self.im)
        self.d.fontmode = "1"
        self.rnd = random.Random(semente)

    def ret(self, x0, y0, x1, y1, c, borda=None):
        self.d.rectangle((x0, y0, x1, y1), fill=c, outline=borda)

    def poli(self, pontos, c, borda=None):
        self.d.polygon(pontos, fill=c, outline=borda)

    def linha(self, pontos, c, w=1):
        self.d.line(pontos, fill=c, width=w)

    def bola(self, x, y, rx, ry, c):
        self.d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=c)

    def texto(self, x, y, txt, tam, c, ancora="la"):
        fonte = ImageFont.truetype(str(RAIZ / "fontes" / "Jersey25-Regular.ttf"), tam)
        self.d.text((x, y), txt, font=fonte, fill=c, anchor=ancora)

    # ---------- natureza em formas chapadas ----------
    def sopro(self, x, y, forca=1.5):
        """Quanto o vento desloca um ponto neste quadro."""
        if self.fase is None: return 0, 0
        g = self.fase - x * 0.05 - y * 0.03
        return math.sin(g) * forca, math.cos(g) * forca * 0.45

    def copa(self, cx, cy, rx, ry, t, bola=None, n=None):
        """Copa de arvore de desenho animado: contorno, sombra, base e luz."""
        r, b = self.rnd, bola or min(rx, ry) * 0.42
        n = n or int(rx * ry / (b * b) * 1.6) + 6
        pts = []
        for i in range(n):
            g, k = r.uniform(0, 2 * math.pi), math.sqrt(r.random())
            pts.append((cx + math.cos(g) * k * (rx - b * 0.6), cy + math.sin(g) * k * (ry - b * 0.6), b * r.uniform(0.75, 1.1)))
        for i in range(int(rx * 2.4 / b) + 5):                   # borda redondinha por toda a volta
            g = 2 * math.pi * i / (int(rx * 2.4 / b) + 5)
            pts.append((cx + math.cos(g) * (rx - b * 0.7), cy + math.sin(g) * (ry - b * 0.7), b * r.uniform(0.8, 1)))
        pts = [(x + self.sopro(x, y)[0], y + self.sopro(x, y)[1], q) for x, y, q in pts]
        for x, y, q in pts: self.bola(x, y, q + 1, q + 1, t[0])
        self.bola(cx, cy, rx * 0.82, ry * 0.82, t[1])            # miolo, para nao ficar com furos
        for x, y, q in pts: self.bola(x - 0.5, y - 2, q * 0.88, q * 0.82, t[1])
        for x, y, q in sorted(pts, key=lambda p: -p[1]):
            if y < cy + ry * 0.35: self.bola(x - 1, y - q * 0.35, q * 0.66, q * 0.52, t[2])
        for x, y, q in sorted(pts, key=lambda p: -p[1]):
            if y < cy - ry * 0.2: self.bola(x - 2, y - q * 0.5, q * 0.36, q * 0.26, t[3])
        for _ in range(int(rx * ry / 55)):                       # risquinhos de folha
            g, k = r.uniform(0, 2 * math.pi), math.sqrt(r.random()) * 0.85
            x, y = cx + math.cos(g) * k * rx, cy + math.sin(g) * k * ry
            x, y = x + self.sopro(x, y)[0], y + self.sopro(x, y)[1]
            self.linha([(x, y), (x + 2, y + 1)], t[0] if y > cy else t[1])

    def cerca_viva(self, x0, x1, topo, base, t, flores=None):
        r = self.rnd
        bolas = [(x + r.uniform(-1, 1), topo + 5 + r.uniform(-1, 1.5), r.uniform(5, 7)) for x in range(x0 + 4, x1 - 2, 6)]
        bolas = [(x + self.sopro(x, y, 1)[0], y + self.sopro(x, y, 1)[1], q) for x, y, q in bolas]
        for x, y, q in bolas: self.bola(x, y, q + 1, q + 1, t[0])
        self.ret(x0, topo + 6, x1, base, t[1], None)
        for x, y, q in bolas: self.bola(x, y, q, q, t[1])
        for x, y, q in bolas: self.bola(x - 1, y - 2, q * 0.7, q * 0.55, t[2]); self.bola(x - 2, y - 3, q * 0.35, q * 0.25, t[3])
        for _ in range((x1 - x0) // 3):
            x, y = r.randint(x0 + 2, x1 - 3), r.randint(topo + 9, max(topo + 10, base - 2))
            self.linha([(x, y), (x + 2, y)], t[0] if r.random() < 0.6 else t[2])
        self.ret(x0, base - 1, x1, base, t[0])
        for _ in range(flores or 0):
            x, y = r.randint(x0 + 2, x1 - 3), r.randint(topo + 1, max(topo + 2, base - 5))
            self.ret(x, y, x + 1, y + 1, cor("#f0568c")); self.ret(x, y, x, y, cor("#ffa9c6"))

    def cipreste(self, x, topo, base, meia, t):
        """A arvore alta e fina que aparece nas fotos."""
        self.ret(x - 2, base - 8, x + 1, base, cor("#4d3527"))
        alt = base - 4 - topo
        torto = lambda u: self.sopro(x, topo, 2.2)[0] * (1 - u) ** 1.5
        def forma(f, k):
            pts = []
            for i in range(0, 25):
                u = i / 24
                m = meia * min(1, 0.1 + u * 2.2) * (1 - max(0, u - 0.8) * 1.6) * k + (1.6 if i % 2 else 0)
                pts.append((m, topo + alt * u))
            return [(x + f * m + torto((y - topo) / alt), y) for m, y in pts]
        self.poli(forma(-1, 1) + forma(1, 1)[::-1], t[1], t[0])
        for i in range(int(alt / 3)):
            u = i * 3 / alt
            m = meia * min(1, 0.1 + u * 2.2) * (1 - max(0, u - 0.8) * 1.6)
            for _ in range(3):
                w = self.rnd.uniform(-0.85, 0.75) * m
                c = t[3] if w < -m * 0.35 else t[2] if w < m * 0.25 else t[0]
                w0 = x + w + torto(u)
                self.linha([(w0, topo + i * 3), (w0 + (1 if w > 0 else -1), topo + i * 3 + 4)], c)

    def palmeira(self, x, base, tronco, tam, t):
        if tronco:
            self.poli([(x - 3, base), (x - 2, base - tronco), (x + 2, base - tronco), (x + 3, base)], cor("#8a6a49"), cor("#4d3527"))
            for y in range(base - tronco + 3, base, 4): self.linha([(x - 2, y), (x + 2, y)], cor("#6a4e36"))
        oy = base - tronco
        for k, g in enumerate((-104, 104, -80, 80, -56, 56, -30, 30, -8, 12)):
            a, c = math.radians(g + self.sopro(x + k * 9, oy, 3.2)[0]), t[1 + min(2, k // 3)]
            ant = None
            for i in range(9):
                u = i / 8
                px, py = x + math.sin(a) * tam * u, oy - math.cos(a) * tam * u + tam * 0.62 * u * u
                if ant:
                    self.linha([ant, (px, py)], t[0], 2)
                    f = tam * 0.3 * math.sin(math.pi * min(1, 0.15 + u * 0.85)) + 1
                    s = 1 if a > 0 else -1
                    self.poli([ant, (px, py), (px - s * f * 0.25, py + f), (ant[0] - s * f * 0.35, ant[1] + f)], c)
                    self.linha([(px, py), (px - s * f * 0.25, py + f)], t[0])
                ant = (px, py)

    def tufos(self, x0, x1, y0, y1, n, c):
        for _ in range(n):
            x, y = self.rnd.randint(x0, x1), self.rnd.randint(y0, y1)
            self.linha([(x - 1, y - 2), (x, y)], c); self.linha([(x + 2, y - 3), (x + 1, y)], c)

    # ---------- pecas do predio ----------
    def vidraca(self, x0, y0, x1, y1, passo=22):
        self.ret(x0, y0, x1, y1, VIDRO[1])
        self.ret(x0, y0, x1, y0 + (y1 - y0) * 0.34, VIDRO[0])
        for x in range(x0, x1, passo):                           # reflexos inclinados
            w = passo * 0.42
            q = [(x + 4 + w, y0 + 1), (x + 4 + w * 1.7, y0 + 1), (x + 4 + w * 0.7, y1 - 1), (x + 4, y1 - 1)]
            q = [(min(x1 - 1, max(x0, a)), b) for a, b in q]
            self.poli(q, VIDRO[2])
        self.linha([(x0, y0 + (y1 - y0) * 0.34), (x1, y0 + (y1 - y0) * 0.34)], VIDRO[0])
        for x in range(x0, x1 + 1, passo): self.linha([(x, y0), (x, y1)], VIDRO[0])

    def grade(self, x0, x1, y0, y1, c, passo=20):
        for y in (y0, y0 + (y1 - y0) // 2): self.linha([(x0, y), (x1, y)], c)
        for x in range(x0, x1 + 1, passo): self.linha([(x, y0), (x, y1)], c)

    def logo(self, x, y, q, v=1):
        """Marca do IF: circulo vermelho e quadradinhos verdes."""
        for i, linha in enumerate(("rgg", "gg.", "ggg", "gg.")):
            for j, k in enumerate(linha):
                X, Y = x + j * (q + v), y + i * (q + v)
                if k == "r": self.d.ellipse((X, Y, X + q - 1, Y + q - 1), fill=cor("#d8323c"))
                elif k == "g": self.ret(X, Y, X + q - 1, Y + q - 1, cor("#2f9e41"))


def tira(linhas, n=QUADROS, caixa=(0, 0, L, A)):
    """Junta os quadros lado a lado. Cada funcao recebe a fase (0 a 2 pi) e vira uma linha da imagem."""
    x0, y0, x1, y1 = caixa
    im = Image.new("RGBA", ((x1 - x0) * n, (y1 - y0) * len(linhas)))
    for j, desenhar in enumerate(linhas):
        for q in range(n):
            im.paste(desenhar(2 * math.pi * q / n).im.crop(caixa), (q * (x1 - x0), j * (y1 - y0)))
    return im


# ---------- gente do fundo: alunos genericos, pequenos e sem rosto ----------
PELES = tons("#e8b48c", "#c98a5e", "#8a5638", "#6a3f2a")
CABELOS = tons("#1f1a24", "#4a2f22", "#2a2028", "#7a5230")


def aluno(c, x, y, i, sobe=0, bracos=(0, 0), sentado=False, dy=0, olha=0, fundo=None, some=0.0):
    """x = meio do corpo, y = chao. bracos = altura das maos (0 = soltos, 1 = para cima)."""
    pele, cabelo = PELES[(i * 7 + 1) % 4], CABELOS[(i * 5) % 4]
    manga = cor("#8cc030") if i % 3 == 0 else cor("#2f9e53") if i % 3 == 1 else cor("#eef2f8")
    calca = (cor("#3f5f94"), cor("#2b2a36"), cor("#5b6070"))[i % 3]
    f = Camada(); d, y = f, y - sobe
    quadril = y - (6 if sentado else 12)
    if sentado:
        d.ret(x - 4, quadril - 1, x + 4, quadril + 2, calca); d.ret(x - 4, quadril + 2, x - 2, y, calca); d.ret(x + 2, quadril + 2, x + 4, y, calca)
    else:
        abre = 1 if sobe > 2 else 0
        d.ret(x - 4 - abre, quadril, x - 1 - abre, y - 1, calca); d.ret(x + 1 + abre, quadril, x + 4 + abre, y - 1, calca)
        d.ret(x - 5 - abre, y - 1, x - 1 - abre, y, cor("#e9edf5")); d.ret(x + 1 + abre, y - 1, x + 5 + abre, y, cor("#e9edf5"))
    ombro = quadril - 10 + dy
    d.ret(x - 4, ombro, x + 4, quadril, cor("#eef2f8")); d.ret(x - 4, quadril - 2, x + 4, quadril - 1, manga)
    d.ret(x + 1, ombro + 3, x + 2, ombro + 4, cor("#2f9e41"))
    for lado, alto in zip((-1, 1), bracos):
        ox, cy = x + lado * 5, ombro + 5 - alto * 8
        mx, my = x + lado * (6 + (1 if 0.2 < alto < 0.8 else 0)), ombro + 10 - alto * 19
        d.linha([(ox, ombro + 1), (ox + lado, cy)], manga, 3); d.linha([(ox + lado, cy), (mx, my)], pele, 2); d.ret(mx - 1, my - 1, mx + 1, my + 1, pele)
    cab = ombro - 4
    d.bola(x + olha, cab, 4, 4, pele)
    d.d.pieslice((x - 5 + olha, cab - 6, x + 5 + olha, cab + 4), 180, 360, fill=cabelo)
    if i % 4 == 1: d.ret(x - 5 + olha, cab - 1, x - 4 + olha, cab + 6, cabelo); d.ret(x + 4 + olha, cab - 1, x + 5 + olha, cab + 6, cabelo)
    if i % 4 == 2: d.bola(x + olha, cab - 3, 6, 4, cabelo)
    if i % 5 == 3: d.ret(x - 5 + olha, cab - 3, x + 5 + olha, cab - 2, cor("#d63a42"))
    masc = f.im.getchannel("A")
    base = Image.new("RGBA", (L, A), cor("#231d30")); base.putalpha(masc.filter(ImageFilter.MaxFilter(3)))
    base.alpha_composite(f.im)
    if some:                                                     # apaga um pouco, para ficar atras da luta
        limpo = base.getchannel("A"); base = Image.blend(base, Image.new("RGBA", (L, A), fundo), some); base.putalpha(limpo)
    c.im.alpha_composite(base)


def ceu(semente, nuvens, linha=170):
    c = Camada(semente)
    for i, t in enumerate(CEU):
        c.ret(0, int(linha * i / 5), L, A, t)
    n = Camada(semente + 1)
    for x, y, w in nuvens:
        r = n.rnd
        bolas = [(x + r.uniform(-w, w) * 0.8, y - r.uniform(0, w * 0.18), r.uniform(0.2, 0.34) * w) for _ in range(8)]
        for dx in (0, -L, L):                                    # emenda perfeita quando a nuvem da a volta
            for bx, by, b in bolas: n.bola(bx + dx, by + 3, b * 1.2, b * 0.75, cor("#b9dcf6"))
            for bx, by, b in bolas: n.bola(bx + dx, by, b * 1.2, b * 0.75, cor("#ffffff"))
            n.d.rectangle((x + dx - w * 1.4, y + w * 0.17 + 3, x + dx + w * 1.4, y + w * 0.17 + 20), fill=(0, 0, 0, 0))
    return c, n


def predio(c, x0, x1, topo, vao=66, porta=None):
    """Bloco principal: laje branca, colunas, vidro verde e sacada. Devolve o y do terreo."""
    beiral, vid, sac = topo + 17, topo + 24, topo + 62
    c.ret(x0 + 10, beiral, x1 - 10, sac, PAREDE[0])
    c.vidraca(x0 + 14, vid, x1 - 14, sac)
    if porta:
        c.ret(porta - 17, vid + 6, porta + 17, sac, cor("#8d8f96"), ESCURO); c.ret(porta - 12, vid + 12, porta + 12, sac, VIDRO[2])
        c.linha([(porta, vid + 12), (porta, sac)], VIDRO[0])
    c.grade(x0 + 12, x1 - 12, sac - 13, sac, cor("#e8edf4"), 11)
    for x in range(x0 + 26, x1 - 16, vao):
        c.ret(x, beiral, x + 8, sac + 1, PAREDE[2], PAREDE[0]); c.ret(x + 6, beiral, x + 8, sac + 1, PAREDE[0])
    c.ret(x0, topo, x1, beiral, PAREDE[2], PAREDE[0]); c.ret(x0, beiral - 4, x1, beiral, PAREDE[1]); c.ret(x0, beiral + 1, x1, beiral + 4, cor("#7f8aa3"))
    for x in range(x0 + 40, x1, 61):                             # manchas da laje
        c.linha([(x, topo + 2), (x, topo + 5 + x % 4)], PAREDE[1]); c.linha([(x + 3, topo + 2), (x + 3, topo + 4)], PAREDE[1])
    c.ret(x0, sac, x1, sac + 17, PAREDE[2], PAREDE[0]); c.ret(x0, sac + 13, x1, sac + 17, PAREDE[1])
    return sac + 18


def terreo(c, x0, x1, y0, y1):
    c.ret(x0, y0, x1, y1, PAREDE[1]); c.ret(x0, y0, x1, y0 + 3, cor("#8e99b0"))
    c.ret(x0, y0 + 4, x1, y0 + 15, cor("#27303f"))
    for x in range(x0, x1, 15):
        c.linha([(x, y0 + 4), (x, y0 + 15)], PAREDE[1], 2)
        if x + 9 < x1: c.linha([(x + 9, y0 + 6), (x + 5, y0 + 13)], cor("#4d5d75"))
    c.ret(x0, y0 + 19, x1, y1, OCRE[1]); c.ret(x0, y0 + 19, x1, y0 + 20, OCRE[2]); c.ret(x0, y1 - 3, x1, y1, OCRE[0])


def calcada_de_tijolo(c, y0, y1, semente):
    """Fileiras de tijolo que crescem para perto de quem joga."""
    r, y, h, fila = random.Random(semente), y0, 5.0, 0
    c.ret(0, y0, L, y1, TIJOLO[0])
    while y < y1:
        larg = h * 3.1
        x = -larg * (0.5 if fila % 2 else 0) - 4
        while x < L:
            t = TIJOLO[r.choice((1, 2, 2, 2, 3))]
            c.ret(x + 1, y + 1, x + larg - 1, y + h - 1, t)
            c.linha([(x + 1, y + 1), (x + larg - 1, y + 1)], TIJOLO[3])
            x += larg
        y, h, fila = y + h, h * 1.13, fila + 1


def meio_fio(c, y, alto, sombra=True):
    c.ret(0, y, L, y + alto, cor("#f3f5f9")); c.ret(0, y + alto * 0.5, L, y + alto, cor("#c3cad8"))
    c.linha([(0, y), (L, y)], cor("#ffffff")); c.linha([(0, y + alto), (L, y + alto)], cor("#7f879b"))
    for x in range(22, L, 46): c.linha([(x, y + 1), (x, y + alto - 1)], cor("#a9b1c2"))
    if sombra: c.ret(0, y + alto + 1, L, y + alto + 3, TIJOLO[0])


# ---------------------------------------------------------------- Letreiro
def letra(c, forma, x, y, h, t, lado):
    """Letra grossa com lateral, como as do letreiro."""
    pts = [[(x + a * h, y + b * h) for a, b in p] for p in forma]
    for dx in range(5, 0, -1):
        for p in pts: c.poli([(a + dx, b) for a, b in p], lado, lado)
    for p in pts: c.poli(p, t[1], t[1])
    for p in pts:
        c.linha(p + [p[0]], t[0])
        for (ax, ay), (bx, by) in zip(p, p[1:] + p[:1]):
            if abs(ay - by) < 0.5 and bx > ax: c.linha([(ax + 1, ay + 1), (bx - 1, by + 1)], t[2])


def letreiro():
    sky, nuv = ceu(3, [(70, 34, 44), (250, 20, 30), (400, 44, 38), (560, 26, 46)])
    b = Camada(5)
    for x in range(-10, L + 20, 34): b.copa(x, 146, 26, 22, MATA, 9)
    y = predio(b, 120, 700, 58, 66)
    terreo(b, 120, 700, y, 176)
    for x in (182, 330, 470, 590): b.linha([(x, 40), (x, 58)], cor("#5b6478")); b.linha([(x - 2, 46), (x + 2, 46)], cor("#5b6478"))
    b.ret(0, 174, L, 200, GRAMA[1])

    def arvores(fase):
        v = Camada(8, fase)
        v.poli([(74, 184), (80, 120), (90, 120), (97, 184)], cor("#5a4030"), cor("#33231c")); v.poli([(164, 184), (168, 126), (177, 126), (182, 184)], cor("#5a4030"), cor("#33231c"))
        v.linha([(84, 140), (62, 112)], cor("#5a4030"), 5); v.linha([(172, 142), (192, 114)], cor("#5a4030"), 5)
        # carro branco estacionado atras
        v.d.rounded_rectangle((206, 161, 258, 176), 4, fill=PAREDE[2], outline=cor("#6b7488")); v.poli([(214, 162), (221, 151), (243, 151), (252, 162)], PAREDE[2], cor("#6b7488"))
        v.poli([(218, 161), (223, 153), (231, 153), (231, 161)], cor("#3a4a5e")); v.poli([(233, 161), (233, 153), (242, 153), (248, 161)], cor("#3a4a5e"))
        v.ret(206, 165, 208, 168, cor("#e0484c")); v.linha([(210, 169), (255, 169)], PAREDE[0])
        for x in (217, 247): v.bola(x, 176, 5, 5, ESCURO); v.bola(x, 176, 2, 2, PAREDE[0])
        v.copa(66, 86, 74, 50, FOLHA, 15); v.copa(168, 92, 56, 42, FOLHA, 14)
        v.palmeira(384, 182, 26, 30, MATA)
        v.cipreste(412, 26, 182, 13, FOLHA)
        # passarela coberta
        v.ret(492, 134, 700, 178, cor("#1b2a2a"))
        v.ret(500, 146, 640, 172, cor("#3d4f55")); v.ret(500, 146, 640, 150, cor("#2a3a3e"))
        for x in range(520, L, 30): v.ret(x, 152, x + 16, 166, cor("#56707a"))
        v.poli([(480, 132), (700, 118), (700, 128), (480, 140)], VERDE_PILAR[0]); v.poli([(476, 128), (700, 113), (700, 119), (476, 133)], cor("#aab3b8"), cor("#59636b"))
        for x in range(480, L, 6): v.linha([(x, 129 - (x - 476) * 0.066), (x, 132 - (x - 476) * 0.066)], cor("#dfe5e8"))
        for x in (500, 556, 612): v.ret(x, 134, x + 6, 182, VERDE_PILAR[1], VERDE_PILAR[0]); v.linha([(x + 1, 134), (x + 1, 182)], VERDE_PILAR[2])
        # dois alunos conversando na passarela, atras da cerca viva
        fala = max(0, math.sin(fase))
        aluno(v, 523, 179, 5, bracos=(0, 0.25 + fala * 0.3), olha=1, dy=round(fala)); aluno(v, 541, 180, 4, bracos=(0.1 + max(0, -math.sin(fase)) * 0.35, 0), olha=-1, dy=round(max(0, -math.sin(fase))))
        v.cerca_viva(452, L, 166, 188, MATA)
        v.ret(0, 182, L, 210, GRAMA[1])
        return v

    def placa(fase):
        m = Camada(11, fase)
        m.ret(0, 184, L, 240, GRAMA[1])
        for y0, y1, t in ((184, 187, GRAMA[0]), (194, 200, GRAMA[2]), (209, 217, GRAMA[2])): m.ret(0, y0, L, y1, t)
        m.tufos(0, L, 192, 226, 90, GRAMA[0]); m.tufos(0, L, 196, 226, 60, GRAMA[3])
        # vaso com primavera
        m.poli([(116, 180), (152, 180), (148, 206), (120, 206)], cor("#dcc7a4"), cor("#8a7455")); m.ret(113, 176, 155, 182, cor("#ecdcbd"), cor("#8a7455"))
        m.poli([(142, 182), (151, 182), (147, 205), (141, 205)], cor("#c0a882")); m.linha([(119, 192), (149, 192)], cor("#b39a74"))
        m.copa(134, 162, 27, 17, MATA, 8)
        for x, y in ((118, 158), (127, 151), (140, 154), (150, 163), (133, 168), (122, 169)): m.ret(x, y, x + 1, y + 1, cor("#f0568c"))
        # canteiro florido e base
        m.cerca_viva(478, 566, 176, 197, MATA, 26)
        m.ret(176, 206, 474, 213, cor("#5d6272"), cor("#343848")); m.ret(177, 207, 473, 209, cor("#8b91a3"))
        m.ret(180, 214, 478, 215, GRAMA[0])
        h, y = 46, 160
        # coracao
        cx, forma = 206, []
        for i in range(60):
            g = 2 * math.pi * i / 60
            forma.append((cx + 1.62 * 16 * math.sin(g) ** 3, y + 21 - 1.52 * (13 * math.cos(g) - 5 * math.cos(2 * g) - 2 * math.cos(3 * g) - math.cos(4 * g))))
        for dx in range(4, 0, -1): m.poli([(a + dx, b) for a, b in forma], cor("#7d1f2b"))
        m.poli(forma, cor("#d63a42"), cor("#7d1f2b")); m.bola(cx - 12, y + 10, 6, 4, cor("#f0716d")); m.bola(cx - 14, y + 9, 3, 2, cor("#ffb0a4"))
        I = [[(0, 0), (.3, 0), (.3, 1), (0, 1)]]
        F = [[(0, 0), (.72, 0), (.72, .24), (.28, .24), (.28, .42), (.64, .42), (.64, .65), (.28, .65), (.28, 1), (0, 1)]]
        M = [[(0, 0), (.24, 0), (.48, .42), (.72, 0), (.96, 0), (.96, 1), (.7, 1), (.7, .46), (.48, .82), (.26, .46), (.26, 1), (0, 1)]]
        S = [[(.18, 0), (.6, 0), (.74, .1), (.76, .3), (.5, .3), (.48, .22), (.3, .22), (.27, .3), (.33, .38), (.64, .46), (.77, .6), (.77, .84), (.62, 1), (.16, 1), (.02, .88), (0, .68),
              (.27, .68), (.3, .78), (.46, .78), (.5, .7), (.44, .62), (.14, .53), (0, .38), (.02, .12)]]
        T = [[(0, 0), (.84, 0), (.84, .25), (.56, .25), (.56, 1), (.28, 1), (.28, .25), (0, .25)]]
        Lx = [[(0, 0), (.28, 0), (.28, .75), (.68, .75), (.68, 1), (0, 1)]]
        br, vd = tons("#8f9ab0", "#eef2f8", "#ffffff"), tons("#17482a", "#2f8a45", "#58b765")
        x = 240
        for f, w, t, l in ((I, .3, br, cor("#9b8f86")), (F, .72, br, cor("#9b8f86")), (M, .96, br, cor("#9b8f86")), (S, .77, br, cor("#9b8f86")), (T, .84, vd, cor("#5fc06a")), (Lx, .68, vd, cor("#5fc06a"))):
            letra(m, f, x, y, h, t, l); x += w * h + 9 - (5 if f is T else 0)
        m.tufos(180, 474, 216, 219, 26, GRAMA[3])
        return m

    def borboletas(fase):
        """Voo em laco perto das flores; as asas batem mais rapido que o voo."""
        c = Camada()
        for k, (t, (cx, cy)) in enumerate(((tons("#f2a53d", "#ffd766"), (34, 26)), (tons("#4c7fe0", "#9cc4ff"), (66, 18)))):
            x = cx + math.sin(fase + k * 2) * 24 + math.sin(fase * 2 + k) * 6
            y = cy + math.sin(fase * 2 + k * 1.3) * 9 + math.sin(fase * 5 + k) * 2
            aberta = math.sin(fase * 12 + k) > 0
            x, y = round(x), round(y)
            c.linha([(x, y - 1), (x, y + 2)], ESCURO)
            for lado in (-1, 1):
                if aberta: c.ret(min(x + lado, x + lado * 3), y - 2, max(x + lado, x + lado * 3), y, t[1]); c.ret(min(x + lado, x + lado * 2), y + 1, max(x + lado, x + lado * 2), y + 2, t[0])
                else: c.ret(x + lado, y - 3, x + lado, y + 1, t[0])
        return c

    f = Camada(14)
    meio_fio(f, 226, 9); calcada_de_tijolo(f, 238, 281, 6)
    f.ret(0, 236, L, 238, TIJOLO[0])
    meio_fio(f, 280, 8, False)
    f.tufos(0, L, 226, 227, 34, GRAMA[2]); f.tufos(0, L, 226, 227, 20, GRAMA[0]); f.tufos(0, L, 287, 288, 60, GRAMA[1])
    return dict(ceu=sky, nuvens=nuv, predio=b, arvores=tira([arvores]), letreiro=tira([placa]), borboletas=tira([borboletas], 48, (0, 0, 100, 44)), chao=f)


# ---------------------------------------------------------------- Fachada
def fachada():
    sky, nuv = ceu(21, [(60, 26, 40), (210, 44, 26), (330, 18, 36), (500, 34, 44)])
    b = Camada(22)
    for x in range(-10, L + 20, 36): b.copa(x, 150, 28, 26, MATA, 10)
    y = predio(b, 52, 588, 46, 74, porta=246)
    terreo(b, 60, 360, y, 184)
    for x in (120, 300): b.ret(x, 171, x + 30, 174, cor("#c9cdd6"), cor("#6f7684")); b.ret(x + 3, 175, x + 7, 184, cor("#8b91a0")); b.ret(x + 23, 175, x + 27, 184, cor("#8b91a0"))
    b.ret(530, y, 580, 186, cor("#1f2430")); b.ret(556, y + 4, 578, 186, cor("#343c4c"))
    b.poli([(346, y + 2), (356, y - 2), (356, 188), (346, 184)], PAREDE[0])
    b.ret(356, y - 2, 534, 188, PAREDE[2], PAREDE[0]); b.ret(356, 184, 534, 188, PAREDE[1])
    b.logo(366, y + 6, 8, 2)
    b.texto(401, y + 3, "INSTITUTO FEDERAL", 16, cor("#2b2f3c")); b.texto(401, y + 17, "MATO GROSSO DO SUL", 14, cor("#2f9e41")); b.texto(401, y + 30, "Câmpus Três Lagoas", 14, cor("#2f9e41"))
    b.ret(0, 184, L, 214, GRAMA[1])
    def jardim(fase):
        m = Camada(23, fase)
        m.ret(0, 188, L, 232, GRAMA[1]); m.ret(0, 188, L, 190, GRAMA[0]); m.ret(0, 198, L, 205, GRAMA[2])
        m.tufos(0, L, 194, 214, 80, GRAMA[0]); m.tufos(0, L, 198, 214, 40, GRAMA[3])
        m.ret(96, 196, 176, 203, cor("#8b91a3"), cor("#4a4f5e")); m.ret(97, 197, 175, 199, cor("#b9bfcd"))
        for x, topo in ((110, 56), (136, 46), (162, 56)):
            m.ret(x, topo, x + 2, 196, cor("#c9ced8"), None); m.linha([(x + 2, topo), (x + 2, 196)], cor("#6d7486")); m.bola(x + 1, topo - 1, 2, 2, cor("#f2c14e"))
        def bandeira(x, y, campo, w=36, h=23):
            # a onda corre do mastro para a ponta, e a dobra que desce fica na sombra
            g = [i * 0.35 - fase for i in range(w)]
            ondas = [round(math.sin(g[i]) * 2.2 * min(1, i / 9)) for i in range(w)]
            luz = [0.84 if math.cos(g[i]) > 0.45 and i > 3 else 1 for i in range(w)]
            tom = lambda i, c: tuple(int(v * luz[i]) for v in c[:3]) + (255,)
            for i in range(w): m.linha([(x + i, y + ondas[i]), (x + i, y + h + ondas[i])], tom(i, campo))
            return lambda i, j, c: m.ret(x + i, y + j + ondas[i], x + i, y + j + ondas[i], tom(i, c))
        p = bandeira(139, 50, cor("#2a9d47"))
        for i in range(36):
            for j in range(24):
                u, w = (i - 17.5) / 15.5, (j - 11.5) / 9.5
                if abs(u) + abs(w) <= 1: p(i, j, cor("#f7d038"))
                if (i - 17.5) ** 2 + (j - 11.5) ** 2 <= 25: p(i, j, cor("#27408b") if abs(j - 11 - (i - 17) * 0.15) > 0.8 else cor("#ffffff"))
        p = bandeira(165, 60, cor("#ffffff"), 32, 20)
        for i, l in enumerate(("rgg", "gg.", "ggg", "gg.")):
            for j, k in enumerate(l):
                for a in range(3):
                    for q in range(3):
                        if k != ".": p(9 + j * 4 + a, 3 + i * 4 + q, cor("#d8323c") if k == "r" else cor("#2f9e41"))
        p = bandeira(113, 60, cor("#2a9d47"), 20, 20)                # Mato Grosso do Sul: verde, faixa branca, azul e estrela
        for i in range(20):
            for j in range(21):
                k = i + j
                if 17 <= k <= 21: p(i, j, cor("#ffffff"))
                elif k > 21: p(i, j, cor("#2c6fc0"))
        for i, j in ((15, 14), (14, 15), (15, 15), (16, 15), (15, 16)): p(i, j, cor("#f7d038"))
        m.palmeira(60, 208, 40, 36, MATA); m.copa(262, 184, 25, 18, FOLHA, 8); m.copa(326, 186, 19, 15, MATA, 7)
        m.cerca_viva(196, 236, 180, 199, MATA)
        m.copa(622, 128, 38, 30, FOLHA, 11); m.poli([(618, 206), (620, 150), (627, 150), (630, 206)], cor("#5a4030"), cor("#33231c"))
        return m

    def banco(fase):
        """Aluno sentado no banco, mexendo no celular."""
        c, olhou = Camada(), math.sin(fase) > 0.6
        aluno(c, 14, 31, 7, bracos=(0.3, 0.3), sentado=True, olha=0 if olhou else 1)
        if not olhou: c.ret(18, 17, 20, 20, cor("#27303f")); c.ret(18, 17, 19, 18, cor("#a8d8fa"))
        return c

    f = Camada(24)
    f.ret(0, 212, L, 226, TIJOLO[2]); calcada_de_tijolo(f, 212, 226, 3); meio_fio(f, 225, 7); calcada_de_tijolo(f, 235, A, 9)
    for x in range(-60, L + 60, 88):                             # vagas do estacionamento
        k = (x - 320) * 0.32
        f.poli([(x, 236), (x + 4, 236), (x + 6 + k, 288), (x - 1 + k, 288)], cor("#f2c53d")); f.linha([(x + 4, 236), (x + 6 + k, 288)], cor("#c28f22"))
    for x, y0, k in ((196, 246, 1), (590, 248, 1)):              # cones
        f.poli([(x - 5, y0), (x + 5, y0), (x + 2, y0 - 25), (x - 2, y0 - 25)], cor("#f0562e"), cor("#8f2a18"))
        f.ret(x - 3, y0 - 17, x + 3, y0 - 13, cor("#ffffff")); f.ret(x - 4, y0 - 8, x + 4, y0 - 5, cor("#ffffff")); f.ret(x - 9, y0, x + 9, y0 + 3, cor("#d8451f"), cor("#8f2a18"))
    for x in range(20, 110, 15):                                 # bicicletario
        f.d.arc((x, 216, x + 16, 246), 180, 360, fill=cor("#59606f"), width=2); f.linha([(x, 231), (x, 238)], cor("#59606f"), 2); f.linha([(x + 15, 231), (x + 15, 238)], cor("#59606f"), 2)
    f.linha([(18, 239), (118, 239)], cor("#3b404d"), 2)
    return dict(ceu=sky, nuvens=nuv, predio=b, banco=tira([banco], caixa=(0, 0, 28, 34)), jardim=tira([jardim]), chao=f)


# ---------------------------------------------------------------- Quadra
def quadra():
    e = Camada(41)
    for i, t in enumerate(tons("#a8d8fa", "#c9e8fc", "#e6f5fd")): e.ret(0, i * 46, L, A, t)
    for x in range(-10, L + 20, 40): e.copa(x, 156, 30, 20, MATA, 9)
    e.ret(0, 168, L, 210, cor("#d8b98a"))

    r = Camada(42)
    cx, ybase = 320, 128
    arcos = [(178, 92), (232, 118), (300, 152), (392, 200)]
    # telhado: faixas entre os arcos
    masc = Image.new("L", (L, A), 0); md = ImageDraw.Draw(masc)
    md.rectangle((0, 0, L, ybase), fill=255); md.ellipse((cx - arcos[0][0], ybase - arcos[0][1], cx + arcos[0][0], ybase + arcos[0][1]), fill=0)
    for x0, x1 in ((0, cx - arcos[1][0] - 8), (cx + arcos[1][0] + 8, L)): md.rectangle((x0, 100, x1, ybase), fill=0)
    teto = Camada(43)
    for (rx, ry), t in zip(reversed(arcos), tons("#b9ad97", "#d2c6ae", "#e6dcc6", "#f3ebd9")): teto.bola(cx, ybase, rx + 40, ry + 24, t)
    for g in range(-90, 91, 12):
        a = math.radians(g); teto.linha([(cx + math.sin(a) * arcos[0][0], ybase - math.cos(a) * arcos[0][1]), (cx + math.sin(a) * 460, ybase - math.cos(a) * 240)], cor("#4c8a2c"), 2)
    r.im.paste(teto.im, (0, 0), masc)
    for rx, ry in arcos:                                         # trelicas verdes
        n, esp = 56, 7 + rx * 0.02
        P = lambda g, k: (cx + math.sin(g) * (rx + k), ybase - math.cos(g) * (ry + k))
        gs = [math.radians(-94 + 188 * i / n) for i in range(n + 1)]
        for i, (a, b) in enumerate(zip(gs, gs[1:])): r.linha([P(a, 0 if i % 2 else esp), P(b, esp if i % 2 else 0)], cor("#3f7a24"))
        for k in (0, esp): r.linha([P(g, k) for g in gs], cor("#63ad2f"), 2)
    # parede do fundo com cobogo
    r.d.pieslice((cx - 178, ybase - 92, cx + 178, ybase + 92), 180, 360, fill=cor("#3a3b46"))
    r.ret(cx - 178, ybase, cx + 178, 204, cor("#3a3b46")); r.ret(cx - 178, 150, cx + 178, 153, cor("#25262f"))
    for x in range(cx - 168, cx + 168, 8):
        for y in range(44, 146, 8):
            u, w = (x + 3 - cx) / 170, (y + 3 - ybase) / 86
            if (y >= ybase or u * u + w * w < 0.93) and y < 142:
                r.ret(x, y, x + 5, y + 5, cor("#b8c6f2") if y < 112 else cor("#8fb68a") if y < 128 else cor("#6d9468"))
    for x in (cx - 90, cx + 82): r.ret(x, ybase - 78, x + 8, 204, cor("#4b4c59"), cor("#25262f"))
    r.ret(cx - 176, 100, cx + 176, 105, cor("#4b4c59")); r.d.arc((cx - 178, ybase - 92, cx + 178, ybase + 92), 180, 360, fill=cor("#25262f"), width=4)
    # pilares verdes, arquibancada na direita e grade na esquerda
    for k in range(4): r.ret(cx + 180, 168 + k * 9, L, 204, tons("#5a5c6b", "#4c4e5c", "#40414e", "#343541")[k]); r.linha([(cx + 180, 168 + k * 9), (L, 168 + k * 9)], cor("#7d8092"))
    r.ret(0, 186, cx - 180, 204, cor("#40414e")); r.linha([(0, 186), (cx - 180, 186)], cor("#7d8092"))
    for x in range(cx + 196, L, 14): r.linha([(x, 148), (x, 168)], cor("#8f96a6"))
    for y in (148, 158): r.linha([(cx + 196, y), (L, y)], cor("#8f96a6"))
    p = Camada(45)                                               # na frente da torcida
    for x in range(4, cx - 180, 14): p.linha([(x, 160), (x, 186)], cor("#8f96a6"))
    for y in (160, 172): p.linha([(0, y), (cx - 180, y)], cor("#8f96a6"))
    for s in (-1, 1):
        for d, w in ((186, 13), (240, 17), (304, 20)):
            x = cx + s * d
            p.poli([(x - w * 0.5, 204), (x - w * 0.5, 112), (x + s * w * 0.9 + (w * 0.5 if s > 0 else -w * 0.5), 106), (x + w * 0.5, 204)] if s > 0 else [(x + w * 0.5, 204), (x + w * 0.5, 112), (x - w * 1.4, 106), (x - w * 0.5, 204)], cor("#8ed32f"), cor("#4c8a2c"))
            p.linha([(x - w * 0.5 + 2, 116), (x - w * 0.5 + 2, 203)], cor("#b9ee62"), 2)
    # tabela e gol
    for x in (311, 327): p.linha([(x, 146), (x, 203)], cor("#e9edf5"), 2)
    for y in range(152, 200, 10): p.linha([(311, y), (328, y + 8)], cor("#aab2c4"))
    p.ret(292, 112, 348, 146, cor("#f8fafc"), cor("#59606f")); p.ret(309, 126, 331, 141, None, cor("#d8323c")); p.ret(310, 127, 330, 140, None, cor("#d8323c"))
    p.linha([(312, 146), (328, 146)], cor("#f0562e"), 2)
    for y in range(170, 204, 5): p.linha([(276, y), (364, y)], cor("#7b7e90"))
    for x in range(276, 365, 6): p.linha([(x, 170), (x, 203)], cor("#7b7e90"))
    p.ret(272, 165, 368, 168, cor("#ffffff"), cor("#8f96a6")); p.ret(272, 165, 275, 204, cor("#ffffff"), cor("#8f96a6")); p.ret(365, 165, 368, 204, cor("#ffffff"), cor("#8f96a6"))

    def rede(fase):
        c = Camada()
        for k in range(5):
            v = math.sin(fase + k * 0.3)
            c.linha([(4 + k * 4, 3), (5 + k * 3.4 + v * 0.8, 7), (6 + k * 3 + v * 1.8, 12)], cor("#ffffff"))
        return c

    # torcida: na beira da quadra, na arquibancada (direita) e atras da grade (esquerda)
    beira = [(x, 203, False) for x in (156, 173, 189, 211, 246, 262, 382, 398, 422, 439, 455, 478)]
    degrau = [(527, 186, True), (543, 195, True), (541, 177, True), (582, 186, True), (598, 195, True), (596, 177, True), (612, 186, True)]
    grade = [(34, 187, False), (50, 187, False), (98, 187, False), (112, 187, False)]
    gente = sorted(degrau) + grade + beira
    muro = cor("#3a3b46")

    def torcida(fase):
        c = Camada()
        for i, (x, y, sentado) in enumerate(gente):
            g = fase + i * 2.4
            bate = i % 4 == 2 and math.sin(g) > 0
            aluno(c, x, y, i, bracos=(0.45, 0.45) if bate else (0.05, 0.05), sentado=sentado, dy=round(0.5 + 0.5 * math.sin(g)),
                  olha=1 if x < cx else -1, fundo=muro, some=0.3)
        return c

    def festa(fase):
        c = Camada()
        for i, (x, y, _) in enumerate(gente):
            g = fase + i * 2.4
            aluno(c, x, y, i, sobe=round(max(0, math.sin(g)) * 8), bracos=(0.85 + 0.15 * math.sin(g), 0.85 - 0.15 * math.sin(g)),
                  olha=1 if x < cx else -1, fundo=muro, some=0.3)
        return c

    f = Camada(44)
    f.ret(0, 202, L, A, cor("#a85c48")); f.ret(0, 202, L, 204, cor("#6d372c"))
    f.poli([(112, 208), (528, 208), (760, 288), (-120, 288)], cor("#2f8f62"))
    f.poli([(214, 208), (426, 208), (500, 246), (140, 246)], cor("#3aa574"))
    for x in (150, 230, 384, 470):                                # reflexo da luz no piso
        f.poli([(x, 210), (x + 26, 210), (x + 26 + (x - 307) * 0.35, 286), (x + (x - 320) * 0.35, 286)], cor("#4bb283"))
    br, am = cor("#f4f7f2"), cor("#f2c53d")
    f.linha([(112, 208), (528, 208), (760, 288)], br, 2); f.linha([(112, 208), (-120, 288)], br, 2)
    f.linha([(214, 208), (140, 246), (500, 246), (426, 208)], am, 2)
    f.d.arc((236, 232, 404, 262), 0, 180, fill=am, width=2)
    f.d.arc((180, 268, 460, 330), 180, 360, fill=br, width=2)
    return dict(fora=e, ginasio=r, torcida=tira([torcida, festa], caixa=(0, 130, L, 206)), frente=p, rede=tira([rede], caixa=(0, 0, 24, 14)), chao=f)


# ---------- gente de perto: maior que os alunos do fundo, para lugares fechados ----------
def colega(c, x, y, i, k=2.2, bracos=(0, 0), sentado=False, sobe=0, dy=0, olha=0, celular=False, fundo=None, some=0.0):
    """Aluno generico com uns 34 x k de altura. Os parametros sao os mesmos de aluno()."""
    pele, cabelo = PELES[(i * 7 + 1) % 4], CABELOS[(i * 5) % 4]
    manga = (cor("#8cc030"), cor("#2f9e53"), cor("#dfe5ee"))[i % 3]
    calca = (cor("#3f5f94"), cor("#2f2d3c"), cor("#5b6070"))[(i // 2) % 3]
    branco, sombra = cor("#eef2f8"), cor("#c3cbdb")
    f = Camada(); y = y - sobe
    quadril = y - (9 if sentado else 15) * k
    for s in (-1, 1):
        x0, x1 = sorted((x + s * 0.4 * k, x + s * 3.8 * k))
        f.ret(x0, quadril - 1, x1, y - k, calca); f.ret(x0 - (0.5 * k if s < 0 else 0), y - 1.3 * k, x1 + (0.5 * k if s > 0 else 0), y, cor("#e9edf5"))
    if sentado: f.ret(x - 4 * k, quadril - 1, x + 4 * k, quadril + 1.6 * k, calca)
    ombro = quadril - 11 * k + dy
    f.poli([(x - 4.4 * k, ombro + k), (x - 3 * k, ombro), (x + 3 * k, ombro), (x + 4.4 * k, ombro + k), (x + 3.9 * k, quadril), (x - 3.9 * k, quadril)], branco)
    f.poli([(x + 2 * k, ombro + k), (x + 4.4 * k, ombro + k), (x + 3.9 * k, quadril), (x + 2.4 * k, quadril)], sombra)
    f.linha([(x - 1.5 * k, ombro), (x, ombro + k), (x + 1.5 * k, ombro)], manga, 2)
    f.ret(x + 1.2 * k, ombro + 3 * k, x + 2 * k, ombro + 4 * k, cor("#2f9e41"))
    larg = max(3, round(2.3 * k))
    for s, alto in zip((-1, 1), bracos):
        ox, oy = x + s * 4.2 * k, ombro + 1.4 * k
        if celular: cx, cy, mx, my = ox + s * 0.6 * k, oy + 4.6 * k, x + s * 0.9 * k, oy + 4 * k
        else:
            a = math.radians(8 + alto * 150); cx, cy = ox + s * math.sin(a) * 4.6 * k, oy + math.cos(a) * 4.6 * k
            a = math.radians(4 + alto * 168); mx, my = cx + s * math.sin(a) * 4.4 * k, cy + math.cos(a) * 4.4 * k
        f.linha([(cx, cy), (mx, my)], pele, larg - 1); f.bola(mx, my, larg * 0.6, larg * 0.6, pele)
        f.linha([(ox, oy), (cx, cy)], manga, larg); f.bola(ox, oy, larg / 2, larg / 2, manga); f.bola(cx, cy, larg / 2 - 0.5, larg / 2 - 0.5, manga)
    if celular: f.ret(x - 1.1 * k, ombro + 3.6 * k, x + 1.1 * k, ombro + 6 * k, cor("#27303f"))
    cab, h = ombro - 4 * k, x + olha * 0.5 * k
    f.ret(x - 1.2 * k, cab + 2 * k, x + 1.2 * k, ombro + 1, pele)
    if i % 4 == 1:
        for s in (-1, 1): a, b = sorted((h + s * 2.5 * k, h + s * 4.5 * k)); f.d.rounded_rectangle((a, cab - 2 * k, b, ombro + 2.6 * k), 0.9 * k, fill=cabelo)
    if i % 4 == 2: f.bola(h, cab - 1.6 * k, 5.4 * k, 4.6 * k, cabelo)
    f.bola(h, cab, 3.5 * k, 3.9 * k, pele)
    f.d.pieslice((h - 4 * k, cab - 5 * k, h + 4 * k, cab + 3.4 * k), 180, 360, fill=cabelo)
    f.ret(h - 3.4 * k, cab - 1.2 * k, h + 3.4 * k, cab - 0.6 * k, cabelo)
    for s in (-1, 1): e = h + olha * 0.8 * k + s * 1.5 * k; f.ret(e - 0.3 * k, cab + 0.4 * k, e + 0.3 * k, cab + 1.4 * k, ESCURO)
    if i % 5 == 3: f.ret(h - 4 * k, cab - 2.4 * k, h + 4 * k, cab - 1.2 * k, cor("#d63a42"))
    masc = f.im.getchannel("A")
    base = Image.new("RGBA", (L, A), cor("#231d30")); base.putalpha(masc.filter(ImageFilter.MaxFilter(3)))
    base.alpha_composite(f.im)
    if some:
        limpo = base.getchannel("A"); base = Image.blend(base, Image.new("RGBA", (L, A), fundo), some); base.putalpha(limpo)
    c.im.alpha_composite(base)


def piso(c, y0, base, junta, vao=64, alto=9, claro=None, cresce=1.42):
    """Piso de placas em perspectiva, visto de frente."""
    c.ret(0, y0, L, A, base)
    ys, h = [y0], alto
    while ys[-1] < A: ys.append(ys[-1] + h); h *= cresce
    em = lambda x, y: x + (x - 320) * 0.5 * (y - y0) / (A - y0)
    xs = list(range(320 - vao * 9 // 2 - vao * 2, 320 + vao * 9 // 2 + vao * 2 + 1, vao))
    if claro:
        for j, (a, b) in enumerate(zip(ys, ys[1:])):
            for i, (x, w) in enumerate(zip(xs, xs[1:])):
                if (i + j) % 2: c.poli([(em(x, a), a), (em(w, a), a), (em(w, b), b), (em(x, b), b)], claro)
    for y in ys[1:]: c.linha([(0, y), (L, y)], junta)
    for x in xs: c.linha([(x, y0), (em(x, A), A)], junta)


def carteira(c, x, y, i=0):
    """Carteira escolar vista por tras: encosto preto furadinho e pranchinha branca."""
    ferro, preto = cor("#4a5060"), cor("#23222c")
    for s in (-1, 1):
        c.linha([(x + s * 11, y - 26), (x + s * 13, y - 1)], ferro, 3); c.linha([(x + s * 13, y - 1), (x + s * 8, y)], ferro, 2)
    c.linha([(x - 12, y - 10), (x + 12, y - 10)], ferro, 2)
    c.linha([(x + 15, y - 34), (x + 15, y - 24)], ferro, 3)
    c.ret(x - 14, y - 29, x + 14, y - 24, preto, cor("#121118"))
    c.poli([(x + 6, y - 40), (x + 30, y - 40), (x + 33, y - 34), (x + 17, y - 34), (x + 15, y - 37), (x + 6, y - 37)], cor("#f1eee4"), cor("#6e6a62"))
    c.d.rounded_rectangle((x - 14, y - 56, x + 14, y - 32), 3, fill=preto, outline=cor("#121118"))
    c.linha([(x - 11, y - 54), (x + 11, y - 54)], cor("#4a4858"))
    for a in range(-9, 10, 6):
        for b in (48, 42, 37): c.ret(x + a, y - b, x + a + 1, y - b + 1, cor("#8b90a0"))
    if i % 3 == 1: c.d.rounded_rectangle((x - 9, y - 40, x + 9, y - 18), 3, fill=cor("#3a5fa8"), outline=ESCURO); c.ret(x - 5, y - 30, x + 5, y - 23, cor("#2c4a88"), ESCURO)   # mochila


# ---------------------------------------------------------------- Sala de aula
PIXELS = {"S": "11110 10000 11110 00010 11110", "M": "10001 11011 10101 10001 10001", "A": "11110 10010 11110 10010 10010", "H": "10010 10010 11110 10010 10010",
          "Q": "11110 10010 10010 10100 11010", "U": "10010 10010 10010 10010 11110", "D": "11100 10010 10010 10010 11100", "R": "11100 10010 11100 10100 10010", "O": "11110 10010 10010 10010 11110"}


def sala():
    p = Camada(61)
    p.ret(0, 0, L, 132, cor("#cbc5b6")); p.ret(0, 0, L, 40, cor("#d8d3c5")); p.ret(0, 0, L, 26, cor("#e9e6dc")); p.ret(0, 26, L, 29, cor("#a49d8c"))
    for x in (120, 400): p.poli([(x, 6), (x + 120, 6), (x + 112, 18), (x + 8, 18)], cor("#ffffff"), cor("#b7b2a4"))
    p.ret(0, 132, L, 200, cor("#8a92a1")); p.linha([(0, 132), (L, 132)], cor("#737b8a")); p.ret(0, 133, L, 135, cor("#9ba3b1"))
    for x, y in ((206, 176), (322, 186), (430, 172), (72, 188), (560, 150)):      # tinta descascada
        p.poli([(x, y), (x + 7, y - 3), (x + 13, y + 1), (x + 9, y + 5), (x + 2, y + 4)], cor("#d5d8de"), cor("#737b8a"))
    p.ret(0, 200, L, 207, cor("#6a655f")); p.linha([(0, 200), (L, 200)], cor("#8d877f"))
    # basculantes, porta com losango de vidro, extintor e avisos
    p.ret(4, 44, 84, 66, cor("#f4f7fb"), cor("#7f8aa3"))
    for x in range(6, 82, 19): p.ret(x, 46, x + 17, 64, cor("#9fd0ee"), cor("#7f8aa3")); p.linha([(x + 5, 62), (x + 12, 48)], cor("#d8effb"), 2)
    p.ret(100, 58, 156, 200, cor("#7a4520"), cor("#4a2812")); p.ret(105, 63, 151, 200, cor("#b9702f")); p.ret(105, 63, 110, 200, cor("#cf8a44"))
    p.poli([(128, 84), (140, 102), (128, 120), (116, 102)], cor("#e9dcc0"), cor("#5b3216")); p.linha([(122, 104), (131, 92)], cor("#ffffff"), 2)
    p.ret(143, 134, 147, 146, cor("#d9dde6"), cor("#5b6070"))
    p.ret(106, 42, 150, 56, cor("#2f9e41"), cor("#1d5a2a")); p.texto(128, 50, "SAÍDA", 14, cor("#ffffff"), "mm")
    p.ret(8, 78, 60, 116, cor("#f8fafc"), cor("#8b91a3"))
    for y, w in ((84, 40), (90, 32), (96, 42), (102, 26), (108, 36)): p.linha([(12, y), (12 + w, y)], cor("#d8707a") if y == 84 else cor("#9fb0cc"))
    for x, y, c1 in ((68, 76, "#f2c53d"), (80, 82, "#ffffff"), (70, 98, "#ffffff"), (82, 104, "#e98a94")): p.ret(x, y, x + 10, y + 14, cor(c1), cor("#8b8577")); p.linha([(x + 2, y + 4), (x + 8, y + 4)], cor("#6e7486")); p.linha([(x + 2, y + 8), (x + 7, y + 8)], cor("#a3a9b8"))
    p.ret(168, 136, 180, 168, cor("#d63a42"), cor("#7d1f2b")); p.ret(171, 130, 177, 136, cor("#2a2438")); p.ret(170, 146, 178, 156, cor("#f4f7fb")); p.linha([(177, 132), (184, 144)], cor("#2a2438"), 2)
    # quadro de vidro com os post-its
    p.ret(196, 63, 460, 160, cor("#a5a99f")); p.ret(192, 60, 456, 156, cor("#d3e8df"), cor("#7ea396")); p.ret(193, 61, 455, 63, cor("#f1faf6"))
    p.linha([(250, 60), (250, 156)], cor("#8fb3a7")); p.poli([(204, 154), (226, 62), (238, 62), (216, 154)], cor("#e0f0ea"))
    p.poli([(424, 154), (446, 62), (454, 62), (454, 84), (437, 154)], cor("#e0f0ea"))
    for x in (199, 244, 256, 449):
        for y in (67, 149): p.bola(x, y, 2, 2, cor("#5b6478"))
    for x0, x1, y in ((264, 300, 148), (322, 352, 148)): p.linha([(x0, y), (x1, y)], cor("#f7fbf9"), 2)
    for y, w in ((78, 24), (86, 30), (94, 18), (112, 26), (120, 20)): p.linha([(203, y), (203 + w, y + (y % 3) - 1)], cor("#5f8fd0"))
    # relogio e mesa do professor
    p.bola(219, 47, 11, 11, cor("#23222c")); p.bola(219, 47, 8, 8, cor("#f8fafc"))
    for g in range(0, 360, 90): a = math.radians(g); p.ret(219 + math.sin(a) * 6, 47 - math.cos(a) * 6, 219 + math.sin(a) * 6, 47 - math.cos(a) * 6, ESCURO)
    p.linha([(219, 47), (222, 43)], ESCURO)
    p.ret(484, 162, 586, 168, cor("#cf8a44"), cor("#5b3216")); p.ret(490, 169, 580, 206, cor("#a86430"), cor("#5b3216")); p.ret(492, 171, 578, 173, cor("#8a4e22")); p.ret(540, 178, 574, 190, cor("#b9702f"), cor("#5b3216")); p.ret(555, 183, 559, 185, cor("#f2c53d"))
    p.ret(500, 145, 507, 161, cor("#35b7a4"), cor("#17685c")); p.ret(501, 141, 506, 145, cor("#eef2f8"), cor("#17685c"))
    p.ret(518, 155, 546, 158, cor("#3a5fa8"), ESCURO); p.ret(520, 158, 548, 161, cor("#d63a42"), ESCURO)
    # cortina bege com a janela atras
    p.ret(596, 44, L, 172, cor("#bfe3f7"), cor("#7f8aa3")); p.ret(588, 40, L, 44, cor("#7f8aa3"))
    for i, x in enumerate(range(602, L + 8, 9)): p.poli([(x, 44), (x + 9, 44), (x + 10, 188), (x - 1, 188)], cor("#e3d3b4") if i % 2 else cor("#cdb994")); p.linha([(x, 46), (x - 1, 187)], cor("#a8936c"))

    def recados(fase):
        """SMASH QUADRO escrito com post-its; alguns balancam com o vento do ventilador."""
        c, r = Camada(), random.Random(8)
        def escreve(txt, x0, y0, n, paleta):
            x = x0
            for letra_ in txt:
                linhas = PIXELS[letra_].split()
                larg = 5 if letra_ == "M" else 4
                for j, linha in enumerate(linhas):
                    for i in range(larg):
                        if linha[i] != "1": continue
                        t, solto = paleta(x + i * n, r), r.random() < 0.3
                        a, b = x + i * n, y0 + j * n
                        c.ret(a, b, a + n - 1, b + n - 1, t); c.ret(a, b, a + n - 1, b, tuple(min(255, v + 34) for v in t[:3]) + (255,))
                        if solto and math.sin(fase + a) > 0.2: c.ret(a + 1, b + n - 2, a + n - 1, b + n - 1, tuple(int(v * 0.7) for v in t[:3]) + (255,)); c.ret(a, b + n - 1, a, b + n - 1, (0, 0, 0, 0))
                x += (larg + 1) * n
            return x
        azul = tons("#3b4fc4", "#4a63d8", "#5b7ae4", "#3f8fd8")
        escreve("SMASH", 262, 70, 7, lambda x, r: azul[min(3, max(0, int((x - 262) / 44)))] if r.random() < 0.75 else r.choice(azul))
        verde, roxo, claro = tons("#6fae58", "#8cc47a"), tons("#8a6cc8", "#a88ad8"), tons("#c9b8e8", "#bfe0c4")
        escreve("QUADRO", 266, 113, 6, lambda x, r: r.choice(verde if x < 325 else roxo if x < 380 else claro))
        for a, b in ((252, 95), (441, 90)):
            for i, l in enumerate(("0110", "1111", "0110")):
                for j, v in enumerate(l):
                    if v == "1": c.ret(a + j * 2, b + i * 3, a + j * 2 + 1, b + i * 3 + 2, cor("#f7d038") if i < 2 else cor("#5fb0ea"))
        a = fase                                                         # ponteiro dos segundos do relogio
        c.linha([(219, 47), (219 + math.sin(a) * 6, 47 - math.cos(a) * 6)], cor("#d63a42"))
        return c

    def ventilador(fase):
        """Ventilador de parede preto. Tres pas, entao um terco de volta fecha o ciclo."""
        c, (cx, cy) = Camada(), (28, 28)
        c.ret(cx - 3, cy + 16, cx + 3, 56, cor("#2a2a34")); c.bola(cx, cy, 25, 25, cor("#3a3b46")); c.bola(cx, cy, 24, 24, cor("#b9b4a6"))
        for k in range(3):
            a = fase / 3 + k * 2 * math.pi / 3
            P = lambda g, d: (cx + math.sin(a + g) * d, cy - math.cos(a + g) * d)
            c.poli([(cx, cy), P(-0.15, 20), P(0.35, 21), P(0.6, 14)], cor("#23222c"))
        for d in (24, 16): c.d.ellipse((cx - d, cy - d, cx + d, cy + d), outline=cor("#4a4c58"))
        for g in range(0, 360, 30): a = math.radians(g); c.linha([(cx + math.sin(a) * 7, cy - math.cos(a) * 7), (cx + math.sin(a) * 24, cy - math.cos(a) * 24)], cor("#6b6e7c"))
        c.bola(cx, cy, 5, 5, cor("#23222c")); c.bola(cx - 1, cy - 1, 2, 2, cor("#6b6e7c"))
        return c

    gente = [(26, 0), (74, 5), (176, 2), (470, 7), (560, 4), (612, 1)]
    parede = cor("#8a92a1")

    def turma(fase):
        c = Camada()
        for i, (x, n) in enumerate(gente):
            g = fase + i * 2.1; palma = i % 3 == 1
            colega(c, x, 216, n, 2.35, celular=palma, bracos=(0.04, 0.04 + 0.1 * max(0, math.sin(g))), dy=round(0.6 + 0.6 * math.sin(g)), olha=1 if x < 320 else -1, fundo=parede, some=0.18)
        return c

    def bagunca(fase):
        c = Camada()
        for i, (x, n) in enumerate(gente):
            g = fase + i * 2.1
            colega(c, x, 216, n, 2.35, sobe=round(max(0, math.sin(g)) * 9), bracos=(0.86 + 0.12 * math.sin(g), 0.86 - 0.12 * math.sin(g)), olha=1 if x < 320 else -1, fundo=parede, some=0.18)
        return c

    m = Camada(64)
    for i, x in enumerate((6, 52, 100, 148, 494, 540, 588, 634)): carteira(m, x, 226 + (i % 2) * 3, i)
    f = Camada(65)
    piso(f, 206, cor("#aaa69c"), cor("#827e76"), 74, 10)
    f.ret(0, 206, L, 208, cor("#7d786f"))
    for _ in range(950):                                                 # pedrinhas do granilite
        y = f.rnd.randint(210, A - 1); x = f.rnd.randint(0, L)
        f.ret(x, y, x + (1 if y > 240 else 0), y, f.rnd.choice(tons("#8f8b82", "#c6c2b8", "#c6c2b8", "#77736b")))
    return dict(parede=p, recados=tira([recados], caixa=(206, 34, 456, 148)), ventilador=tira([ventilador], caixa=(0, 0, 56, 58)),
                turma=tira([turma, bagunca], caixa=(0, 104, L, 220)), carteiras=m, chao=f)


# ---------------------------------------------------------------- Patio
def patio():
    sky, nuv = ceu(71, [(90, 50, 36), (300, 60, 30), (470, 46, 40)])
    b = Camada(72)
    for x in range(-10, L + 20, 34): b.copa(x, 150, 27, 26, MATA, 10)
    y = predio(b, 170, 720, 50, 66)
    terreo(b, 178, 720, y, 190)
    b.ret(0, 184, L, 214, cor("#c9a184")); b.ret(0, 184, L, 187, cor("#a87f64"))

    def jardim(fase):
        v = Camada(73, fase)
        # carro branco na rua, atras do jardim
        v.d.rounded_rectangle((348, 160, 420, 180), 5, fill=PAREDE[2], outline=cor("#6b7488")); v.poli([(358, 161), (368, 147), (398, 147), (411, 161)], PAREDE[2], cor("#6b7488"))
        v.poli([(363, 160), (370, 149), (381, 149), (381, 160)], cor("#3a4a5e")); v.poli([(384, 160), (384, 149), (397, 149), (406, 160)], cor("#3a4a5e")); v.ret(348, 165, 351, 169, cor("#e0484c")); v.linha([(353, 171), (416, 171)], PAREDE[0])
        for x in (363, 405): v.bola(x, 180, 7, 7, ESCURO); v.bola(x, 180, 3, 3, PAREDE[0])
        v.ret(0, 186, L, 214, GRAMA[1]); v.ret(0, 186, L, 188, GRAMA[0]); v.ret(0, 196, L, 202, GRAMA[2]); v.tufos(0, L, 192, 210, 90, GRAMA[0]); v.tufos(0, L, 194, 210, 50, GRAMA[3])
        # arvore de folhas penduradas
        for cx, topo, meia in ((112, 40, 34), (222, 70, 24)):
            v.ret(cx - 4, 176, cx + 4, 200, cor("#5a4030"), cor("#33231c"))
            r = random.Random(cx)
            for camada, (t, n) in enumerate(((FOLHA[0], 90), (FOLHA[1], 120), (FOLHA[2], 110), (cor("#93bf4a"), 60))):
                for _ in range(n):
                    u = r.random() ** 0.8; lado = r.uniform(-1, 1)
                    larg = meia * min(1, 0.25 + u * 1.5) * (1 - max(0, u - 0.85) * 1.5)
                    px, py = cx + lado * larg * (1 - camada * 0.07), topo + u * (176 - topo) - camada * 2
                    s = v.sopro(px, py, 2)[0]; q = r.uniform(9, 15)
                    v.poli([(px - 2, py), (px + 2, py), (px + s + lado * 2, py + q)], t)
        v.palmeira(470, 196, 34, 38, MATA)
        v.cerca_viva(-6, 72, 176, 200, MATA, 8); v.cerca_viva(276, 338, 180, 202, MATA, 6); v.cerca_viva(520, L, 174, 200, MATA, 14)
        return v

    # cobertura: telhado de zinco visto por baixo, vigas e pilares verdes
    t = Camada(74)
    t.ret(0, 0, L, 58, cor("#7d8791"))
    for x in range(-520, 1160, 32):
        t.poli([(x, 0), (x + 17, 0), (320 + (x + 17 - 320) * 0.52, 58), (320 + (x - 320) * 0.52, 58)], cor("#8d98a2"))
        t.linha([(x, 0), (320 + (x - 320) * 0.52, 58)], cor("#6d7882"))
    for x in (-160, 60, 580, 800): t.poli([(x - 9, 0), (x + 9, 0), (320 + (x - 320) * 0.52 + 4, 58), (320 + (x - 320) * 0.52 - 4, 58)], VERDE_PILAR[0])
    t.ret(0, 30, L, 35, VERDE_PILAR[0]); t.linha([(0, 30), (L, 30)], VERDE_PILAR[1])
    t.ret(0, 58, L, 70, VERDE_PILAR[1], VERDE_PILAR[0]); t.linha([(0, 60), (L, 60)], VERDE_PILAR[2]); t.ret(0, 71, L, 73, cor("#4d5862"))
    for x in (92, 540):
        for s in (-1, 1): t.linha([(x, 112), (x + s * 46, 68)], VERDE_PILAR[0], 7); t.linha([(x, 111), (x + s * 45, 68)], VERDE_PILAR[1], 4)
        t.ret(x - 6, 70, x + 6, 224, VERDE_PILAR[1], VERDE_PILAR[0]); t.ret(x - 4, 71, x - 3, 223, VERDE_PILAR[2]); t.ret(x - 11, 219, x + 11, 226, cor("#8f9aa3"), cor("#4d5862"))
    for x in (236, 404): t.linha([(x, 70), (x, 80)], ESCURO); t.bola(x, 83, 4, 4, cor("#fff3c0")); t.ret(x - 2, 78, x + 2, 80, cor("#4d5862"))
    madeira = tons("#54332a", "#7a4c3c", "#99654f")
    for x0, x1 in ((112, 214), (430, 522)):                              # bancos de ripas com pe de ferro
        for x in (x0 + 9, x1 - 9): t.poli([(x - 4, 194), (x + 4, 194), (x + 8, 224), (x + 3, 224), (x, 208), (x - 3, 224), (x - 8, 224)], cor("#2a2a34"))
        for y in (172, 181): t.ret(x0, y, x1, y + 6, madeira[1], madeira[0]); t.linha([(x0 + 1, y + 1), (x1 - 1, y + 1)], madeira[2])
        t.ret(x0 - 2, 195, x1 + 2, 201, madeira[1], madeira[0]); t.linha([(x0 - 1, 196), (x1 + 1, 196)], madeira[2])

    gente = [(130, 5, True), (162, 2, True), (196, 9, False), (450, 4, True), (500, 6, True), (30, 7, False), (598, 11, False)]

    def recreio(fase):
        c = Camada()
        for i, (x, n, senta) in enumerate(gente):
            g = fase + i * 1.7; mexe = i % 2 == 0
            olha = 0 if mexe else (1 if x < 320 else -1)
            colega(c, x, 223 if senta else 222, n, 2.2, sentado=senta, celular=mexe, bracos=(0.03, 0.2 + 0.18 * max(0, math.sin(g))) if not mexe else (0, 0), dy=round(0.5 + 0.5 * math.sin(g)), olha=olha)
        return c

    def agito(fase):
        c = Camada()
        for i, (x, n, _) in enumerate(gente):
            g = fase + i * 1.7
            colega(c, x, 222, n, 2.2, sobe=round(max(0, math.sin(g)) * 8), bracos=(0.85 + 0.12 * math.sin(g), 0.85 - 0.12 * math.sin(g)), olha=1 if x < 320 else -1)
        return c

    f = Camada(75)
    piso(f, 212, cor("#c79b7c"), cor("#a1765b"), 92, 14, None, 1.5)
    for _ in range(420): x, y = f.rnd.randint(0, L), f.rnd.randint(216, A); f.ret(x, y, x + f.rnd.randint(1, 3), y, f.rnd.choice(tons("#b88a6c", "#d6ad8f")))
    for x, y in ((60, 236), (250, 268), (410, 232), (560, 262)): f.linha([(x, y), (x + 9, y + 4), (x + 15, y + 3), (x + 26, y + 9)], cor("#94694f"))
    f.poli([(0, 266), (L, 266), (L, 278), (0, 278)], cor("#a4503f"), cor("#7d382b"))                       # faixa tatil
    for x in range(-60, L + 60, 26): f.linha([(x, 266), (x + (x - 320) * 0.06, 278)], cor("#7d382b"))
    for x in range(4, L, 9): f.ret(x, 269, x + 3, 270, cor("#c26b57")); f.ret(x + 4, 274, x + 7, 275, cor("#c26b57"))

    branco, sujo, preto = cor("#f4efe4"), cor("#cfc3b1"), cor("#25232d")

    def contorna(g):
        base = Image.new("RGBA", (L, A), cor("#231d30")); base.putalpha(g.im.getchannel("A").filter(ImageFilter.MaxFilter(3))); base.alpha_composite(g.im)
        s = Camada(); s.im = base; s.d = ImageDraw.Draw(base); return s

    def soneca(fase):
        """O cachorro do patio, de barriga para cima, mexendo as patas."""
        g, m = Camada(), math.sin(fase)
        g.linha([(62, 40), (70, 41 + m * 1.5), (75, 38 + m * 3)], branco, 3)                                # rabo
        for x, dx, k in ((52, 9, 1), (45, 5, -1)): g.linha([(x, 32), (x + dx, 21 + m * k * 1.5), (x + dx + 5, 14 + m * k * 2.5)], sujo if k < 0 else branco, 4); g.bola(x + dx + 5, 13 + m * k * 2.5, 2.6, 2, branco)
        g.bola(41, 38, 23, 8, sujo); g.bola(40, 37, 22, 7.5, branco); g.bola(43, 35, 13, 4, cor("#e8c9b8"))
        for x, y in ((36, 34), (47, 36), (52, 33)): g.ret(x, y, x + 2, y + 1, cor("#9a8478"))
        for x, k in ((31, 1), (25, -1)): g.linha([(x, 33), (x + 1, 25 + m * k), (x - 5, 22 + m * k * 1.6)], branco if k > 0 else sujo, 4); g.bola(x - 6, 22 + m * k * 1.6, 2.4, 2, branco)
        g.poli([(20, 32), (24, 31), (24, 45), (20, 45)], cor("#4f6b2c")); g.ret(20, 43, 23, 46, cor("#f2c53d"))    # coleira
        g.bola(13, 39, 8, 6, preto); g.poli([(9, 34), (2, 31), (1, 35), (8, 41)], branco); g.bola(2, 32, 1.6, 1.4, preto); g.poli([(13, 41), (18, 42), (13, 48), (9, 46)], preto)
        g.linha([(10, 38), (13, 38)], cor("#c9bfb0"))
        return contorna(g)

    def atento(fase):
        """Alguem apanhou: o cachorro senta e late."""
        g, m = Camada(), math.sin(fase * 2)
        g.linha([(56, 42), (64, 38 - m * 2), (68, 31 - m * 5)], branco, 3)
        g.poli([(30, 20), (42, 20), (58, 38), (57, 46), (32, 46)], branco); g.poli([(48, 28), (58, 38), (57, 46), (46, 46)], sujo); g.bola(47, 31, 5, 4, preto)
        for x in (32, 38): g.ret(x, 30, x + 3, 46, branco if x > 32 else sujo); g.ret(x - 2, 45, x + 3, 46, branco)
        g.poli([(28, 18), (41, 18), (41, 23), (29, 23)], cor("#4f6b2c")); g.ret(31, 22, 34, 25, cor("#f2c53d"))
        g.bola(34, 11, 8, 7, preto); g.poli([(38, 5), (44, 8), (43, 16), (38, 14)], preto); g.poli([(30, 8), (19, 11), (19, 14), (30, 16)], branco); g.bola(19, 11, 1.8, 1.6, preto)
        if m > 0: g.poli([(29, 15), (21, 18), (28, 19)], cor("#c4454c"))
        g.ret(29, 8, 30, 9, branco)
        c = contorna(g)
        if m > 0:
            for a, b in (((13, 7), (8, 4)), ((13, 12), (6, 12)), ((13, 17), (8, 20))): c.linha([a, b], branco, 2)
        return c

    return dict(ceu=sky, nuvens=nuv, predio=b, jardim=tira([jardim]), cobertura=t, gente=tira([recreio, agito], caixa=(0, 104, L, 226)), cachorro=tira([soneca, atento], caixa=(0, 0, 80, 50)), chao=f)


# ---------------------------------------------------------------- Biblioteca
def biblioteca():
    p = Camada(81)
    p.ret(0, 0, L, A, cor("#cfd8e0")); p.ret(0, 0, L, 36, cor("#eef2f6"))
    for x in range(-100, L + 100, 62): p.linha([(x, 36), (320 + (x - 320) * 1.5, 0)], cor("#cdd5dd"))
    for y in (12, 26): p.linha([(0, y), (L, y)], cor("#cdd5dd"))
    for x in (96, 300, 500): p.poli([(x - 34, 8), (x + 34, 8), (x + 28, 20), (x - 28, 20)], cor("#ffffff"), cor("#aab6c2"))
    p.ret(0, 36, L, 39, cor("#aab6c2"))
    for x in (224, 566):                                                 # colunas com a placa do extintor
        p.ret(x, 36, x + 26, 204, cor("#f4f7fb"), cor("#8f9db0")); p.ret(x + 19, 37, x + 25, 204, cor("#c3cedb")); p.ret(x + 5, 44, x + 17, 58, cor("#d63a42"), cor("#7d1f2b")); p.ret(x + 9, 48, x + 13, 55, cor("#ffffff")); p.ret(x + 10, 46, x + 12, 48, cor("#ffffff"))

    e = Camada(82)
    vd = tons("#0d3a24", "#17693a", "#1f8a4b", "#43b26e")
    livros = tons("#b8514a", "#c98a45", "#d3b65c", "#4d7fb0", "#6a5fa0", "#3f8f86", "#cfc6b4", "#8c4a66", "#56627a")
    def estante(x0, x1, topo):
        e.ret(x0, topo, x1, 206, vd[0], cor("#08261a")); e.ret(x0, topo, x1, topo + 5, vd[2], cor("#08261a"))
        ys = list(range(topo + 6, 200, 25))
        for y in ys:
            base = min(204, y + 22); x = x0 + 5
            while x < x1 - 8:
                if e.rnd.random() < 0.1: x += e.rnd.randint(5, 11); continue
                w, h, t = e.rnd.randint(3, 6), e.rnd.randint(13, 18), e.rnd.choice(livros)
                t = tuple(int(v * 0.86) for v in t[:3]) + (255,)
                if e.rnd.random() < 0.07 and x + 11 < x1 - 5: e.poli([(x, base), (x + 4, base), (x + 10, base - h + 2), (x + 6, base - h)], t, cor("#08261a")); x += 12; continue
                e.ret(x, base - h, x + w - 1, base, t); e.linha([(x + w - 1, base - h), (x + w - 1, base)], tuple(int(v * 0.7) for v in t[:3]) + (255,))
                if w > 4: e.ret(x + 1, base - h + 3, x + w - 3, base - h + 4, cor("#efe6d2"))
                e.ret(x, base - 4, x + w - 2, base - 3, cor("#e6dfd0")); x += w
            e.ret(x0, base + 1, x1, base + 3, vd[2], None); e.linha([(x0, base + 1), (x1, base + 1)], vd[3])
        for x in (x0, x1 - 3): e.ret(x, topo, x + 3, 206, vd[1])
    def cabeceira(x, num, topo=58):
        e.ret(x, topo + 20, x + 58, 208, vd[2], cor("#08261a")); e.ret(x + 1, topo + 21, x + 5, 207, vd[3]); e.ret(x + 52, topo + 21, x + 57, 207, vd[1])
        for y in range(topo + 32, 200, 17):
            for a in (11, 32): e.d.rounded_rectangle((x + a, y, x + a + 15, y + 4), 2, fill=vd[0])
        e.ret(x - 2, topo, x + 60, topo + 22, cor("#f8fafc"), cor("#4b5464"))
        for s in (-1, 1): m = x + 29 + s * 23; e.poli([(m - s * 4, topo + 7), (m - s * 4, topo + 15), (m + s * 5, topo + 11)], cor("#2a2438"))
        e.texto(x + 17, topo + 12, "A", 15, cor("#2a2438"), "mm"); e.texto(x + 29, topo + 10, str(num), 21, cor("#1f8a4b"), "mm"); e.texto(x + 42, topo + 12, "B", 15, cor("#2a2438"), "mm")
        e.ret(x + 11, topo + 38, x + 47, topo + 66, cor("#ffffff"), cor("#4b5464")); e.texto(x + 30, topo + 46, "AVISO", 15, cor("#d63a42"), "mm")
        for y in (topo + 55, topo + 59, topo + 63): e.linha([(x + 15, y), (x + 43 - (y % 3) * 4, y)], cor("#8f9db0"))
    for x0, x1 in ((-4, 30), (92, 214), (262, 292), (354, 436), (498, 560), (600, L + 4)): estante(x0, x1, 76)
    for x, n in ((32, 1), (294, 3), (438, 4)): cabeceira(x, n)
    cabeceira(156, 2)

    mesa = Camada(83)
    def monitor(x, y):
        mesa.ret(x - 3, y - 6, x + 3, y, cor("#2a2a34")); mesa.ret(x - 10, y - 2, x + 10, y, cor("#2a2a34")); mesa.d.rounded_rectangle((x - 24, y - 38, x + 24, y - 6), 2, fill=cor("#1b1b24"), outline=cor("#0d0d13")); mesa.ret(x - 21, y - 35, x + 21, y - 10, cor("#2ea04a"))
        mesa.poli([(x - 21, y - 10), (x - 6, y - 24), (x + 4, y - 16), (x + 12, y - 22), (x + 21, y - 14), (x + 21, y - 10)], cor("#1f7d38"))
    for x0, x1 in ((40, 250), (392, 604)):
        mesa.ret(x0, 180, x1, 186, cor("#c5874d"), cor("#5b3216")); mesa.linha([(x0 + 1, 181), (x1 - 1, 181)], cor("#e0aa70")); mesa.ret(x0 + 6, 187, x1 - 6, 206, cor("#9c6236"), cor("#5b3216")); mesa.linha([(x0 + 7, 189), (x1 - 7, 189)], cor("#7a4824"), 2)
        for x in (x0 + 14, x1 - 14): mesa.ret(x - 3, 206, x + 3, 222, cor("#2a2a34")); mesa.ret(x - 10, 221, x + 10, 224, cor("#2a2a34"))
    monitor(76, 180); monitor(570, 180)
    for x in (182, 452): mesa.poli([(x - 15, 162), (x + 15, 162), (x + 17, 179), (x - 17, 179)], cor("#8f97a6"), cor("#4b5464")); mesa.bola(x, 170, 2, 2, cor("#c9d0dc")); mesa.ret(x - 19, 179, x + 19, 181, cor("#6b7488"))   # notebooks vistos por tras
    for x, y, w, t in ((112, 174, 22, "#b8514a"), (114, 169, 19, "#4d7fb0"), (113, 164, 21, "#d3b65c"), (518, 174, 22, "#6a5fa0"), (516, 169, 20, "#3f8f86")): mesa.ret(x, y, x + w, y + 5, cor(t), ESCURO); mesa.ret(x + 2, y + 2, x + 5, y + 3, cor("#efe6d2"))
    mesa.ret(222, 164, 229, 179, cor("#4b8a5a"), ESCURO); mesa.ret(223, 160, 228, 164, cor("#2a2a34"))
    for x in (24, 622):                                                  # cadeiras pretas na ponta das mesas
        mesa.d.rounded_rectangle((x - 16, 160, x + 16, 184), 4, fill=cor("#23222c"), outline=cor("#121118")); mesa.ret(x - 9, 166, x + 9, 170, cor("#4a4c58")); mesa.ret(x - 17, 196, x + 17, 201, cor("#23222c"), cor("#121118"))
        for s in (-1, 1): mesa.linha([(x + s * 14, 182), (x + s * 16, 226)], cor("#2a2a34"), 3)

    def telas(fase):
        """Icones na area de trabalho e um cursor passeando."""
        c = Camada()
        for i in range(3):
            for j in range(4): c.ret(3 + i * 6, 4 + j * 6, 5 + i * 6, 6 + j * 6, tons("#f2c53d", "#6fb7ea", "#ffffff", "#f0846a")[(i + j * 2) % 4])
        a, b = 29 + math.sin(fase) * 8, 13 + math.cos(fase) * 6
        c.poli([(a, b), (a, b + 5), (a + 3, b + 3)], cor("#ffffff"))
        return c

    gente = [(148, 7, 1), (196, 10, -1), (430, 5, 1), (488, 2, -1)]
    fundo = cor("#17693a")

    def lendo(fase):
        c = Camada()
        for i, (x, n, lado) in enumerate(gente):
            g = fase + i * 1.9
            colega(c, x, 204, n, 2.35, sentado=True, bracos=(0.05, 0.05), dy=round(0.6 + 0.6 * math.sin(g)), olha=lado if math.sin(g) > -0.4 else 0, fundo=fundo, some=0.08)
        return c

    def silencio(fase):
        """Barulho na biblioteca: todo mundo levanta e pede silencio."""
        c = Camada()
        for i, (x, n, lado) in enumerate(gente):
            g = fase + i * 1.9
            colega(c, x, 204, n, 2.35, bracos=(0.05, 0.5 + 0.06 * math.sin(g)), dy=round(0.6 + 0.6 * math.sin(g)), olha=1 if x < 320 else -1, fundo=fundo, some=0.08)
        for i, (x, y) in enumerate(((170, 92), (456, 90))):
            y += round(math.sin(fase + i * 2) * 2)
            c.poli([(x - 5, y + 8), (x + 5, y + 8), (x - 2, y + 18)], cor("#ffffff"), ESCURO); c.d.rounded_rectangle((x - 25, y - 11, x + 25, y + 10), 6, fill=cor("#ffffff"), outline=ESCURO); c.ret(x - 3, y + 8, x + 3, y + 9, cor("#ffffff"))
            c.texto(x + 1, y - 1, "Shhh!", 21, cor("#d63a42"), "mm")
        return c

    f = Camada(85)
    piso(f, 206, cor("#d5dce3"), cor("#a3afbc"), 70, 10, cor("#cbd3dc"))
    f.ret(0, 206, L, 208, cor("#8f9db0"))
    for x in (110, 330, 540):                                            # reflexo das lampadas
        for y in range(214, A, 5): w = 16 + (y - 214) * 0.35 + (y % 3) * 2; k = (x - 320) * 0.4 * (y - 206) / 82; f.linha([(x + k - w, y), (x + k + w, y)], cor("#eef3f7"))
    return dict(parede=p, estantes=e, gente=tira([lendo, silencio], caixa=(0, 70, L, 216)), mesas=mesa, telas=tira([telas], caixa=(0, 0, 42, 28)), chao=f)


CENAS = {"letreiro": letreiro, "fachada": fachada, "quadra": quadra, "sala": sala, "patio": patio, "biblioteca": biblioteca}


def gerar(nome):
    pasta = RAIZ / "img" / "cenarios" / nome
    pasta.mkdir(parents=True, exist_ok=True)
    for camada, c in CENAS[nome]().items():
        (c.im if isinstance(c, Camada) else c).save(pasta / f"{camada}.png", optimize=True)


if __name__ == "__main__":
    with Pool(4) as varios:                                      # quatro cenarios de cada vez
        varios.map(gerar, sys.argv[1:] or CENAS, 1)
    print("Cenarios gerados em", RAIZ / "img" / "cenarios")
    listar_arquivos.listar()
