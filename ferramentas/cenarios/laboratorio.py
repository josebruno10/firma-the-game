"""O laboratorio de informatica."""
import math
import random

from cenarios.base import A, ESCURO, L, QUADROS, Camada, cor, tira, tons
from cenarios.gente import piso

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
