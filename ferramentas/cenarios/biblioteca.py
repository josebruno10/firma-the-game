"""A biblioteca."""
import math

from cenarios.base import A, ESCURO, L, Camada, cor, tira, tons
from cenarios.gente import colega, piso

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
