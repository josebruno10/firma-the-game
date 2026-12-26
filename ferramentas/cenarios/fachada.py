"""A fachada do campus."""
import math

from cenarios.base import A, FOLHA, GRAMA, L, MATA, PAREDE, TIJOLO, Camada, cor, tira
from cenarios.gente import aluno
from cenarios.predios import calcada_de_tijolo, ceu, meio_fio, predio, terreo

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
