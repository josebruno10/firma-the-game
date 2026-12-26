"""Ceu, predio do campus, calcada e meio-fio."""
import random

from cenarios.base import A, CEU, ESCURO, L, OCRE, PAREDE, TIJOLO, VIDRO, Camada, cor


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
