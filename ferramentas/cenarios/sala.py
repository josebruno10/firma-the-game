"""A sala de aula."""
import math
import random

from cenarios.base import A, ESCURO, L, Camada, cor, tira, tons
from cenarios.gente import carteira, colega, piso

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
