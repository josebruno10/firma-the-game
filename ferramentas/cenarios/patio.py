"""O patio."""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

from cenarios.base import A, ESCURO, FOLHA, GRAMA, L, MATA, PAREDE, VERDE_PILAR, Camada, cor, tira, tons
from cenarios.gente import colega, piso
from cenarios.predios import ceu, predio, terreo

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
