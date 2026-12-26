"""Os golpes do Kevyn: punho de sombra e Apagao."""
import math
import random

from alunos.base import ALT, CHAO, FUMO, LARG, NEVOA, OLHO_ACESO, capsula, cor, polar
from alunos.pecas import arco, frente, impacto, juntar, poeira

# ---- Kevyn: punho de sombra e a forma toda preta, com os olhos acesos
RASTRO_SOMBRA = [cor("#1a1823"), cor("#6f6d80"), cor("#f4f4fa")]


def baforada(t, *bolas):
    """Fumaca preta e espessa: (x, y, raio) de cada bola, com um contorno so."""
    peca = {}
    for i, (x, y, r) in enumerate(bolas):
        for dx, dy, k in ((0, 0, 1), (0.8, -0.35, 0.55), (-0.75, 0.3, 0.6), (0.15, -0.95, 0.42)):
            c = (x + dx * r * (-1) ** i, y + dy * r)
            capsula(c, c, r * k, r * k, [FUMO[0], FUMO[0], FUMO[1]], peca)
    t.colar(peca, NEVOA)


def sombra_solta(semente, n, x0, x1, y0, y1, r=5):
    """Tufos de fumaca preta espalhados."""
    rnd = random.Random(semente)
    bolas = [(rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(r * 0.45, r)) for _ in range(n)]
    return frente(lambda t, P: baforada(t, *[(*P((x, y)), k) for x, y, k in bolas]))


def punho_de_sombra(ang, tam, semente=0):
    """A fumaca cobre o braco e vira um punho gigante depois da mao."""
    def item(t, m, v):
        rnd = random.Random(semente)
        fora = lambda c, along, lado: polar(polar(c, ang, along * tam), ang + 90, lado * tam)
        baforada(t, *[(*fora(m, k * 4 - 13, rnd.uniform(-3, 3)), (4.5 + k * 0.7) * tam) for k in range(1, 5)])      # do braco ate o pulso
        c = fora(m, 17, 0)
        peca = {}
        for ao_longo, lado, r in ((0, -4, 12), (0, 4, 12), (-5, 0, 11)): capsula(fora(c, ao_longo, lado), fora(c, ao_longo, lado), r * tam, r * tam, FUMO, peca)
        t.colar(peca, NEVOA)
        for lado in (-11.5, -4, 3.5, 11): t.colar(capsula(fora(c, 9, lado), fora(c, 1, lado), 4.3 * tam, 4 * tam, FUMO), NEVOA)      # os quatro dedos fechados
        t.colar(capsula(fora(c, -4, 9), fora(c, -5, -5), 4 * tam, 3.6 * tam, FUMO), NEVOA)      # o polegar por cima
        for lado in (-11.5, -4, 3.5, 11): t.ponto(*fora(c, 11.5, lado), RASTRO_SOMBRA[2])
        for _ in range(5):
            x, y = fora(c, rnd.uniform(-14, 10), rnd.choice((-1, 1)) * rnd.uniform(15, 20))
            baforada(t, (x, y, rnd.uniform(1.6, 3.4) * tam))
    return item


def escurecer(im, nivel, semente=0):
    """A sombra sobe dos pes a cabeca (nivel de 0 a 1) e deixa so os olhos acesos."""
    im, rnd = im.copy(), random.Random(semente)
    px, velho = im.load(), im.copy().load()
    limite = CHAO - 100 * nivel
    vazio = lambda x, y: not (0 <= x < LARG and 0 <= y < ALT) or velho[x, y][3] == 0
    for y in range(ALT):
        for x in range(LARG):
            if vazio(x, y) or velho[x, y] in (OLHO_ACESO, NEVOA, *FUMO) or y < limite + math.sin(x * 0.7) * 3: continue
            beira = any(vazio(*q) for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
            px[x, y] = (NEVOA if rnd.random() < 0.8 else RASTRO_SOMBRA[2]) if beira and y < CHAO - 1 else FUMO[0]
    return im


def forte_sombra(d):
    """Os olhos acendem, a fumaca sobe pelo braco e vira um punho enorme la em cima, que desaba. 7 quadros, acerta no 5o."""
    a = dict(humor="aceso")
    ergue = dict(quadril=(-3, -36), tronco=-8, pe_perto=(-16, -3), pe_longe=(14, -3), mao_longe=(20, -60))
    fim = dict(quadril=(12, -29), tronco=36, cabeca=12, pe_perto=(-20, -3), pe_longe=(30, -3), mao_perto=(45, -40), mao_longe=(4, -40))
    return [d(quadril=(-3, -34), tronco=-2, mao_perto=(-14, -48), mao_longe=(22, -60), efeito=sombra_solta(1, 5, -24, -4, -62, -40, 4), **a),
            d(**ergue, mao_perto=(-25, -78), item=punho_de_sombra(-6, 0.75, 1), balanco=1, **a),
            d(**ergue, mao_perto=(-25, -82), item=punho_de_sombra(12, 1.2, 2), balanco=2, **a),
            d(**{**ergue, "tronco": -11}, mao_perto=(-28, -82), item=punho_de_sombra(6, 1.3, 3), balanco=3, **a),
            d(**fim, item=punho_de_sombra(118, 1.3, 4), balanco=4, efeito=juntar(arco(4, -52, 78, -8, 96, 13, RASTRO_SOMBRA), impacto(74, -14, 20, RASTRO_SOMBRA), poeira(72, 6)), **a),
            d(**fim, item=punho_de_sombra(118, 1.15, 5), balanco=5, efeito=juntar(sombra_solta(5, 7, 46, 104, -26, -6, 6), poeira(74, 7)), **a),
            d(quadril=(4, -35), tronco=14, pe_longe=(20, -3), mao_perto=(24, -44), balanco=6, efeito=sombra_solta(6, 6, 14, 70, -58, -14, 4), humor="bravo")]


def especial_apagao(d):
    """Abaixa a cabeca, a sombra toma o corpo, abre os bracos e solta a onda. 11 quadros, solta no 6o."""
    a = dict(humor="aceso")
    curva = dict(quadril=(-1, -34), tronco=20, cabeca=26, mao_perto=(8, -34), mao_longe=(20, -36))
    abre = dict(quadril=(2, -35), tronco=-8, pe_perto=(-17, -3), pe_longe=(19, -3), mao_perto=(-24, -76), mao_longe=(33, -84))
    def fumo(semente, n=7, r=8):
        rnd = random.Random(semente)
        bolas = [(rnd.uniform(-24, 24), rnd.uniform(-98, -6), rnd.uniform(r * 0.5, r)) for _ in range(n)]
        return lambda t, P, atras: baforada(t, *[(*P((x, y)), k) for x, y, k in bolas])
    lanca = lambda k, *ef: escurecer(d(**{**abre, "quadril": (6, -34), "tronco": 6, "mao_perto": (-20, -70 + k), "mao_longe": (40, -72 + k)}, balanco=k, fundo=fumo(20 + k, 9, 9), efeito=juntar(*ef), **a), 1.2, k)
    return [d(**curva, fundo=fumo(1, 3, 5)),
            escurecer(d(**curva, balanco=1, fundo=fumo(2, 6, 7), **a), 0.45),
            escurecer(d(**{**curva, "tronco": 12, "cabeca": 12}, balanco=2, fundo=fumo(3, 9, 8), **a), 1.2, 2),
            escurecer(d(quadril=(0, -35), tronco=0, mao_perto=(-8, -56), mao_longe=(28, -62), balanco=3, fundo=fumo(4, 9, 9), **a), 1.2, 3),
            escurecer(d(**abre, balanco=4, fundo=fumo(5, 11, 10), **a), 1.2, 4),
            lanca(5, impacto(44, -52, 24, RASTRO_SOMBRA), sombra_solta(7, 6, 24, 60, -100, -10, 9)),
            lanca(6, sombra_solta(8, 6, 26, 74, -96, -8, 7)), lanca(7, sombra_solta(9, 4, 30, 70, -80, -8, 5)), lanca(8),
            escurecer(d(quadril=(1, -36), tronco=5, mao_perto=(6, -50), mao_longe=(26, -58), balanco=9, fundo=fumo(10, 5, 6), **a), 0.5, 9),
            d(balanco=10, efeito=sombra_solta(11, 4, -18, 22, -20, -4, 4))]


def onda_de_sombra(t, k):
    """A onda do Apagao: uma parede de fumaca que se curva para a frente. k = quadro, de 0 a 3."""
    rnd, peca = random.Random(40 + k), {}
    crista = [(24 + 50 * s ** 1.7 + math.sin(s * 9 + k * 1.6) * 3, 98 - 84 * s, 23 - 9 * s) for s in [i / 13 for i in range(14)]]
    crista += [(84, 20 + (k % 2) * 2, 11), (92, 29, 8), (95 + k % 2, 38, 5)]                          # a ponta que quebra
    crista += [(rnd.uniform(4, 20), rnd.uniform(28, 100), rnd.uniform(4, 9)) for _ in range(7)] + [(56, 98, 12), (72, 101, 8)]
    for x, y, r in crista: capsula((x, y), (x, y), r, r, [FUMO[0], FUMO[0], FUMO[1]], peca)
    peca = {q: c for q, c in peca.items() if q[1] < t.alt - 1 and 0 < q[0] < t.larg - 1}
    for j in range(5):                                                                                # riscos tortos por dentro
        for i in range(90):
            s = i / 90
            x, y = 12 + j * 9 + 46 * s ** 1.7 + math.sin(s * 11 + k * 1.6 + j) * 3.4, 98 - 82 * s
            if (i + j * 17 + k * 9) % 46 < 26 and (round(x), round(y)) in peca: peca[round(x), round(y)] = (NEVOA, FUMO[2], RASTRO_SOMBRA[2], FUMO[2], NEVOA)[j]
    t.colar(peca, NEVOA)
    for x, y in list(peca):                                                                           # a frente brilha em branco
        if (x + 1, y) not in peca and (x + y + k) % 7: t.ponto(x + 1, y, RASTRO_SOMBRA[2])
