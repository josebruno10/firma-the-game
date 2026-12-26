"""O letreiro do IFMS."""
import math

from cenarios.base import ESCURO, FOLHA, GRAMA, L, MATA, PAREDE, TIJOLO, VERDE_PILAR, Camada, cor, tira, tons
from cenarios.gente import aluno
from cenarios.predios import calcada_de_tijolo, ceu, meio_fio, predio, terreo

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
