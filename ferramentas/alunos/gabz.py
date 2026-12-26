"""Os golpes e as poses do Gabz."""
import math

from alunos.base import BRANCO, VERMELHO, capsula, cor
from alunos.pecas import RASTRO, RASTRO_SANGUE, aura, coracao, frente, gotas, impacto, juntar, poeira, risco, virar

# ---- Gabz: livro, trombada de quadril e coracoes-morcego
def palma(t, m, v):
    """Mao aberta, com os dedos para cima."""
    pele = v["pele"]
    peca = capsula(m, (m[0], m[1] - 2), 3.6, 3.4, pele)
    for i in range(4): capsula((m[0] - 2.7 + i * 1.8, m[1] - 4), (m[0] - 3.1 + i * 2.1, m[1] - 9 - (i in (1, 2)) * 1.4), 0.9, 0.8, pele, peca)
    capsula((m[0] - 3, m[1]), (m[0] - 5.4, m[1] - 3), 1, 0.9, pele, peca)
    t.colar(peca)
    for i in range(3):
        for k in range(4): t.ponto(m[0] - 1.9 + i * 1.95, m[1] - 5 - k, pele[0])


def morcego(x, y, r, asa=0, morde=False):
    """Coracao com asas de morcego e presas. asa: 1 = para cima, -1 = para baixo."""
    def asas(t, P):
        ox, oy = P((x, y)); peca = {}
        for lado in (-1, 1):
            for k in range(int(r * 2.1)):
                alto = r * (1.15 - k / (r * 2.6)) - (k % 5 == 4) * 1.6
                topo = oy - asa * k * 0.45 - r * 0.35
                for e in range(max(1, int(alto))): peca[round(ox + lado * (r * 0.7 + k)), round(topo + e)] = cor("#3a1230") if e else cor("#6e2a5c")
        t.colar(peca)
    def presas(t, P):
        ox, oy = P((x, y))
        for lado in (-1, 1):
            t.ponto(ox + lado * 2, oy - r * 0.25, BRANCO[2]); t.ponto(ox + lado * 3, oy - r * 0.25, BRANCO[2])
            for k in range(3 if morde else 2): t.ponto(ox + lado * 2, oy + r * 0.25 + k, BRANCO[2])
    return juntar(frente(asas), coracao(x, y, r), frente(presas))


def dentada(x, y, r, abre):
    """Duas fileiras de dentes que se fecham no lugar da mordida. abre = distancia entre elas."""
    def dentes(t, P):
        ox, oy = P((x, y))
        for lado in (-1, 1):
            peca = {}
            for i in range(-r, r + 1):
                arco = (1 - (i / (r + 1)) ** 2) * r * 0.5
                presa = 7 if abs(abs(i) - r * 0.55) < 1.6 else 5 if abs(abs(i) - r * 0.55) < 2.6 else 2 + (i % 3 == 0)
                for k in range(-2, presa): peca[round(ox + i), round(oy + lado * (abre + arco * 0.6 - k + 3))] = VERMELHO[1] if k < 0 else BRANCO[2] if k < presa - 1 else BRANCO[1]
            t.colar(peca)
    return frente(dentes)


def espera_gabz(d):
    """Balanca de leve o quadril, com a mao aberta em frente ao rosto."""
    q = []
    for i in range(8):
        s = math.sin(2 * math.pi * i / 8)
        q.append(d(quadril=(s * 2.6, -36.6 + abs(s) * 0.7), tronco=3 - s * 4, cabeca=2 + s * 2, mao_perto=(19 + s, -78 + abs(s)), mao_longe=(20 + s * 2, -42), item=palma, balanco=2 * math.pi * i / 8))
    return q


def risada(d):
    """Comemora rindo: cabeca para tras, mao na barriga e os ombros pulando."""
    q = []
    for i in range(6):
        s = abs(math.sin(math.pi * i / 3))
        q.append(d(quadril=(-1, -36 + s * 1.4), tronco=-5 + s * 5, cabeca=-12 + s * 8, mao_perto=(11, -50 + s * 2), mao_longe=(18, -46 + s * 2), humor="riso", balanco=i))
    return q


def forte_quadrilada(d):
    """Vira de costas e da uma trombada de quadril na altura da barriga."""
    b = dict(humor="bravo")
    bate = dict(quadril=(-22, -45), tronco=42, cabeca=6, pe_perto=(4, -9), pe_longe=(14, -13), pe_ang=(30, 20), mao_perto=(14, -60), mao_longe=(20, -66))
    return [d(quadril=(-3, -33), tronco=10, mao_perto=(-6, -48), mao_longe=(22, -56), **b),
            virar(d(quadril=(6, -31), tronco=16, mao_perto=(18, -44), mao_longe=(24, -52), balanco=1)),
            virar(d(quadril=(-6, -42), tronco=28, pe_perto=(2, -10), pe_longe=(14, -8), pe_ang=(30, 10), mao_perto=(16, -56), mao_longe=(22, -62), balanco=2, efeito=poeira(8, 4))),
            virar(d(**bate, balanco=3, efeito=juntar(risco(-26, 6, (-60, -44, -30), RASTRO), impacto(-38, -54, 17, RASTRO)))),
            virar(d(**bate, balanco=4, efeito=impacto(-38, -56, 10, RASTRO))),
            d(quadril=(1, -36), tronco=6, mao_perto=(17, -70), mao_longe=(16, -50), balanco=5, efeito=poeira(4, 4))]


def especial_beixus(d):
    """Segura o outro pela camisa, manda um beijinho no ar e da tres mordidas de vampiro no ombro."""
    b = dict(humor="bravo")
    segura = dict(quadril=(5, -34), tronco=12, pe_perto=(-15, -3), pe_longe=(20, -3), mao_perto=(38, -58), mao_longe=(36, -64))
    morde = lambda x, tronco, cabeca, **m: d(**{**segura, "quadril": (x, -32), "tronco": tronco, "cabeca": cabeca, "mao_perto": (38, -48), "mao_longe": (38, -54)}, humor="mordida", **m)
    return [d(quadril=(-2, -34), tronco=2, mao_perto=(12, -58), mao_longe=(18, -62), fundo=aura(44, RASTRO_SANGUE), **b),
            d(quadril=(3, -35), tronco=10, pe_perto=(-13, -3), pe_longe=(19, -5), mao_perto=(32, -62), mao_longe=(34, -68), balanco=1, fundo=aura(52, RASTRO_SANGUE, 10), **b),
            d(**segura, balanco=2, efeito=juntar(coracao(34, -86, 5), morcego(-30, -98, 5, -1))),
            morde(0, -4, -14, balanco=3, efeito=juntar(coracao(48, -98, 4), morcego(-34, -106, 6, 1), dentada(56, -60, 10, 9))),
            morde(12, 32, 20, balanco=4, efeito=juntar(morcego(-28, -110, 6, -1), impacto(56, -58, 12, RASTRO_SANGUE), dentada(56, -58, 10, 1), gotas(1, 4, 56, -52))),
            morde(8, 24, 12, balanco=5, efeito=juntar(morcego(-24, -106, 6, 1), impacto(56, -55, 12, RASTRO_SANGUE), dentada(56, -55, 10, 4), gotas(2, 6, 56, -50))),
            morde(13, 36, 24, balanco=6, efeito=juntar(morcego(-20, -110, 6, -1), impacto(57, -57, 15, RASTRO_SANGUE), dentada(57, -57, 11, 1), gotas(3, 9, 57, -50))),
            d(quadril=(0, -36), tronco=2, mao_perto=(19, -73), mao_longe=(14, -46), balanco=7, efeito=juntar(morcego(-14, -114, 6, 1), coracao(38, -92, 4)))]
