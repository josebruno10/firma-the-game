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


# ---------------------------------------------------------------- Laboratorio de informatica
def granilite(c, y0, base, junta, vao, alto, pedras, quantas):
    """O piso do campus: placas grandes, pedrinhas de varias cores e juntas escuras."""
    piso(c, y0, base, junta, vao, alto, None, 1.5)
    for _ in range(quantas):
        y = c.rnd.randint(y0 + 2, A - 1); x = c.rnd.randint(0, L)
        c.ret(x, y, x + (1 if y > y0 + 40 and c.rnd.random() < 0.4 else 0), y, c.rnd.choice(pedras))


def cadeira_preta(c, x, y, vira=0):
    """Cadeira estofada do laboratorio, vista por tras, com o pe em esqui."""
    ferro, preto, luz = cor("#17161d"), cor("#25242e"), cor("#3c3b49")
    for s in (-1, 1):
        c.linha([(x + s * 13, y - 20), (x + s * 14, y - 2)], ferro, 3); c.linha([(x + s * 14, y - 1), (x + s * 7, y + 2)], ferro, 3)
    c.linha([(x - 14, y - 1), (x + 14, y - 1)], ferro, 2)
    c.d.rounded_rectangle((x - 15, y - 26, x + 15, y - 19), 3, fill=preto, outline=cor("#0f0e14"))
    c.ret(x - 2 + vira, y - 34, x + 2 + vira, y - 25, ferro)
    c.d.rounded_rectangle((x - 13 + vira, y - 54, x + 13 + vira, y - 31), 6, fill=preto, outline=cor("#0f0e14"))
    c.linha([(x - 8 + vira, y - 52), (x + 8 + vira, y - 52)], luz); c.linha([(x - 11 + vira, y - 48), (x - 11 + vira, y - 38)], luz)
    c.ret(x + 5 + vira, y - 36, x + 8 + vira, y - 35, cor("#d9b64a"))                  # etiqueta de patrimonio


TELAS = ((50, 0), (114, 1), (178, 2), (474, 3), (534, 4), (594, 5))      # meio de cada monitor e o que passa nele


def laboratorio():
    """O laboratorio das fotos: parede branca com ripa de madeira, cortina bege, mesas brancas e granilite."""
    p = Camada(91)
    p.ret(0, 21, L, 206, cor("#dcdad3")); p.ret(0, 21, L, 34, cor("#d0cec7"))
    for k, t in enumerate(("#dfddd6", "#e2e0d9", "#e5e3dd")):              # a luz na parede
        for x in (96, 320, 544): p.bola(x, 34, 92 - k * 22, 74 - k * 18, cor(t))
    p.ret(0, 0, L, 18, cor("#c5c9cf")); p.ret(0, 18, L, 21, cor("#9da1a8"))
    for x in (96, 320, 544):                                             # calhas de luz fluorescente
        p.poli([(x - 48, 3), (x + 48, 3), (x + 40, 15), (x - 40, 15)], cor("#f7faff"), cor("#8f95a1"))
        for a in range(-40, 41, 8): p.linha([(x + a, 4), (x + a * 0.85, 14)], cor("#b9c6dd"))
        for y in (7, 11): p.linha([(x - 42, y), (x + 42, y)], cor("#dfeaff"))
    p.ret(0, 21, L, 24, cor("#cbc9c2"))
    p.ret(0, 154, L, 206, cor("#c9c6bf"))
    p.ret(0, 146, L, 153, cor("#5e2c24"), cor("#3a1a16")); p.linha([(0, 147), (L, 147)], cor("#8a4a3a")); p.linha([(0, 154), (L, 154)], cor("#b0ada5"))     # ripa de madeira
    p.ret(0, 164, L, 167, cor("#eceae4"), cor("#b3b0a8"))                # canaleta dos fios
    for x in (150, 410, 610): p.ret(x, 159, x + 12, 171, cor("#f4f2ec"), cor("#a5a29a")); p.ret(x + 4, 163, x + 5, 165, ESCURO); p.ret(x + 7, 163, x + 8, 165, ESCURO)
    p.ret(0, 199, L, 206, cor("#a9a397")); p.linha([(0, 199), (L, 199)], cor("#8c867b"))
    for _ in range(170): x = p.rnd.randint(0, L); p.ret(x, p.rnd.randint(200, 205), x, 205, p.rnd.choice(tons("#7d776c", "#c9c3b6")))
    # armario marrom com a mochila em cima
    p.ret(4, 92, 62, 206, cor("#6a452f"), cor("#38221a")); p.ret(4, 89, 64, 94, cor("#84583c"), cor("#38221a")); p.linha([(33, 95), (33, 205)], cor("#38221a")); p.linha([(6, 96), (6, 204)], cor("#8a6046"))
    for x in (28, 36): p.ret(x, 144, x + 2, 152, cor("#c9ced6"), ESCURO)
    p.d.rounded_rectangle((16, 58, 46, 90), 8, fill=cor("#24232d"), outline=cor("#0f0e14")); p.d.rounded_rectangle((20, 72, 42, 88), 4, fill=cor("#31303c"), outline=cor("#0f0e14")); p.linha([(22, 76), (40, 76)], cor("#5b5a68")); p.d.arc((26, 53, 36, 63), 180, 360, fill=cor("#0f0e14"), width=2)
    # quadro branco pequeno, com os papeis
    p.ret(80, 58, 190, 124, cor("#b9b6ae")); p.ret(77, 55, 187, 121, cor("#f3f5f6"), cor("#8e949d")); p.ret(79, 57, 185, 58, cor("#ffffff")); p.ret(98, 121, 150, 124, cor("#a7adb6"), cor("#6f757f"))
    p.ret(101, 122, 109, 123, cor("#d63a42")); p.ret(112, 122, 120, 123, cor("#3a5fa8"))
    p.texto(88, 60, "css", 13, cor("#d8505a")); p.linha([(90, 80), (90, 92)], cor("#5b6070")); p.linha([(95, 80), (95, 92)], cor("#5b6070")); p.ret(89, 98, 95, 100, cor("#d63a42")); p.linha([(88, 108), (108, 106)], cor("#5f8fd0"))
    for x, y, w, h in ((118, 76, 24, 32), (158, 60, 23, 15), (158, 77, 23, 18), (156, 97, 15, 20), (172, 98, 12, 19)):
        p.ret(x, y, x + w, y + h, cor("#ffffff"), cor("#a9afb8"))
        for a in range(y + 4, y + h - 2, 4): p.linha([(x + 3, a), (x + w - 3 - (a * 7) % 6, a)], cor("#3f8f57") if a == y + 4 else cor("#9aa2b0"))
        p.ret(x + w // 2, y - 1, x + w // 2 + 1, y, cor("#d63a42"))
    # ar-condicionado
    p.ret(412, 26, 528, 50, cor("#f1f0ea"), cor("#8d8c86")); p.poli([(413, 44), (527, 44), (521, 50), (419, 50)], cor("#c9c7bf")); p.ret(418, 30, 514, 38, cor("#d9d3c2"), cor("#a8a496")); p.linha([(413, 27), (527, 27)], cor("#ffffff"))
    for y in (32, 34, 36): p.linha([(420, y), (512, y)], cor("#bcb6a4"))
    p.ret(503, 41, 517, 46, cor("#8f959e"), cor("#5f646d")); p.ret(506, 43, 509, 44, cor("#8ff0a0")); p.linha([(214, 54), (412, 48)], cor("#e8e6df"), 3); p.linha([(528, 40), (L, 40)], cor("#e8e6df"), 3)

    def cortina(fase):
        """A cortina bege balanca com o vento do ar."""
        c = Camada()
        c.ret(212, 66, L, 171, cor("#f8efcf"))                           # a claridade da rua, que vaza pelas frestas
        for y in (92, 128): c.linha([(212, y), (L, y)], cor("#d6c9a0"))
        t = tons("#a59d8e", "#c2bbad", "#d8d2c6", "#e8e3d9")
        x, k, fendas = 214, 0, (322, 470)
        while x < L + 12:
            if any(abs(x - q) < 5 for q in fendas): x += 7; continue
            w = 5 + (k * 5) % 4
            d = lambda y: math.sin(fase + x * 0.045) * 2.6 * ((y - 60) / 116) ** 1.6
            c.poli([(x, 60), (x + w, 60), (x + w + d(176), 176), (x + d(176), 176)], t[(1, 2, 3, 2, 0)[k % 5]])
            c.linha([(x + w, 62), (x + w + d(118) * 0.6, 118), (x + w + d(176), 176)], t[0])
            x += w; k += 1
        c.ret(206, 57, L, 60, cor("#8a5a3a"), cor("#4d2f20")); c.bola(206, 58, 3, 3, cor("#8a5a3a"))
        for x in range(216, L, 13): c.d.ellipse((x - 2, 55, x + 2, 62), outline=cor("#4d2f20"))
        return c

    m = Camada(94)
    for x0, x1 in ((14, 214), (426, 626)):                               # mesas brancas, com os fios pendurados
        for x in range(x0 + 34, x1 - 20, 64):
            m.d.arc((x - 9, 172, x + 9, 212), 10, 170, fill=cor("#2a2a34"), width=2)
            m.linha([(x + 12, 182), (x + 15, 198), (x + 11, 215)], cor("#c2333b") if x % 3 else cor("#2a2a34"), 1)
        m.ret(x0 + 8, 182, x1 - 8, 197, cor("#d5d3cc"), cor("#a3a19a")); m.linha([(x0 + 9, 183), (x1 - 9, 183)], cor("#b7b5ae"))
        for x in (x0 + 8, (x0 + x1) // 2, x1 - 12):
            m.ret(x, 182, x + 4, 222, cor("#c3c1ba"), cor("#8b8982")); m.ret(x - 7, 221, x + 11, 224, cor("#b2b0a9"), cor("#7d7b75"))
        m.poli([(x0 + 5, 171), (x1 - 5, 171), (x1, 178), (x0, 178)], cor("#f5f4f0"), cor("#a3a19a")); m.ret(x0, 178, x1, 182, cor("#dddbd4"), cor("#8b8982")); m.linha([(x0 + 1, 179), (x1 - 1, 179)], cor("#ffffff"))
    for x, _ in TELAS:
        m.ret(x - 3, 164, x + 3, 173, cor("#1b1b24")); m.poli([(x - 11, 172), (x + 11, 172), (x + 13, 175), (x - 13, 175)], cor("#2a2a34"), cor("#0d0d13"))
        m.d.rounded_rectangle((x - 25, 134, x + 25, 166), 2, fill=cor("#15151c"), outline=cor("#08080c")); m.linha([(x - 23, 135), (x + 23, 135)], cor("#3a3a46"))
        m.poli([(x - 19, 176), (x + 13, 176), (x + 14, 179), (x - 20, 179)], cor("#23222c"), cor("#0d0d13")); m.linha([(x - 17, 177), (x + 11, 177)], cor("#5b5a68")); m.ret(x + 18, 176, x + 21, 178, cor("#23222c"))
    m.ret(80, 157, 86, 174, cor("#8a93a0"), cor("#4b525d")); m.ret(81, 153, 85, 157, cor("#4b525d")); m.linha([(82, 159), (82, 172)], cor("#c3cad4"))          # a garrafa cinza das fotos
    m.d.arc((140, 162, 152, 178), 180, 360, fill=cor("#23222c"), width=2); m.ret(139, 169, 142, 175, cor("#23222c")); m.ret(150, 169, 153, 175, cor("#23222c"))   # fone
    # o trofeu do Front-End Teams Cup
    ouro = tons("#8a5a14", "#d99a24", "#f6c94a", "#fff0a8")
    m.ret(430, 172, 446, 175, ouro[1], ouro[0]); m.bola(438, 160, 11, 11, ouro[0]); m.bola(438, 160, 10, 10, ouro[2]); m.bola(438, 160, 6, 6, ouro[0]); m.bola(438, 160, 5, 5, cor("#3a2414"))
    m.ret(434, 158, 437, 163, cor("#4fa6ea")); m.ret(439, 158, 442, 163, cor("#e2662d")); m.linha([(430, 155), (433, 152)], ouro[3], 2)

    def quadro_da_tela(c, x, y, n, fase):
        """Uma tela de 44 x 26. O desenho se repete a cada 8 quadros."""
        q, r = round(fase * QUADROS / (2 * math.pi)), random.Random(n * 7 + 3)
        X, Y, X1, Y1 = x, y, x + 43, y + 25
        def codigo(x0, x1):
            c.ret(x0, Y, x1, Y1, cor("#1c1c28")); linhas = [(r.randint(0, 3), [(r.choice(("#c586c0", "#9cdcfe", "#ce9178", "#4ec9b0", "#dcdcaa", "#6a9955")), r.randint(3, 8)) for _ in range(r.randint(1, 3))]) for _ in range(8)]
            for j in range(9):
                recuo, partes = linhas[(j + q) % 8]; a, b = x0 + 2 + recuo * 2, Y + 1 + j * 3
                for t, w in partes:
                    if a + w < x1 and b < Y1: c.ret(a, b, a + w, b, cor(t))
                    a += w + 2
        if n == 0:                                                       # editor de codigo
            codigo(X + 8, X1); c.ret(X, Y, X + 7, Y1, cor("#2a2a3a")); c.ret(X, Y1, X1, Y1, cor("#2f7fd0"))
            for j in range(6): c.ret(X + 2, Y + 3 + j * 3, X + 5, Y + 3 + j * 3, cor("#7c7c94"))
        elif n == 1:                                                     # o site com os quatro quadros coloridos
            c.ret(X, Y, X1, Y1, cor("#20202c")); c.ret(X + 4, Y + 2, X + 20, Y + 3, cor("#d8d8e4")); c.ret(X + 4, Y + 5, X + 30, Y + 5, cor("#6b6b80"))
            for k, t in enumerate(("#7a4fc0", "#e8b820", "#2f6fd0", "#c8323a")):
                a, b = X + 6 + k % 2 * 16, Y + 8 + k // 2 * 8; c.ret(a, b, a + 14, b + 6, cor(t)); c.bola(a + 7, b + 3, 2, 2, cor("#8a5638")); c.ret(a + 5, b, a + 9, b + 1, cor("#1f1a24"))
            a, b = X + 34 + math.sin(fase) * 6, Y + 12 + math.cos(fase) * 7; c.poli([(a, b), (a, b + 5), (a + 3, b + 3)], cor("#ffffff"))
        elif n == 2:                                                     # codigo e o quebra-cabeca colorido
            codigo(X, X + 21); c.ret(X + 22, Y, X1, Y1, cor("#f2ead2")); paleta = ("#d63a42", "#2f9e53", "#3a5fa8", "#f2c53d", "#e98a94", "#17a3a2")
            for a in range(6):
                for b in range(6): c.ret(X + 24 + a * 3, Y + 3 + b * 3, X + 26 + a * 3, Y + 5 + b * 3, cor(paleta[(a * 5 + b * 3 + (a * b + q) // 4) % 6]))
        elif n == 3:                                                     # o proprio jogo
            c.ret(X, Y, X1, Y1, cor("#69b2f0")); c.ret(X, Y + 10, X1, Y + 17, cor("#58a546")); c.ret(X, Y + 18, X1, Y1, cor("#b9765c")); c.ret(X + 8, Y + 8, X1 - 8, Y + 13, cor("#eef2f8"))
            c.ret(X + 1, Y + 1, X + 18, Y + 2, cor("#ffc13b")); c.ret(X + 25, Y + 1, X1 - 1 - (q // 3) * 3, Y + 2, cor("#5fe0d4"))
            for lado, a, camisa in ((1, X + 14 + round(math.sin(fase) * 4), "#8cc030"), (-1, X + 29 + round(math.sin(fase) * 3), "#2b2935")):
                b = Y + 22 - (3 if q in (2, 3) and lado > 0 else 0); c.ret(a - 1, b - 3, a + 1, b, cor("#23222c")); c.ret(a - 2, b - 8, a + 2, b - 4, cor(camisa)); c.ret(a - 1, b - 12, a + 2, b - 9, cor("#c98a5e")); c.ret(a - 2, b - 13, a + 2, b - 12, cor("#1f1a24"))
                if q % 4 == (0 if lado > 0 else 2): c.ret(min(a + lado * 3, a + lado * 6), b - 7, max(a + lado * 3, a + lado * 6), b - 6, cor("#c98a5e"))
        elif n == 4:                                                     # area de trabalho
            c.ret(X, Y, X1, Y1, cor("#1c5fc0")); c.poli([(X + 12, Y1), (X1, Y + 6), (X1, Y1)], cor("#3f8fe8")); c.poli([(X + 24, Y1), (X1, Y + 13), (X1, Y1)], cor("#7fc0ff")); c.ret(X, Y1 - 2, X1, Y1, cor("#e8edf5"))
            for i in range(2):
                for j in range(3): c.ret(X + 2 + i * 6, Y + 3 + j * 6, X + 4 + i * 6, Y + 5 + j * 6, cor(("#f2c53d", "#ffffff", "#f0846a")[(i + j) % 3]))
            for i in range(4): c.ret(X + 14 + i * 4, Y1 - 1, X + 15 + i * 4, Y1 - 1, cor(("#2f7fd0", "#d63a42", "#2f9e53", "#f2a53d")[i]))
            a, b = X + 26 + math.sin(fase) * 8, Y + 9 + math.sin(fase * 2) * 4; c.poli([(a, b), (a, b + 5), (a + 3, b + 3)], cor("#ffffff"))
        else:                                                            # aula de redes: os pacotes andam pelos cabos
            c.ret(X, Y, X1, Y1, cor("#f4f6fa")); c.ret(X, Y, X1, Y + 2, cor("#c3cad4")); nos = ((X + 21, Y + 8), (X + 8, Y + 19), (X + 21, Y + 20), (X + 35, Y + 19))
            for a, b in nos[1:]: c.linha([nos[0], (a, b)], cor("#2f9e53"))
            for k, (a, b) in enumerate(nos): c.ret(a - 3, b - 2, a + 3, b + 2, cor("#3a5fa8") if k else cor("#17a3a2"), ESCURO)
            for k, (a, b) in enumerate(nos[1:]): u = (q / QUADROS + k / 3) % 1; c.ret(nos[0][0] + (a - nos[0][0]) * u - 1, nos[0][1] + (b - nos[0][1]) * u - 1, nos[0][0] + (a - nos[0][0]) * u, nos[0][1] + (b - nos[0][1]) * u, cor("#d63a42"))

    def ligadas(fase):
        c = Camada()
        for x, n in TELAS: quadro_da_tela(c, x - 22, 137, n, fase)
        return c

    def tela_azul(fase):
        """Alguem levou um golpe: todos os computadores travam."""
        c, q = Camada(), round(fase * QUADROS / (2 * math.pi))
        for x, n in TELAS:
            X, Y = x - 22, 137
            if (q + n * 3) % 8 == 0: c.ret(X, Y, X + 43, Y + 25, cor("#0a0a10")); c.ret(X, Y + 12, X + 43, Y + 12, cor("#e8edf5")); continue
            c.ret(X, Y, X + 43, Y + 25, cor("#0b63c4")); c.texto(X + 4, Y - 1, ":(", 17, cor("#ffffff"))
            for k, w in enumerate((30, 24)): c.ret(X + 4, Y + 16 + k * 3, X + 4 + w, Y + 16 + k * 3, cor("#a9cdf6"))
            c.ret(X + 4, Y + 22, X + 38, Y + 23, cor("#0a4a94")); c.ret(X + 4, Y + 22, X + 6 + (q * 4 + n * 5) % 32, Y + 23, cor("#ffffff"))
        return c

    d = Camada(95)
    d.d.rounded_rectangle((218, 186, 244, 213), 7, fill=cor("#24232d"), outline=cor("#0f0e14")); d.d.rounded_rectangle((222, 198, 240, 211), 3, fill=cor("#31303c"), outline=cor("#0f0e14")); d.linha([(224, 201), (238, 201)], cor("#5b5a68"))      # mochila no chao
    for i, (x, _) in enumerate(TELAS): cadeira_preta(d, x + (-6, 4, 2)[i % 3], 229 + i % 2 * 2, (0, -2, 1)[i % 3])
    f = Camada(96)
    granilite(f, 206, cor("#b8b2a5"), cor("#4d4943"), 118, 13, tons("#968f83", "#a39d90", "#cdc7ba", "#d8d2c5", "#d8d2c5", "#7f796e", "#a88874"), 2400)
    f.ret(0, 206, L, 208, cor("#7d786f"))
    return dict(parede=p, cortina=tira([cortina], caixa=(202, 54, L, 178)), chao=f, mesas=m, telas=tira([ligadas, tela_azul], caixa=(28, 137, 612, 163)), cadeiras=d)


# ---------------------------------------------------------------- Refeitorio
def refeitorio():
    """O refeitorio do campus, pela projecao que o IFMS divulgou: faixa verde, porta de vidro em X e arbustos redondos."""
    sky, nuv = ceu(101, [(60, 40, 40), (210, 22, 30), (380, 50, 34), (545, 28, 44)], 190)
    b = Camada(102)
    for x in range(-10, L + 20, 32): b.copa(x, 158, 26, 24, MATA, 9)
    for x, topo in ((22, 104), (606, 96)): b.palmeira(x, 176, 176 - topo, 34, MATA)
    b.ret(0, 172, L, 215, GRAMA[1]); b.ret(0, 172, L, 174, GRAMA[0])

    verde, bege, lado, cinza = tons("#256b2c", "#38a03c", "#55bd4f"), tons("#6f685d", "#8b8377", "#9d9588"), tons("#a9a294", "#c4bdae", "#d6d0c3"), tons("#4d483f", "#7a7368", "#a19a8d")
    p = Camada(103)
    # caixas do telhado: a chamine da cozinha e a caixa d'agua
    p.ret(186, 62, 214, 82, cinza[1], cinza[0]); p.ret(183, 59, 217, 64, cinza[2], cinza[0]); p.ret(207, 65, 213, 81, cinza[0])
    p.ret(446, 50, 562, 82, cinza[1], cinza[0]); p.ret(443, 47, 565, 53, cinza[2], cinza[0]); p.ret(540, 54, 561, 81, cor("#665f55"))
    # parede do lado, mais clara, e a da frente
    p.ret(44, 108, 118, 210, lado[1], lado[0]); p.poli([(45, 109), (117, 109), (117, 124), (45, 116)], lado[0]); p.ret(45, 176, 117, 209, lado[2])
    for x in (58, 86): p.ret(x, 138, x + 17, 156, cor("#2c3340"), cor("#4d483f")); p.linha([(x + 9, 139), (x + 9, 155)], cor("#4d483f")); p.linha([(x + 2, 153), (x + 7, 141)], cor("#5b6b85"))
    p.ret(118, 108, 592, 210, bege[1], bege[0]); p.ret(118, 112, 592, 118, bege[0])                      # sombra da faixa
    p.ret(118, 108, 128, 210, bege[0])
    for _ in range(420): x, y = p.rnd.randint(129, 590), p.rnd.randint(120, 208); p.ret(x, y, x, y, p.rnd.choice((bege[0], bege[2])))
    p.ret(400, 164, 482, 209, lado[2]); p.linha([(400, 164), (482, 164)], lado[0]); p.linha([(400, 119), (400, 209)], bege[0])
    # a faixa verde com o letreiro
    p.ret(38, 82, 604, 110, verde[1], verde[0]); p.ret(38, 82, 118, 109, verde[0]); p.ret(39, 84, 117, 108, cor("#2f8a35")); p.ret(119, 84, 603, 86, verde[2]); p.ret(38, 106, 603, 109, verde[0])
    p.ret(36, 78, 606, 82, cor("#d9d5cb"), cinza[0]); p.linha([(118, 83), (118, 109)], verde[0])
    for dx, dy, t in ((2, 2, verde[0]), (1, 1, cor("#0f1712")), (0, 0, cor("#26302a"))): p.texto(320 + dx, 97 + dy, "REFEITÓRIO", 30, t, "mm")
    # marca do IF ao lado da porta
    for i, linha in enumerate(("rgg", "gg.", "ggg", "gg.")):
        for j, k in enumerate(linha):
            if k != ".": p.ret(133 + j * 7, 132 + i * 7, 140 + j * 7, 139 + i * 7, cor("#1f2a1f"))
    p.logo(134, 133, 6, 1)
    # portas de vidro em X, janelas azul-escuras e o portal vermelho
    def porta(x0, x1, y0):
        p.ret(x0 - 3, y0 - 3, x1 + 3, 210, cor("#4d483f"), cor("#2f2b26")); meio = (x0 + x1) // 2
        for a, z in ((x0, meio - 1), (meio + 1, x1)):
            p.ret(a, y0, z, 208, cor("#8fb8c4")); p.poli([(a + 2, 206), (a + 2, 180), (z - 1, y0 + 8), (z - 1, y0 + 34)], cor("#b5d6de")); p.ret(a, y0, z, y0 + 6, cor("#6d97a6"))
            p.linha([(a, y0), (z, 208)], cor("#4d483f")); p.linha([(z, y0), (a, 208)], cor("#4d483f")); p.d.rectangle((a, y0, z, 208), outline=cor("#3a362f"))
        p.ret(meio - 5, 168, meio - 3, 178, cor("#e8edf4"), ESCURO); p.ret(meio + 3, 168, meio + 5, 178, cor("#e8edf4"), ESCURO)
    porta(166, 226, 134); porta(518, 560, 140)
    for x in JANELAS: p.ret(x - 2, 130, x + 42, 172, cor("#4d483f"), cor("#2f2b26")); p.ret(x - 4, 172, x + 44, 175, cinza[2], cinza[0])
    for x in (492, 508): p.ret(x, 116, x + 5, 210, cor("#c8322c"), cor("#6e1a18")); p.linha([(x + 1, 117), (x + 1, 209)], cor("#ec6a58"))
    p.ret(498, 116, 507, 120, cor("#c8322c"), cor("#6e1a18")); p.ret(498, 121, 507, 209, cor("#5d564c"))
    p.ret(570, 112, 592, 210, bege[0]); p.ret(575, 150, 578, 184, cinza[0]); p.ret(583, 150, 586, 184, cinza[0])
    # calcada clara na frente
    p.ret(0, 208, L, 230, cor("#cdc6ba")); p.ret(0, 208, L, 210, cor("#8f887b")); p.linha([(0, 211), (L, 211)], cor("#e2dcd1"))
    for x in range(-40, L, 58): p.linha([(x, 211), (x - 9, 230)], cor("#aaa395"))
    p.linha([(0, 219), (L, 219)], cor("#b7b0a2"))

    def janelas(fase):
        """Gente almocando atras do vidro."""
        c = Camada(105); vidro(c, fase)
        for i, x in enumerate(JANELAS):
            for k, dx in enumerate((11, 29)):
                come = max(0, math.sin(fase + i * 1.7 + k * 2.6)); y = 157 + round(come)
                c.bola(x + dx, y, 4, 4, cor("#33507f")); c.d.pieslice((x + dx - 5, y - 6, x + dx + 5, y + 4), 180, 360, fill=cor("#1b2845")); c.ret(x + dx - 6, y + 5, x + dx + 6, 169, cor("#2c4570"))
                s = 1 if k == 0 else -1; c.linha([(x + dx + s * 5, 167), (x + dx + s * 6, 164 - come * 5), (x + dx + s * 3, 163 - come * 4)], cor("#33507f"), 2)
            c.ret(x + 1, 166, x + 39, 169, cor("#5674a4")); c.ret(x + 16, 163, x + 24, 165, cor("#9db4d8")); reflexo(c, x)
        return c

    def espiando(fase):
        """Alguem apanhou la fora: todo mundo levanta para ver."""
        c = Camada(105); vidro(c, fase)
        for i, x in enumerate(JANELAS):
            for k, dx in enumerate((8, 20, 32)):
                g = fase + i * 1.7 + k * 2.1; y = 148 + round(1.5 * math.sin(g))
                c.bola(x + dx, y, 4, 4, cor("#3d5d92")); c.d.pieslice((x + dx - 5, y - 6, x + dx + 5, y + 4), 180, 360, fill=cor("#1b2845")); c.ret(x + dx - 5, y + 5, x + dx + 5, 169, cor("#2c4570"))
                if k != 1: s = -1 if k == 0 else 1; c.linha([(x + dx + s * 5, y + 8), (x + dx + s * 6, y - 2 + 3 * math.sin(g))], cor("#3d5d92"), 2)
            reflexo(c, x)
        return c

    def vidro(c, fase):
        for x in JANELAS: c.ret(x, 132, x + 40, 170, cor("#22335a")); c.ret(x, 132, x + 40, 140, cor("#1a2847"))

    def reflexo(c, x):
        for a in (6, 11): c.linha([(x + a, 169), (x + a + 14, 133)], cor("#4a6796"))
        c.linha([(x + 20, 132), (x + 20, 170)], cor("#2f2b26"), 2); c.d.rectangle((x, 132, x + 40, 170), outline=cor("#2f2b26"))

    def fumaca(fase):
        """O almoco esta no fogo. Cada bolinha sobe um andar por volta, e o fim emenda no comeco."""
        c, r = Camada(), random.Random(4)
        for k in range(5):
            u = (fase / (2 * math.pi) + k) / 5; x = 24 + math.sin(u * 5 + k) * 4 + u * 12; q = 3 + u * 7
            if u < 0.9: c.d.ellipse((x - q, 56 - u * 50 - q * 0.8, x + q, 56 - u * 50 + q * 0.8), fill=(240, 244, 249, int(190 * (1 - u))))
        return c

    def arbustos(fase):
        a = Camada(106, fase); t = tons("#3b4a35", "#576a4c", "#74875f", "#98a97a")
        for x0, x1 in ((236, 388), (404, 478)): a.ret(x0, 199, x1, 211, cinza[2], cinza[0]); a.ret(x0, 199, x1, 201, cor("#c3bcae"))
        for i, x in enumerate((250, 281, 312, 343, 374, 422, 458)):
            dx = a.sopro(x, 186, 1)[0]; q = 13 if i % 2 else 12
            a.bola(x + dx * 0.4, 187, q + 1, q + 1, cor("#26301f")); a.bola(x + dx * 0.4, 187, q, q, t[1]); a.bola(x + 2 + dx * 0.4, 191, q - 3, q - 5, t[0]); a.bola(x - 2 + dx * 0.4, 184, q - 4, q - 5, t[2])
            for _ in range(34):
                g, k = a.rnd.uniform(0, 2 * math.pi), math.sqrt(a.rnd.random()) * (q - 2); px, py = x + math.cos(g) * k + dx, 187 + math.sin(g) * k
                a.linha([(px, py), (px + 1, py)], t[3] if py < 184 else t[0] if py > 191 else a.rnd.choice((t[0], t[2])))
        return a

    f = Camada(107)
    f.ret(0, 226, L, A, cor("#6b6660"))
    f.ret(0, 226, L, 232, cor("#ddd3c6")); f.linha([(0, 226), (L, 226)], cor("#f0e8dd")); f.ret(0, 230, L, 232, cor("#a89d8f")); f.ret(0, 233, L, 235, cor("#4b4742"))
    for x in range(30, L, 62): f.linha([(x, 227), (x, 231)], cor("#a89d8f"))
    for _ in range(1500):                                                # pedrinhas do asfalto
        y = f.rnd.randint(236, A - 1); x = f.rnd.randint(0, L); f.ret(x, y, x + (y > 262), y, f.rnd.choice(tons("#7b766f", "#7b766f", "#5b5751", "#57534d", "#8a847c")))
    for pts in ([(70, 246), (96, 250), (118, 248), (150, 255)], [(420, 270), (452, 266), (470, 271), (505, 268)], [(560, 243), (584, 246), (600, 244)]): f.linha(pts, cor("#4b4742"))
    return dict(ceu=sky, nuvens=nuv, fundo=b, predio=p, fumaca=tira([fumaca], caixa=(0, 0, 60, 62)), janelas=tira([janelas, espiando], caixa=(246, 132, 388, 172)), arbustos=tira([arbustos], caixa=(234, 172, 480, 212)), chao=f)


JANELAS = (247, 296, 345)                                                # onde comeca cada janela do refeitorio


# ---------------------------------------------------------------- Ponto de onibus
MINI = {"A": "010 101 111 101 101", "C": "011 100 100 100 011", "D": "110 101 101 101 110", "E": "111 100 110 100 111", "F": "111 100 110 100 100", "G": "0110 1000 1011 1001 0110",
        "I": "1 1 1 1 1", "L": "100 100 100 100 111", "M": "10001 11011 10101 10001 10001", "N": "1001 1101 1011 1001 1001", "O": "0110 1001 1001 1001 0110", "R": "110 101 110 101 101",
        "S": "011 100 010 001 110", "T": "111 010 010 010 010", "U": "101 101 101 101 111", "B": "110 101 110 101 110", "0": "111 101 101 101 111", "1": "01 11 01 01 01", "3": "111 001 011 001 111", " ": "00 00 00 00 00"}


def letrinhas(c, x, y, txt, t):
    """Texto miudo, de 5 pixels de altura. Devolve onde ele termina."""
    for l in txt:
        chapeu = l in "ÊÔ"; linhas = MINI[{"Ê": "E", "Ô": "O"}.get(l, l)].split()
        if chapeu: c.linha([(x + 1, y - 2), (x + len(linhas[0]) - 2, y - 2)], t)
        for j, linha in enumerate(linhas):
            for i, v in enumerate(linha):
                if v == "1": c.ret(x + i, y + j, x + i, y + j, t)
        x += len(linhas[0]) + 1
    return x


def busto(i, alto):
    """Cabeca e ombros de um lutador (posicao em TURMA), da folha da torcida."""
    q = Image.open(RAIZ / "img" / "torcida" / "perto.png").convert("RGBA").crop((0, i * 84, 72, i * 84 + 84))
    topo = q.getbbox()[1]
    return q.crop((22, topo, 50, topo + alto))


def ponto():
    """Ponto de onibus com o abrigo azul e vermelho de Tres Lagoas, das fotos da prefeitura."""
    sky, nuv = ceu(111, [(70, 44, 38), (250, 26, 28), (400, 58, 36), (560, 34, 32)], 186)
    concreto, telha = tons("#7f8a92", "#aab4ba", "#ccd4d8"), tons("#7d3a26", "#a9553a", "#c9714f")
    b = Camada(112)
    for x in range(-10, L + 20, 30): b.copa(x, 164, 25, 15, MATA, 8)
    # predinhos cor de creme, com telhado de telha e antena parabolica
    def predinho(x0, x1, topo, cume):
        b.ret(x0, topo, x1, 190, cor("#e6d8b2"), cor("#8f7f5c")); b.ret(x0, 150, x1, 154, cor("#cdbd94")); b.ret(x1 - 12, topo + 1, x1 - 1, 189, cor("#d3c39b"))
        b.poli([(x0 - 8, topo + 3), ((x0 + x1) // 2, cume), (x1 + 8, topo + 3)], cor("#e6d8b2"), telha[0]); b.linha([(x0 - 9, topo + 3), ((x0 + x1) // 2, cume - 1), (x1 + 9, topo + 3)], telha[1], 4); b.linha([(x0 - 9, topo + 1), ((x0 + x1) // 2, cume - 3), (x1 + 9, topo + 1)], telha[2])
        for y in (topo + 14, 162):
            for x in range(x0 + 12, x1 - 18, 30): b.ret(x, y, x + 13, y + 11, cor("#3a4a5e"), cor("#8f7f5c")); b.linha([(x + 6, y), (x + 6, y + 11)], cor("#cfd6df")); b.linha([(x + 2, y + 9), (x + 5, y + 2)], cor("#7f93ab"))
        b.ret((x0 + x1) // 2 - 6, topo - 8, (x0 + x1) // 2 + 6, topo - 3, cor("#8f7f5c"))
        for k in range(-4, 6, 3): b.linha([((x0 + x1) // 2 + k, topo - 8), ((x0 + x1) // 2 + k, topo - 3)], cor("#cdbd94"))
    predinho(60, 196, 112, 86); predinho(446, 600, 106, 78)
    b.linha([(452, 146), (460, 140)], concreto[0], 2); b.bola(464, 136, 8, 9, concreto[0]); b.bola(465, 135, 7, 8, cor("#eef2f6")); b.linha([(465, 135), (471, 131)], concreto[0]); b.ret(471, 130, 473, 132, ESCURO)
    # casas baixas
    for x0, x1, topo in ((214, 300, 146), (330, 432, 150)):
        b.ret(x0, topo + 10, x1, 190, cor("#c98a62") if x0 < 300 else cor("#e9e2d0"), cor("#7f6a52")); b.poli([(x0 - 6, topo + 12), (x0 + 12, topo), (x1 - 12, topo), (x1 + 6, topo + 12)], telha[1], telha[0])
        for x in range(x0, x1, 7): b.linha([(x, topo + 11), (x + 4, topo + 2)], telha[2] if x % 2 else telha[0])
    # postes e fios
    for x in (28, 316, 612):
        b.poli([(x - 3, 190), (x - 2, 60), (x + 2, 60), (x + 3, 190)], concreto[1], concreto[0]); b.ret(x - 17, 66, x + 17, 69, cor("#7a6048"), cor("#4d3b2c"))
        for k in (-15, -6, 6, 15): b.ret(x + k - 1, 62, x + k, 65, cor("#4d5862"))
    b.d.rounded_rectangle((318, 74, 330, 90), 2, fill=concreto[1], outline=concreto[0])
    for k, (a, z) in enumerate(((28, 316), (316, 612), (-250, 28), (612, 900))):
        for d in (-15, -6, 6, 15):
            pts = [(a + d + (z - a) * u / 24, 62 + 17 * (1 - (u / 12 - 1) ** 2)) for u in range(25)]; b.linha(pts, cor("#55606c"))

    def mato(fase):
        """Arvore, cerca de arame com moirao torto e o capim alto."""
        v = Camada(113, fase)
        v.ret(0, 182, L, 212, GRAMA[1]); v.ret(0, 182, L, 185, GRAMA[0])
        v.tufos(0, L, 180, 190, 190, GRAMA[0]); v.tufos(0, L, 181, 191, 120, GRAMA[2])
        tronco = tons("#4a4038", "#7a6c5e", "#988a7a")                    # a arvore de tronco cinza, aberta em Y
        v.poli([(98, 208), (101, 168), (84, 132), (90, 128), (106, 154), (120, 124), (127, 128), (112, 166), (113, 208)], tronco[1], tronco[0]); v.linha([(103, 206), (105, 168), (90, 134)], tronco[2])
        v.copa(74, 98, 42, 28, FOLHA, 12); v.copa(130, 92, 44, 30, FOLHA, 12); v.copa(102, 76, 40, 24, FOLHA, 11)
        for x in range(-6, L + 40, 62):                                  # moiroes com a ponta virada
            v.poli([(x - 3, 208), (x - 3, 150), (x - 11, 138), (x - 7, 135), (x + 3, 148), (x + 3, 208)], concreto[2], concreto[0]); v.linha([(x + 1, 150), (x + 1, 207)], concreto[1])
        for y in (139, 144): v.linha([(0, y), (L, y)], cor("#6f7880"))
        for x in range(-40, L + 40, 9):                                  # tela de arame
            for a, z in (((x, 151), (x + 40, 191)), ((x + 40, 151), (x, 191))): v.linha([a, z], (96, 108, 116, 120))
        v.linha([(0, 150), (L, 150)], cor("#6f7880")); v.linha([(0, 170), (L, 170)], cor("#6f7880"))
        for _ in range(420):                                             # capim alto na frente da cerca
            x, h = v.rnd.randint(0, L), v.rnd.randint(8, 24); s = v.sopro(x, 190, 2.2)[0]
            v.linha([(x, 206), (x + s * 0.4 + v.rnd.randint(-2, 2), 206 - h * 0.6), (x + s + v.rnd.randint(-4, 4), 206 - h)], v.rnd.choice((GRAMA[0], GRAMA[1], GRAMA[2], cor("#a9b04e"), MATA[1])))
        v.cerca_viva(452, 566, 176, 206, MATA)
        return v

    azul, vermelho = tons("#17489a", "#2a78dc", "#64aef8"), tons("#8a1512", "#dc2a24", "#ff6a56")
    p = Camada(114)
    # calcada avermelhada, com a sombra do abrigo
    chao = tons("#8f4d33", "#b8694a", "#cd8262")
    p.ret(0, 204, L, 228, chao[1]); p.ret(0, 204, L, 206, GRAMA[0]); p.linha([(0, 207), (L, 207)], chao[2])
    for _ in range(620): x, y = p.rnd.randint(0, L), p.rnd.randint(208, 227); p.ret(x, y, x + p.rnd.randint(0, 2), y, p.rnd.choice((chao[2], cor("#a85c3f"), cor("#c4785a"))))
    for x in range(-30, L + 60, 72): p.linha([(x, 207), (320 + (x - 320) * 1.06, 228)], chao[0])
    p.poli([(226, 212), (406, 212), (430, 225), (240, 225)], cor("#8a4c36"))
    # placa ONIBUS
    p.ret(157, 118, 161, 219, cor("#f2f4f8"), cor("#7f8a92")); p.linha([(160, 119), (160, 218)], cor("#b9c2ca"))
    p.ret(143, 84, 175, 126, cor("#ffffff"), cor("#5b6470")); p.bola(159, 100, 13, 13, cor("#d8232c")); p.bola(159, 100, 10, 10, cor("#ffffff"))
    p.d.rounded_rectangle((152, 93, 166, 106), 2, fill=ESCURO); p.ret(154, 95, 164, 100, cor("#ffffff")); p.ret(154, 103, 155, 104, cor("#ffffff")); p.ret(163, 103, 164, 104, cor("#ffffff")); p.ret(153, 107, 155, 108, ESCURO); p.ret(163, 107, 165, 108, ESCURO)
    letrinhas(p, 147, 118, "ÔNIBUS", ESCURO)
    # placa de travessia de pedestres
    p.ret(482, 126, 486, 219, cor("#f2f4f8"), cor("#7f8a92")); p.linha([(485, 127), (485, 218)], cor("#b9c2ca"))
    p.poli([(484, 86), (504, 106), (484, 126), (464, 106)], cor("#f2b81c"), ESCURO); p.poli([(484, 89), (501, 106), (484, 123), (467, 106)], cor("#f6c832"), ESCURO)
    p.bola(484, 96, 2, 2, ESCURO); p.linha([(484, 98), (484, 106)], ESCURO, 3); p.linha([(484, 106), (480, 114)], ESCURO, 2); p.linha([(484, 106), (489, 113)], ESCURO, 2); p.linha([(483, 100), (478, 104)], ESCURO); p.linha([(485, 100), (490, 103)], ESCURO)
    for x in (474, 480, 486, 492): p.linha([(x, 116), (x - 1, 118)], ESCURO)
    # o abrigo: postes azuis, painel de propaganda, banco vermelho pendurado e cobertura azul transparente
    for x in (236, 404):
        p.ret(x - 9, 211, x + 9, 214, azul[1], azul[0]); p.ret(x - 3, 104, x + 3, 212, azul[1], azul[0]); p.linha([(x - 1, 106), (x - 1, 210)], azul[2])
    p.ret(240, 118, 400, 122, azul[1], azul[0])
    p.ret(240, 122, 400, 190, cor("#2a1840"), azul[0])
    p.ret(240, 190, 400, 195, vermelho[1], vermelho[0]); p.linha([(241, 191), (399, 191)], vermelho[2])
    # o cartaz: FIRMA, THE GAME, com a turma inteira
    for y, t in ((123, "#2a1840"), (137, "#4a2358"), (149, "#7d2f5e"), (160, "#b8475a"), (170, "#e0703f"), (179, "#f2a13c")): p.ret(241, y, 399, 189, cor(t))
    for dx, dy, t in ((1, 2, cor("#1d1026")), (0, 1, cor("#e0582a")), (0, 0, cor("#fff0c0"))): p.texto(252 + dx, 133 + dy, "FIRMA,", 25, t, "lm"); p.texto(389 + dx, 134 + dy, "THE GAME", 17, t, "rm")
    for fila, y in (((1, 3, 5, 7), 145), ((0, 2, 4, 6, 8), 162)):        # foto da turma: quatro atras e cinco na frente
        for i, quem in enumerate(fila):
            c = busto(quem, 190 - y); meio = 320 + round((i - (len(fila) - 1) / 2) * 22)
            if meio > 322: c = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT)        # quem esta na direita olha para o meio
            sombra = Image.new("RGBA", c.size, cor("#1d1026")); sombra.putalpha(c.getchannel("A"))
            for a, b_ in ((-1, 0), (1, 0), (0, -1)): p.im.alpha_composite(sombra, (meio - 14 + a, y + b_))
            p.im.alpha_composite(c, (meio - 14, y))
    p.ret(240, 190, 400, 195, vermelho[1], vermelho[0]); p.linha([(241, 191), (399, 191)], vermelho[2]); p.linha([(240, 122), (240, 190)], azul[0]); p.linha([(400, 122), (400, 190)], azul[0])
    for x in (262, 320, 378): p.ret(x - 2, 195, x + 2, 203, vermelho[1], vermelho[0])
    p.poli([(252, 200), (388, 200), (394, 205), (246, 205)], vermelho[2], vermelho[0]); p.ret(246, 205, 394, 210, vermelho[1], vermelho[0])
    vidro = Image.new("RGBA", (L, A)); dv = ImageDraw.Draw(vidro)
    dv.polygon([(222, 96), (418, 96), (408, 116), (232, 116)], fill=(38, 104, 206, 225)); dv.polygon([(222, 96), (418, 96), (415, 102), (225, 102)], fill=(92, 158, 240, 235))
    p.im.alpha_composite(vidro)
    for a, z in ((232, 222), (276, 271), (320, 320), (364, 369), (408, 418)): p.linha([(a, 116), ((a + z) / 2 - 1, 104), (z, 96)], azul[0], 2)
    p.ret(220, 94, 420, 97, azul[1], azul[0]); p.linha([(222, 95), (418, 95)], azul[2]); p.ret(230, 115, 410, 118, azul[1], azul[0])

    gente = [(252, 1, True), (388, 10, True), (34, 7, False), (604, 9, False)]

    def espera(fase):
        """Esperando o onibus: cada um no celular ou olhando se ele vem."""
        c = Camada()
        for i, (x, n, senta) in enumerate(gente):
            g = fase + i * 1.7; mexe = i % 2 == 0
            colega(c, x, 225, n, 2.05, sentado=senta, celular=mexe, dy=round(0.5 + 0.5 * math.sin(g)), olha=0 if mexe else 1 if math.sin(g) > -0.3 else 0)
            if senta: c.linha([(x - 7, 213), (x + 7, 213)], cor("#231d30")); c.linha([(x, 213), (x, 222)], cor("#231d30"))        # joelhos
        return c

    def torce(fase):
        c = Camada()
        for i, (x, n, _) in enumerate(gente):
            g = fase + i * 1.7
            colega(c, x, 225, n, 2.05, sobe=round(max(0, math.sin(g)) * 8), bracos=(0.85 + 0.12 * math.sin(g), 0.85 - 0.12 * math.sin(g)), olha=1 if x < 320 else -1)
        return c

    f = Camada(116)
    amarelo = tons("#a87a10", "#e2ae1c", "#f8d24a")
    f.ret(0, 226, L, A, cor("#55555e"))
    f.ret(0, 226, L, 229, amarelo[2], None); f.ret(0, 230, L, 236, amarelo[1]); f.linha([(0, 236), (L, 236)], amarelo[0]); f.linha([(0, 226), (L, 226)], cor("#fbe48a"))
    for x in range(16, L, 54): f.linha([(x, 226), (x, 236)], amarelo[0])
    for _ in range(150): x, y = f.rnd.randint(0, L), f.rnd.randint(228, 235); f.ret(x, y, x + f.rnd.randint(1, 5), y, f.rnd.choice((amarelo[0], cor("#c99a1c"), cor("#b9a878"))))
    f.ret(0, 237, L, 239, cor("#3d3d46"))
    for x in range(0, L, 3): h = f.rnd.randint(0, 3); f.ret(x, 238, x + 3, 238 + h, cor("#7d5644") if f.rnd.random() < 0.7 else cor("#94664e"))        # terra vermelha na sarjeta
    for _ in range(1500): y = f.rnd.randint(241, A - 1); x = f.rnd.randint(0, L); f.ret(x, y, x + (y > 262), y, f.rnd.choice(tons("#5f5f69", "#666670", "#4a4a53", "#474750", "#70707a")))
    for x in range(-40, L + 60, 96): f.poli([(x, 276), (x + 54, 276), (x + 56 + (x - 300) * 0.02, 281), (x - 2 + (x - 300) * 0.02, 281)], cor("#e8bc3a"), cor("#a98a35"))
    for pts in ([(110, 250), (140, 253), (162, 251), (196, 257)], [(470, 266), (500, 262), (522, 266)]): f.linha(pts, cor("#3f3f48"))

    def onibus(fase):
        """O onibus novo da cidade: cinza e preto, com a faixa amarela no teto e as ondas. 432 x 140."""
        o = Camada(); q = round(fase / (2 * math.pi) * 4) % 4; y = 1 if q % 2 else 0
        cz, pt, am = tons("#5f626c", "#8f929b", "#a9acb4", "#c4c7ce"), tons("#101014", "#1e1e26", "#33343f"), tons("#b07c10", "#f0ae1c", "#ffd05a")
        o.ret(24, 128, 420, 134, cor("#26262e"))                          # sombra embaixo
        o.d.rounded_rectangle((196, 2 + y, 282, 16 + y), 4, fill=cz[1], outline=cz[0]); o.linha([(200, 4 + y), (278, 4 + y)], cz[3])          # ar-condicionado
        o.d.rounded_rectangle((4, 10 + y, 428, 122 + y), 9, fill=cz[2], outline=pt[0])
        o.poli([(5, 66 + y), (6, 20 + y), (14, 11 + y), (420, 11 + y), (427, 20 + y), (427, 70 + y), (300, 70 + y), (286, 64 + y), (150, 64 + y), (136, 74 + y), (5, 74 + y)], pt[1])
        o.poli([(166, 9 + y), (418, 9 + y), (426, 17 + y), (160, 17 + y)], am[1]); o.linha([(168, 10 + y), (416, 10 + y)], am[2]); o.linha([(160, 18 + y), (426, 18 + y)], am[0])
        letrinhas(o, 88, 12 + y, "AR CONDICIONADO", cz[3])
        vidro_, luz = tons("#27323e", "#3a4a5a", "#6d8296"), cor("#8fa6ba")
        def janela(x0, x1, y0=24, y1=54):
            o.d.rounded_rectangle((x0, y0 + y, x1, y1 + y), 3, fill=vidro_[1], outline=pt[0]); o.ret(x0 + 1, y0 + 1 + y, x1 - 1, y0 + 8 + y, vidro_[0])
        janela(8, 24, 22, 66); janela(30, 62, 22, 62)                     # para-brisa visto de lado e janela de quem dirige
        for x in range(72, 412, 44): janela(x, x + 40)
        # quem dirige e quem vai sentado
        for x, n in ((48, 2), (88, 0), (134, 1), (178, 3), (266, 2), (310, 0), (352, 1)):
            o.bola(x, 40 + y, 5, 5.5, PELES[n]); o.d.pieslice((x - 6, 33 + y, x + 6, 45 + y), 180, 360, fill=CABELOS[(n * 3) % 4]); o.d.rounded_rectangle((x - 8, 46 + y, x + 8, 54 + y), 3, fill=tons("#3f6fb8", "#c84a4a", "#eef2f8", "#2f9e53")[n])
            o.linha([(x - 9, 54 + y), (x + 9, 54 + y)], pt[0])
        o.d.arc((28, 44 + y, 44, 60 + y), 200, 340, fill=pt[0], width=2)
        for x in [30] + list(range(72, 412, 44)): o.linha([(x + 6, 52 + y), (x + 15, 26 + y)], luz); o.linha([(x + 9, 52 + y), (x + 18, 26 + y)], vidro_[2])
        for x in range(72, 412, 44): o.linha([(x + 20, 25 + y), (x + 20, 53 + y)], pt[0])
        o.ret(74, 25 + y, 96, 33 + y, pt[0]); letrinhas(o, 77, 27 + y, "IFMS", cor("#ff9a3a"))                                                  # letreiro de led
        x = letrinhas(o, 74, 60 + y, "TRÊS LAGOAS", cor("#ffffff")); o.ret(x + 1, 58 + y, x + 1, 66 + y, am[1]); letrinhas(o, x + 5, 60 + y, "3010", cor("#ffffff"))
        for k in range(3): o.linha([(262 + a, 82 + k * 8 + y + 2.4 * math.sin(a * 0.24)) for a in range(0, 57, 2)], am[1], 3)                    # as ondas
        o.linha([(6, 92 + y), (426, 92 + y)], cz[1]); o.linha([(6, 116 + y), (426, 116 + y)], cz[0]); o.linha([(12, 76 + y), (130, 76 + y)], cz[3])
        for x in (30, 150, 196, 236, 372, 402): o.linha([(x, 93 + y), (x, 115 + y)], cz[1])
        o.ret(166, 98 + y, 186, 110 + y, cz[1], cz[0]); o.ret(378, 96 + y, 398, 111 + y, cz[1], cz[0])
        for a in range(98, 111, 3): o.linha([(380, a + y), (396, a + y)], cz[0])
        o.poli([(4, 84 + y), (16, 82 + y), (20, 87 + y), (4, 90 + y)], am[1], am[0]); o.poli([(5, 93 + y), (22, 92 + y), (17, 101 + y), (5, 102 + y)], cor("#f2f6ff"), cz[0]); o.ret(4, 108 + y, 20, 121 + y, pt[1])      # farol e faixa da frente
        o.ret(421, 80 + y, 427, 96 + y, cor("#d8232c"), cor("#7d1218")); o.ret(140, 98 + y, 144, 100 + y, cor("#ff8a2a")); o.ret(340, 98 + y, 344, 100 + y, cor("#ff8a2a"))
        o.linha([(10, 22 + y), (2, 18 + y), (1, 30 + y)], pt[0], 2); o.d.rounded_rectangle((0, 28 + y, 5, 46 + y), 2, fill=pt[1], outline=pt[0])   # retrovisor
        for cx in (92, 336):
            o.d.pieslice((cx - 23, 91 + y, cx + 23, 137 + y), 180, 360, fill=pt[0]); o.bola(cx, 118, 18, 18, pt[0]); o.bola(cx, 118, 17, 17, cor("#2a2a32")); o.bola(cx, 118, 10, 10, cz[3]); o.bola(cx, 118, 8, 8, cz[1]); o.bola(cx, 118, 3, 3, cz[3])
            for k in range(6): a = math.radians(k * 60 - q * 15); o.ret(cx + math.sin(a) * 6 - 0.5, 118 - math.cos(a) * 6 - 0.5, cx + math.sin(a) * 6 + 0.5, 118 - math.cos(a) * 6 + 0.5, pt[1])
        return o

    return dict(ceu=sky, nuvens=nuv, casas=b, mato=tira([mato]), abrigo=p, gente=tira([espera, torce], caixa=(0, 104, L, 230)), chao=f, onibus=tira([onibus], n=4, caixa=(0, 0, 432, 138)))


CENAS = {"letreiro": letreiro, "fachada": fachada, "quadra": quadra, "sala": sala, "patio": patio, "biblioteca": biblioteca, "laboratorio": laboratorio, "refeitorio": refeitorio, "ponto": ponto}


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
