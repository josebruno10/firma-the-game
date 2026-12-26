"""Os golpes e as poses da Carol: espada, arco e flecha de luz."""
import math

from alunos.base import ACO, BRANCO, VINHO, capsula, cor, polar
from alunos.pecas import OURO, RASTRO, RASTRO_PRATA, arco, aura, brilho, frente, impacto, juntar, poeira, risco


def lamina(t, a, b, luz=False):
    """Lamina fina, com brilho em cima. luz: brilhando em dourado."""
    t.colar(capsula(a, b, 1.5, 0.7, OURO if luz else ACO))
    t.colar(capsula((a[0], a[1] - 0.6), (b[0], b[1] - 0.3), 0.5, 0.4, [OURO[2]] * 3 if luz else [BRANCO[2]] * 3), None)


def espada(ang, luz=False):
    def item(t, m, v):
        guarda, l = polar(m, ang, 4), polar((0, 0), ang + 90, 1)
        t.colar(capsula(polar(m, ang, -6), polar(m, ang, 3), 1.4, 1.4, VINHO))
        lamina(t, guarda, polar(m, ang, 41), luz)
        t.colar(capsula((guarda[0] - l[0] * 3.6, guarda[1] - l[1] * 3.6), (guarda[0] + l[0] * 3.6, guarda[1] + l[1] * 3.6), 1.7, 1.7, OURO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def estocadas(ys, x0=44, x1=84):
    """Varias laminas ao mesmo tempo, como se a espada estivesse em todo lugar."""
    def efeito(t, P):
        for i, (y, dy) in enumerate(ys):
            a, b = P((x0 + i * 7 % 10, y)), P((x1 - i * 5 % 9, y + dy))
            for k in range(41):
                x, w = a[0] + (b[0] - a[0]) * k / 40, a[1] + (b[1] - a[1]) * k / 40
                t.ponto(x, w, RASTRO_PRATA[2 if k > 26 else 1]); t.ponto(x, w + 1, RASTRO_PRATA[1 if k > 26 else 0])
    return frente(efeito)


def arco_de_luz(x, y, corda, raio=25):
    """Arco dourado na mao da frente. corda = ate onde a corda esta puxada, ou None para solta."""
    def efeito(t, P):
        ox, oy = P((x, y)); peca = {}
        curva = lambda g: (ox - 11 + math.cos(math.radians(g)) * 13, oy + math.sin(math.radians(g)) * raio)
        for g in range(-84, 84, 4): capsula(curva(g), curva(g + 4), 1.7 - abs(g) / 90, 1.7 - abs(g) / 90, OURO, peca)
        t.colar(peca)
        meio = P((corda, y)) if corda is not None else (ox - 10, oy)
        for ponta in (curva(-84), curva(84)):
            for k in range(31): t.ponto(ponta[0] + (meio[0] - ponta[0]) * k / 30, ponta[1] + (meio[1] - ponta[1]) * k / 30, OURO[2])
    return frente(efeito)


def flecha(x0, x1, y):
    def efeito(t, P):
        a, b = P((x0, y)), P((x1, y))
        lamina(t, a, (b[0] - 6, b[1]), True)
        for lado in (-1, 1): t.colar(capsula((a[0] + 1, a[1]), (a[0] - 4, a[1] + lado * 3), 1.1, 0.8, OURO))
        t.colar({(round(b[0] - k), round(b[1] + j)): OURO[2 if j < 0 else 1] for k in range(9) for j in range(-(k // 2), k // 2 + 1)})
    return frente(efeito)


def espera_carol(d):
    """Corpo ereto, punho no quadril e o outro braco solto, respirando devagar."""
    q = []
    for i in range(8):
        s = math.sin(2 * math.pi * i / 8)
        q.append(d(quadril=(2, -37.2 + s * 0.5), tronco=-3 - s * 1.2, cabeca=4 + s, pe_perto=(-8, -3), pe_longe=(9, -3), mao_perto=(-8, -43 + s * 0.8), mao_longe=(17, -36 + s * 1.2), balanco=2 * math.pi * i / 8))
    return q


def golpe_estocadas(d):
    """Staccato: uma chuva de estocadas, do 3o ao 7o quadro. A ultima e a mais forte."""
    b = dict(humor="bravo")
    firme = dict(pe_perto=(-20, -3), pe_longe=(28, -3), mao_longe=(-14, -66))
    fura = lambda x, tronco, mao, ang, k, *ef: d(quadril=(x, -33), tronco=tronco, mao_perto=mao, item=espada(ang), balanco=k, efeito=juntar(*ef), **firme, **b)
    P = RASTRO_PRATA
    return [d(quadril=(-3, -35), tronco=-2, mao_perto=(2, -62), mao_longe=(-14, -74), item=espada(76), **b),
            d(quadril=(-6, -33), tronco=-9, mao_perto=(-14, -62), mao_longe=(-20, -72), item=espada(88), balanco=1, efeito=brilho(26, -63, 6, P), **b),
            fura(10, 16, (44, -70), 84, 2, estocadas(((-80, 4), (-56, -2), (-46, 3))), impacto(86, -68, 8, P)),
            fura(7, 12, (37, -56), 99, 3, estocadas(((-86, 6), (-74, 2), (-66, 5), (-44, -2))), impacto(78, -48, 8, P), impacto(84, -78, 5, P)),
            fura(11, 18, (46, -72), 82, 4, estocadas(((-84, 2), (-60, 4), (-52, -3), (-40, 2))), impacto(87, -76, 8, P), impacto(80, -52, 6, P)),
            fura(8, 13, (39, -60), 94, 5, estocadas(((-88, 3), (-80, 5), (-70, 2), (-50, -4), (-42, 3))), impacto(82, -60, 9, P), impacto(86, -80, 6, P)),
            fura(16, 24, (52, -64), 90, 6, risco(-34, 14, (-78, -60, -44), RASTRO), estocadas(((-72, 4), (-58, -3)), 50, 96), impacto(94, -64, 19, RASTRO), brilho(94, -64, 13, P)),
            d(quadril=(4, -36), tronco=9, mao_perto=(24, -52), mao_longe=(-6, -62), item=espada(70), balanco=7, **b)]


def forte_ricochete(d):
    """Ricochete: recua, salta por cima do outro com a espada para o ceu e bate duas vezes na descida.
    A subida e a volta para tras do outro quem faz e o jogo (golpe com salto, em lutador.js)."""
    b = dict(humor="bravo")
    P = RASTRO_PRATA
    agacha = dict(quadril=(-7, -23), tronco=20, cabeca=6, pe_perto=(-20, -3), pe_longe=(11, -3), mao_perto=(-22, -36), mao_longe=(12, -34))
    no_ar = dict(pe_perto=(-15, -13), pe_longe=(10, -20), pe_ang=(45, 15))
    return [d(quadril=(-5, -30), tronco=8, pe_perto=(-18, -3), pe_longe=(12, -3), mao_perto=(-14, -46), mao_longe=(16, -44), item=espada(-118), **b),
            d(**agacha, item=espada(-104), balanco=1, efeito=poeira(8, 4), **b),
            d(quadril=(-2, -44), tronco=16, cabeca=-4, pe_perto=(-20, -6), pe_longe=(-6, -12), pe_ang=(55, 40), mao_perto=(16, -82), mao_longe=(14, -40), item=espada(24), balanco=2, efeito=risco(-30, 0, (-30, -20, -8), P), **b),
            d(quadril=(0, -42), tronco=-4, cabeca=-10, **no_ar, mao_perto=(6, -95), mao_longe=(-14, -48), item=espada(4), balanco=3, efeito=brilho(9, -134, 13, P), **b),
            d(quadril=(0, -43), tronco=-12, cabeca=-4, **no_ar, mao_perto=(-8, -92), mao_longe=(-16, -58), item=espada(-24), balanco=4, efeito=brilho(-22, -128, 8, P), **b),
            d(quadril=(2, -41), tronco=28, cabeca=16, **no_ar, mao_perto=(35, -46), mao_longe=(-14, -58), item=espada(134), balanco=5, efeito=juntar(arco(2, -52, 72, 0, 138, 11, P), impacto(50, -22, 14, RASTRO)), **b),
            d(quadril=(10, -28), tronco=32, cabeca=12, pe_perto=(-20, -3), pe_longe=(28, -3), mao_perto=(44, -32), mao_longe=(-10, -46), item=espada(98), balanco=6,
              efeito=juntar(arco(4, -46, 78, 24, 118, 12, P), impacto(80, -30, 18, RASTRO), brilho(80, -30, 12, P), poeira(-6, 5)), **b),
            d(quadril=(4, -34), tronco=12, pe_longe=(18, -3), mao_perto=(24, -44), mao_longe=(-8, -46), item=espada(118), balanco=7, **b)]


def bola_de_luz(x, y, r):
    """Bola de luz dourada que junta forca na ponta do arco."""
    def efeito(t, P):
        ox, oy = P((x, y))
        for i in range(-r, r + 1):
            for j in range(-r, r + 1):
                d = math.hypot(i, j) / r
                if d > 1: continue
                if d > 0.86: t.ponto(ox + i, oy + j, cor("#ffe9a0"))
                elif d > 0.72 or (i + j) % 2 == 0 and d > 0.42: t.ponto(ox + i, oy + j, cor("#f0a232"))
                elif (i + j) % 2 == 0: t.ponto(ox + i, oy + j, cor("#ffd878"))
    return frente(efeito)


def especial_flecha(d):
    """A espada vira uma flecha, brilha enquanto o arco puxa e dispara. O feixe e desenhado pelo jogo."""
    b = dict(humor="bravo")
    mira = dict(quadril=(-2, -35), tronco=-3, cabeca=3, pe_perto=(-18, -3), pe_longe=(18, -3), mao_longe=(36, -68))
    pose = dict(quadril=(0, -36), tronco=0, mao_perto=(17, -62), mao_longe=(-10, -44))
    return [d(**pose, item=espada(0), fundo=aura(44, RASTRO), **b),
            d(**pose, item=espada(0, True), balanco=1, fundo=aura(52, RASTRO, 10), efeito=brilho(17, -104, 10), **b),
            d(**{**mira, "mao_longe": (33, -68)}, mao_perto=(16, -68), balanco=2, fundo=aura(50, RASTRO, 5), efeito=juntar(flecha(14, 58, -68), arco_de_luz(33, -68, 14), bola_de_luz(36, -68, 17), brilho(36, -68, 21)), **b),
            d(**mira, mao_perto=(-4, -69), balanco=3, fundo=aura(56, RASTRO, 14), efeito=juntar(arco_de_luz(36, -68, -3, 23), flecha(-3, 52, -68), bola_de_luz(42, -68, 24), brilho(42, -68, 32), brilho(12, -98, 5), brilho(20, -36, 4)), **b),
            d(**mira, mao_perto=(-13, -70), balanco=4, efeito=juntar(arco_de_luz(36, -68, None, 27), impacto(48, -68, 23, OURO), brilho(48, -68, 26)), **b),
            d(**mira, mao_perto=(-14, -68), balanco=5, efeito=juntar(arco_de_luz(36, -68, None, 26), impacto(46, -68, 11, OURO)), **b),
            d(**mira, mao_perto=(-13, -66), balanco=6, efeito=juntar(arco_de_luz(36, -68, None, 26), brilho(48, -68, 7)), **b),
            d(quadril=(0, -36), tronco=3, mao_perto=(16, -48), mao_longe=(22, -56), item=espada(64, True), balanco=7)]
