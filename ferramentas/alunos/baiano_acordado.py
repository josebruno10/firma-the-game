"""O Baiano acordado: fogo, quiabo e o gigante."""
import math
import random

from alunos.base import CABELOS, CHAO, CX, PELES, QUIABO, VERDE, VERMELHO, Tela, capsula, cor, dobra, polar, tons
from alunos.cabeca import tufos
from alunos.corpo import LOGO, por_cabeca
from alunos.pecas import RASTRO, aura, frente, impacto, juntar, poeira, risco, virar


def escudo_de_juba(t, x, y, r, cab):
    """O cabelo cresce e vira um escudo cacheado: reto em cima e em ponta embaixo."""
    def meia(q):                                                 # metade da largura na altura q, de -1 (topo) a 1 (ponta)
        return 0.8 - 0.42 * max(0, -q - 0.55) if q < 0 else 0.8 * (1 - q ** 2.1)
    def cachos(linhas, k, tam, paleta, semente):
        bolas = []
        for a in range(linhas):
            q = -0.94 + 1.86 * a / (linhas - 1)
            m = max(0, meia(q)) * k
            n = 0 if m < 0.3 else round(m * r / (tam * 1.25))
            for b in range(-n, n + 1): bolas.append((x + (m * r * b / n if n else 0) + (a % 2) * tam * 0.5, y + q * r * k, tam))
        return tufos(bolas, paleta, semente)
    t.colar(cachos(9, 1, r * 0.17, [cab[1], cab[2], cab[2]], 11))                 # borda clara
    t.colar(cachos(8, 0.74, r * 0.13, cab, 7))                                    # miolo escuro
    for a in range(7):                                           # voltinhas dos cachos, por cima
        q = -0.66 + a * 0.22
        for b in range(-3, 4):
            cx, cy = x + (b + (a % 2) * 0.5) * r * 0.2, y + q * r
            if abs(cx - x) > meia(q) * r * 0.66: continue
            for g in range(-120, 100, 14): t.ponto(*polar((cx, cy), g, r * 0.075), cab[2] if g < 20 else cab[0])


def chamas(x0, x1, y, r, semente):
    """Labareda que abre para a frente, com linguas soltas na beirada."""
    rnd = random.Random(semente)
    ondas = [(rnd.uniform(0.12, 0.3), rnd.uniform(0, 6), rnd.uniform(0.6, 1)) for _ in range(3)]
    def efeito(t, P):
        fora = {}
        for camada, (c, k) in enumerate(((cor("#c5261b"), 1), (cor("#f2701d"), 0.76), (cor("#ffc13b"), 0.5), (cor("#fff3c4"), 0.24))):
            for x in range(x0, round(x0 + (x1 - x0) * (1 - camada * 0.1))):
                s = (x - x0) / (x1 - x0)
                meia = (2 + r * s ** 0.8) * k * (1 if s < 0.8 else max(0, (1 - s) / 0.2) ** 0.5)
                treme = sum(math.sin(x * a + b) * g for a, b, g in ondas) * s * 1.8
                for j in range(-round(meia + treme * 0.6), round(meia - treme * 0.4) + 1): fora[CX + x, CHAO + round(y - s * 3) + j] = c
            for g in (-0.55, 0.05, 0.6) if camada < 3 else ():                 # as pontas da labareda
                capsula(P((x1 - r * 0.9, y - 3 + r * g * 0.7)), P((x1 + r * (0.75 - camada * 0.45), y - 3 + r * g * 1.25)), r * 0.42 * k, 0.6, [c] * 3, fora)
        t.colar(fora, cor("#7a1512"))
        for _ in range(7):
            a, b, k = rnd.uniform(x0 + 24, x1 + 6), y - 3 + rnd.choice((-1, 1)) * rnd.uniform(r * 0.9, r * 1.4), rnd.uniform(1, 2.2)
            t.colar(capsula(P((a, b)), P((a + 3, b - 2)), k, k * 0.6, tons("#f2701d", "#ffc13b", "#fff3c4")), None)
    return frente(efeito)


def golpe_fogo(d):
    """Puxa o ar e cospe fogo. 7 quadros, acerta do 3o ao 5o."""
    sopra = dict(quadril=(7, -35), tronco=14, pe_perto=(-17, -3), pe_longe=(22, -3), mao_perto=(-14, -46), mao_longe=(4, -44), humor="grito")
    return [d(quadril=(-3, -35), tronco=-8, mao_perto=(-6, -52), mao_longe=(18, -56), humor="bravo"),
            d(quadril=(-5, -35), tronco=-15, mao_perto=(-14, -56), mao_longe=(14, -58), humor="grito", balanco=1, efeito=chamas(14, 25, -76, 4, 1)),
            d(**sopra, balanco=2, efeito=chamas(27, 82, -65, 13, 2)), d(**sopra, balanco=3, efeito=chamas(27, 92, -65, 16, 3)),
            d(**sopra, balanco=4, efeito=chamas(27, 94, -65, 17, 4)), d(**sopra, balanco=5, efeito=chamas(27, 56, -66, 7, 5)),
            d(quadril=(1, -36), tronco=4, mao_perto=(8, -44), balanco=6, humor="bravo")]


def quiabo(ang, tam=1.0):
    """Um quiabo gigante, segurado pela ponta fina, para bater com o lado grosso."""
    def item(t, m, v):
        comp, eixo, lado = 46 * tam, polar((0, 0), ang, 1), polar((0, 0), ang + 90, 1)
        peca = {}
        for x in range(int(m[0] - comp - 12), int(m[0] + comp + 13)):
            for y in range(int(m[1] - comp - 12), int(m[1] + comp + 13)):
                dx, dy = x - m[0], y - m[1]
                u, w = (dx * eixo[0] + dy * eixo[1] + 6) / (comp + 6), dx * lado[0] + dy * lado[1]
                if not 0 <= u <= 1: continue
                w -= math.sin(u * 2.6) * 3 * tam                              # um pouco torto
                meia = (1.4 + 7.8 * u ** 0.75) * tam * (1 if u < 0.9 else 1 - (u - 0.9) * 2)
                if abs(w) > meia: continue
                q = w / meia
                peca[x, y] = QUIABO[0] if abs(q - 0.45) < 0.1 or abs(q + 0.12) < 0.09 or q > 0.85 else QUIABO[2] if -0.72 < q < -0.36 else QUIABO[1]      # as quinas do quiabo
        t.colar(peca)
        fim = polar(polar(m, ang, comp), ang + 90, math.sin(2.6) * 3 * tam)
        t.colar(capsula(polar(fim, ang + 90, 6 * tam), polar(fim, ang - 90, 6 * tam), 2.6 * tam, 2.6 * tam, [QUIABO[0]] * 2 + [QUIABO[1]]))      # o chapeuzinho e o cabo
        t.colar(capsula(polar(fim, ang, 2 * tam), polar(fim, ang, 9 * tam), 2.4 * tam, 1.8 * tam, QUIABO))
        t.colar(capsula(m, m, 3.5, 3.5, v["pele"]))
    return item


# (posicao do quadril, dos pes e das maos com o chao em y = 0). tam = 1 e o tamanho inteiro.
GIGANTE = dict(quadril=(0, -44), tronco=8, cabeca=0, pe_perto=(-20, -5), pe_longe=(19, -5), mao_perto=(24, -48), mao_longe=(44, -74), humor="bravo", tam=1.0, efeito=None, fundo=None)


def gigante(v, **mudancas):
    """O Baiano virado em um gigante amarelo: enorme, com a camisa e a calca rasgadas. A cabeca continua a dele."""
    p = {**GIGANTE, **mudancas}
    t, g = Tela(), p["tam"]
    P = lambda c: (CX + c[0], CHAO + c[1])
    pele, camisa, calca, a, q = v["pele"], v["camisa"], v["calca"], math.radians(p["tronco"]), P(p["quadril"])
    escuro = lambda s: [tuple(int(c * 0.74) for c in k[:3]) + (255,) for k in s]
    local = lambda u, w: (q[0] + math.sin(a) * u * g + math.cos(a) * w * g, q[1] - math.cos(a) * u * g + math.sin(a) * w * g)
    centro = polar(local(37, 3), p["cabeca"], 13)
    if v.get("so_cabeca"):
        por_cabeca(t, v, p, centro)
        return t.im
    dente = lambda k: abs(k % 6 - 3)                                          # beirada rasgada

    def rasgada(ini, fim, r0, r1, tom, ate):
        """Pedaco de roupa que acaba em farrapos na parte "ate" do caminho."""
        dx, dy = fim[0] - ini[0], fim[1] - ini[1]
        comp = max(1, math.hypot(dx, dy))
        peca = capsula(ini, fim, r0, r1, tom)
        t.colar({k: c for k, c in peca.items() if ((k[0] - ini[0]) * dx + (k[1] - ini[1]) * dy) / comp < comp * ate + dente(((k[1] - ini[1]) * dx - (k[0] - ini[0]) * dy) / comp) * 1.6 - 3})

    def braco(mao, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(33, desloc)
        cot, pul = dobra(o, P(mao), 26 * g, 26 * g, 1)
        t.colar(capsula(cot, pul, 8.6 * g, 6.8 * g, f(pele)))
        ang = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
        t.colar(capsula(pul, polar(pul, ang, 3 * g), 8.4 * g, 8 * g, f(pele)))
        for k in (-4, 0, 4):
            for i in range(4): t.ponto(*polar(polar(pul, ang, (5 + i) * g), ang + 90, k * g), f(pele)[0])
        t.colar(capsula(o, cot, 11.5 * g, 9 * g, f(pele)))
        rasgada(o, cot, 12.2 * g, 10.4 * g, f(v.get("manga", camisa)), 0.42)

    def perna(pe, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(0, desloc)
        joe, tor = dobra(o, P(pe), 22 * g, 22 * g, -1)
        t.colar(capsula(joe, tor, 8.4 * g, 6.4 * g, f(pele)))
        t.colar(capsula((tor[0] - 3 * g, tor[1]), (tor[0] + 11 * g, tor[1] + 0.8), 5 * g, 4 * g, f(pele)))
        for k in (9, 12): t.ponto(tor[0] + k * g, tor[1] + 2, f(pele)[0])
        rasgada(o, (joe[0] + (tor[0] - joe[0]) * 0.3, joe[1] + (tor[1] - joe[1]) * 0.3), 12 * g, 10 * g, f(calca), 0.8)

    if p["fundo"]: p["fundo"](t, P, atras=False)
    braco(p["mao_longe"], 13, True)
    perna(p["pe_longe"], 6, True)
    perna(p["pe_perto"], -6, False)
    tronco = {}
    for y in range(int(q[1] - 60 * g), int(q[1] + 50 * g)):
        for x in range(int(q[0] - 60 * g), int(q[0] + 60 * g)):
            dx, dy = (x - q[0]) / g, (y - q[1]) / g
            u, w = math.sin(a) * dx - math.cos(a) * dy, math.cos(a) * dx + math.sin(a) * dy
            if not -6 <= u <= 41: continue
            meia = 13 + 9 * math.sin(max(0, min(1, u / 30)) * math.pi / 2) ** 2 - max(0, u - 33) * 1.1
            if abs(w) > meia: continue
            roupa = u > 13 + dente(w + 60) * 2                                 # da barriga para baixo a camisa rasgou
            tom = camisa if roupa else calca if u < 1 else pele
            c = tom[0] if w < -meia * 0.5 else tom[2] if w > meia * 0.35 and u > 24 else tom[1]
            if not roupa and u >= 1 and (abs(w - 5) < 0.6 or abs(u - 8) < 0.6) and w > -4: c = tom[0]      # barriga
            if roupa and v.get("estampa"): c = (v["estampa"](u, w) or camisa)[camisa.index(c)]
            tronco[x, y] = c
    t.colar(tronco)
    for i, linha in enumerate(LOGO):
        for j, k in enumerate(linha):
            if k != ".": t.ponto(*local(30 - i, 8 + j), v["cor_logo"] if v.get("cor_logo") else VERMELHO[1] if k == "r" else VERDE[1])
    if v.get("no_peito"): v["no_peito"](t, lambda u, w: local(u * 1.45, w * 1.5))
    por_cabeca(t, v, p, centro)
    braco(p["mao_perto"], -13, False)
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im


def especial_gigante(d, v):
    """Vira o gigante, agarra o outro pelos pes e bate no chao dos dois lados. 16 quadros: agarra no 5o e larga no 14o.
    Quem esta na mao dele e desenhado pelo jogo (carregarNaMao, em js/luta/momentos.js), com as mesmas posicoes de mao daqui."""
    m = {**v, "pele": PELES["amarela"], "fumaca": False}
    G = lambda **k: gigante(m, **k)
    bate = dict(quadril=(4, -34), tronco=54, cabeca=20, pe_perto=(-24, -5), pe_longe=(24, -5), mao_perto=(44, -15), mao_longe=(50, -17), humor="grito", efeito=juntar(impacto(66, -10, 17, RASTRO), poeira(74, 9)))
    alto = dict(quadril=(0, -46), tronco=-4, mao_perto=(-15, -125), mao_longe=(17, -124), humor="grito")
    de_um, de_outro, ergue = G(**bate), virar(G(**bate)), G(**alto)
    return [d(quadril=(-2, -31), tronco=10, mao_perto=(6, -40), mao_longe=(20, -44), humor="grito", fundo=aura(48, RASTRO)),
            G(tam=0.74, quadril=(-1, -33), tronco=6, mao_perto=(14, -38), mao_longe=(30, -46), fundo=aura(60, RASTRO, 10)),
            G(quadril=(0, -46), tronco=-6, mao_perto=(-42, -40), mao_longe=(54, -46), humor="grito", fundo=aura(74, RASTRO)),
            G(quadril=(6, -40), tronco=30, pe_perto=(-26, -5), pe_longe=(26, -5), mao_perto=(42, -54), mao_longe=(52, -66), efeito=risco(-60, -24, (-84, -66, -48), RASTRO)),
            G(**{**bate, "humor": "bravo", "efeito": None, "quadril": (6, -38), "tronco": 44}),
            ergue, de_outro, virar(ergue), de_um, ergue, de_outro, virar(ergue), de_um,
            G(quadril=(0, -46), tronco=-6, mao_perto=(-40, -34), mao_longe=(46, -100), humor="grito"),
            G(tam=0.74, quadril=(0, -34), tronco=2, mao_perto=(12, -38), mao_longe=(28, -46)),
            d(quadril=(0, -36), tronco=6, mao_perto=(10, -40), mao_longe=(24, -52), humor="bravo", balanco=2)]


def defesa_juba(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(14, -58 + i), mao_longe=(18, -48 + i), humor="bravo", balanco=i * 2,
              efeito=frente(lambda t, P, r=35 + i * 2: escudo_de_juba(t, *P((31, -52)), r, CABELOS["preto"]))) for i in range(2)]
