"""As cores, o tamanho e a Camada em que cada cenario e pintado."""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]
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
