"""O Baiano dormindo na rede, os golpes dele e a folha dos dois modos."""
import math

from PIL import Image

from alunos.baiano_acordado import defesa_juba, escudo_de_juba, especial_gigante, golpe_fogo, quiabo
from alunos.base import AGUA, ALT, BRANCO, CHAO, CX, LARANJA, LARG, PELES, ROXO, VERDE, Tela, capsula, cor, polar, tons
from alunos.cabeca import cabeca_de, estampar, tufos
from alunos.corpo import desenhar
from alunos.golpes import forte_com
from alunos.movimentos import branquear, personagem, tira
from alunos.pecas import RASTRO, RASTRO_VERDE, arco, aura, frente, impacto, juntar, poeira, risco

# ---- Baiano: dorme em uma rede viva. Quem anda e luta sao os dois postes de madeira.
MADEIRA = tons("#6b4124", "#9c6637", "#cf975c")
CORDA = tons("#9c8a6c", "#d8c7a0", "#f4ead0")
BAHIA_AZUL = tons("#1c3578", "#2b56b8", "#4f7fe0")
BAHIA_VERMELHO = tons("#9c1f2c", "#d8303f", "#f06060")
# (cabo de cima, pe) de cada poste, com o chao em y = 0. O de tras fica a esquerda.
REDE = dict(tras=((-34, -76), (-37, -3)), frente=((34, -76), (37, -3)), folga=15, balanco=0.0, z=None, juba=0, fundo=None, efeito=None, humor="sono", poste_na_frente=False, vazia=False)


def poste(t, topo, pe):
    """Um poste de madeira, com um pe embaixo e um no de corda em cima."""
    peca = capsula(pe, topo, 4.2, 3.4, MADEIRA)
    dx, dy = topo[0] - pe[0], topo[1] - pe[1]
    comp = max(1, math.hypot(dx, dy))
    ux, uy = dx / comp, dy / comp
    for k in range(6, int(comp) - 4):                            # veios da madeira
        for lado, passo, c in ((-1.2, 11, MADEIRA[0]), (1.4, 17, MADEIRA[0]), (0.2, 23, MADEIRA[2])):
            if (k * 3 + int(lado * 7)) % passo < 4:
                q = round(pe[0] + ux * k - uy * lado), round(pe[1] + uy * k + ux * lado)
                if q in peca: peca[q] = c
    t.colar(peca)
    a, b = (pe[0] - uy * -7, pe[1] + ux * -7), (pe[0] - uy * 7, pe[1] + ux * 7)
    t.colar(capsula(a, b, 3, 3, MADEIRA))
    c = (topo[0] - ux * 5, topo[1] - uy * 5)
    t.colar(capsula((c[0] + uy * 3, c[1] - ux * 3), (c[0] - uy * 3, c[1] + ux * 3), 2, 2, CORDA))


def bandeira(u, v):
    """Bandeira da Bahia: quatro listras e o triangulo branco no quadrado azul."""
    if u < 0.38 and v < 0.5: return BAHIA_AZUL                   # o triangulo entra depois, para nao entortar
    return BRANCO if int(min(3.99, v * 4)) % 2 == 0 else BAHIA_VERMELHO


def letra_z(t, x, y, tam):
    peca = {}
    for i in range(tam):
        peca[round(x + i), round(y)] = peca[round(x + i), round(y + tam - 1)] = peca[round(x + tam - 1 - i), round(y + i)] = BRANCO[2]
    t.colar(peca)


def cabeca_deitada(t, v, p, em):
    folha = cabeca_de(v, p["humor"]).transpose(Image.Transpose.FLIP_LEFT_RIGHT).rotate(-58, Image.NEAREST, center=(24, 24))
    c = em(0.85, 12)
    ox, oy, fp = round(c[0] - 24), round(c[1] - 24), folha.load()
    for y in range(48):
        for x in range(48):
            if fp[x, y][3]: t.ponto(ox + x, oy + y, fp[x, y])


def deitado(t, v, p, em):
    """O corpo dentro da rede, com a cabeca para a frente. em(s, alto) = ponto ao longo do pano."""
    pele, calca, camisa, manga, punho = v["pele"], v["calca"], v["camisa"], v.get("manga", v["camisa"]), v["punho"]
    for s, alto in ((0.235, 4), (0.2, 3)):
        a = em(s, alto)
        t.colar(capsula(a, (a[0] - 2.5, a[1] - 7), 3.4, 2.8, v["tenis"]))
        t.ponto(a[0] - 3, a[1] - 3, v.get("cadarco", VERDE)[1])
    perna = capsula(em(0.25, 3), em(0.4, 9), 4.4, 5.2, calca)
    capsula(em(0.4, 9), em(0.54, 4), 5.2, 6, calca, perna)
    t.colar(perna)
    a, b = em(0.54, 5), em(0.74, 7)
    tronco = capsula(a, b, 7.2, 8, camisa)
    if v.get("barra"):
        for q in tronco:
            if (q[0] - a[0]) < 3: tronco[q] = v["barra"][camisa.index(tronco[q])]
    if v.get("estampa"): estampar(tronco, camisa, v["estampa"], lambda s: s, a)
    t.colar(tronco)

    if p["juba"] and p["juba"] < 14: t.colar(tufos([(em(0.88)[0] + 4, em(0.88)[1] - 13, p["juba"])], v["cor_cabelo"], 2))
    if v.get("no_peito"): v["no_peito"](t, lambda u, w: em(0.54 + u * 0.0092, 8 + w))
    cabeca_deitada(t, v, p, em)
    ombro, cot, mao = em(0.72, 9), em(0.61, 5), em(0.55, 12)     # mao na barriga
    t.colar(capsula(cot, mao, 3, 2.7, pele))
    t.colar(capsula(mao, mao, 3.1, 3.1, pele))
    t.colar(capsula(cot, cot, 4.1, 4.1, punho))
    braco = capsula(ombro, (cot[0] + (ombro[0] - cot[0]) * 0.32, cot[1] + (ombro[1] - cot[1]) * 0.32), 4.7, 4.4, manga)
    if v.get("estampa"): estampar(braco, manga, v["estampa"], lambda s: s, ombro)
    t.colar(braco)


def desenhar_rede(v, **mudancas):
    p = {**REDE, **mudancas}
    t = Tela()
    P = lambda c: (CX + c[0], CHAO + c[1])
    (t1, f1), (t2, f2) = [(P(a), P(b)) for a, b in (p["tras"], p["frente"])]
    if p["fundo"]: p["fundo"](t, P, atras=False)

    # O pano vai de um poste ao outro. s = 0 a 1 ao longo dele; o meio cai e balanca.
    def linha(s):
        k = 4 * s * (1 - s)
        return t1[0] + (t2[0] - t1[0]) * s + p["balanco"] * k, t1[1] + (t2[1] - t1[1]) * s + p["folga"] * k + 6
    INI, FIM = 0.13, 0.87
    grosso = lambda u: 5 + 17 * math.sin(math.pi * u) ** 0.5 if 0 < u < 1 else 5
    em = lambda s, alto=0: (linha(s)[0], linha(s)[1] - alto)
    if v.get("so_cabeca"):
        t = Tela()
        if not p["vazia"]: cabeca_deitada(t, v, p, em)
        return t.im

    poste(t, t1, f1)
    if v.get("mochila") and not p["vazia"]:                      # pendurada no poste de tras
        lado = (t1[0] - 9, t1[1] + 9)
        t.colar(capsula((t1[0], t1[1] + 5), lado, 1, 1, [v["mochila"][0]] * 3))
        t.colar(capsula(lado, (lado[0] - 1, lado[1] + 13), 6, 6.6, v["mochila"]))
        t.colar(capsula((lado[0] - 3, lado[1] + 12), (lado[0] - 1, lado[1] + 14), 3, 3, [v["mochila"][0], v["mochila"][0], v["mochila"][1]]), None)
    if not p["poste_na_frente"]: poste(t, t2, f2)
    for topo, s in ((t1, INI), (t2, FIM)):                       # cordas
        fim = linha(s)
        for k in (0, 2.5, 5):
            for i in range(31): t.ponto(topo[0] + (fim[0] - topo[0]) * i / 30, topo[1] + 4 + (fim[1] + k - topo[1] - 4) * i / 30, CORDA[1 if k else 2])

    # a beirada de la, atras do corpo
    fundo = {}
    for i in range(241):
        u = i / 240
        x, y = linha(INI + (FIM - INI) * u)
        for k in range(int(3 + 4 * math.sin(math.pi * u))): fundo[round(x), round(y) - k] = [BRANCO[0], BAHIA_VERMELHO[0]][k // 2 % 2]
    t.colar(fundo)

    if not p["vazia"]: deitado(t, v, p, em)

    # o pano, na frente do corpo
    pano, feitas = {}, set()
    for i in range(481):
        u = i / 480
        x, y = linha(INI + (FIM - INI) * u)
        if round(x) in feitas: continue               # uma vez por coluna, senao a estampa se quebra
        feitas.add(round(x))
        g = grosso(u)
        for k in range(int(g * 2) + 1):
            q = k / (g * 2)
            tom = 0 if q > 0.86 or math.sin(u * 21 + q * 3) < -0.86 else 2 if q < 0.12 else 1
            pano[round(x), round(y + k / 2)] = bandeira(u, q)[tom]
    t.colar(pano)
    x, y = linha(INI + (FIM - INI) * 0.21)
    for k in range(6):
        for i in range(-k // 2 - (k > 3), k // 2 + 2 + (k > 3)):
            if pano.get((round(x + i), round(y + 1 + k))) in BAHIA_AZUL: t.ponto(x + i, y + 1 + k, BRANCO[2])

    if p["poste_na_frente"]: poste(t, t2, f2)
    if p["juba"] >= 14: escudo_de_juba(t, *P((p["escudo"][0], p["escudo"][1])), p["juba"], v["cor_cabelo"])
    if p["z"] is not None:
        x, y = em(0.85, 32)
        for k in range(2):
            f = (p["z"] + k * 0.5) % 1
            letra_z(t, x + 3 + f * 9 + math.sin(f * 6) * 2, y - f * 17, 4 + round(f * 3))
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im


def acaraje(t, x, y, r, giro=0):
    """Bolinho dourado, aberto em cima, com vatapa, camarao e salada."""
    bolo = tons("#6e3512", "#b8651f", "#e39a42")
    peca, a = {}, math.radians(giro)
    for i in range(-int(r) - 3, int(r) + 4):
        for j in range(-int(r) - 3, int(r) + 4):
            u, w = i * math.cos(a) + j * math.sin(a), -i * math.sin(a) + j * math.cos(a)       # no sistema do bolinho
            if math.hypot(u / 1.1, w) > r: continue
            c = bolo[2] if i * -0.5 - j > r * 0.45 else bolo[0] if i * -0.5 - j < -r * 0.62 else bolo[1]
            if (i * 7 + j * 13) % 11 == 0: c = bolo[0]                                          # casquinha
            if abs(w + r * 0.28 - abs(u) * 0.12) < r * 0.3 and abs(u) < r * 0.98:                # o recheio
                k = int(u + r * 2) // 3 % 4
                c = (cor("#ffd35a"), cor("#f2734a"), cor("#ffe58f"), cor("#5cc46d"))[k]
                if abs(w + r * 0.28 - abs(u) * 0.12) > r * 0.24: c = bolo[0]
            peca[round(x + i), round(y + j)] = c
    t.colar(peca)


def zes(*lista):
    """Letras Z grossas: (x, y, tamanho)."""
    def efeito(t, P):
        for x, y, tam in lista:
            ox, oy = (round(k) for k in P((x, y)))
            h, g, peca = tam // 2, max(1, round(tam / 6)), {}
            for k in range(-h, h + 1):
                for m in range(g + 1): peca[ox - k + m - g // 2, oy + k] = BRANCO[2] if k < 0 else AGUA[2]      # a diagonal
                for m in range(g): peca[ox + k, oy - h + m], peca[ox + k, oy + h - m] = BRANCO[2], AGUA[2]
            t.colar(peca, ROXO[0])
    return frente(efeito)


def feixe(t, x, y, giro, tam=1.0):
    """A rede enrolada: os dois postes quase juntos e a bandeira amassada no meio."""
    for lado in (-1, 1):
        ang = giro + lado * 13
        dx, dy = polar((0, 0), giro + 90, lado * 3 * tam)
        a, b = polar((x + dx, y + dy), ang, 37 * tam), polar((x + dx, y + dy), ang + 180, 37 * tam)
        t.colar(capsula(a, b, 3.4 * tam, 3.4 * tam, MADEIRA))
        t.colar(capsula(polar(b, ang + 90, 6 * tam), polar(b, ang - 90, 6 * tam), 2.6 * tam, 2.6 * tam, MADEIRA))
    pano = {}
    eixo, lado = polar((0, 0), giro, 1), polar((0, 0), giro + 90, 1)
    for i in range(-36, 37):
        for j in range(-36, 37):
            u, w = i * eixo[0] + j * eixo[1], i * lado[0] + j * lado[1]
            meia = (15 + 2.5 * math.sin(u * 0.55)) * tam
            if abs(u) > 23 * tam or abs(w) > meia * math.cos(u / (23 * tam) * 1.15): continue
            faixa = [BAHIA_AZUL, BAHIA_VERMELHO, BRANCO, BAHIA_VERMELHO, BRANCO][min(4, int((w / meia + 1) * 2.5))]
            tom = 0 if math.sin(u * 0.55 + w * 0.2) < -0.6 else 2 if j < -abs(i) * 0.4 - 6 else 1
            pano[round(x + i), round(y + j)] = faixa[tom]
    t.colar(pano)
    for u in (-12, 12):                                          # as cordas que amarram
        c = polar((x, y), giro, u * tam)
        t.colar(capsula(polar(c, giro + 90, 11 * tam), polar(c, giro - 90, 11 * tam), 1.3, 1.3, CORDA))


def feixe_em(x, y, giro, tam=1.0):
    return frente(lambda t, P: feixe(t, *P((x, y)), giro, tam))


def pega_e_joga(calmo, d):
    """Do 4o quadro do especial em diante: ergue a rede e joga. Solta no 5o, e ai ja esta vermelho de raiva (d)."""
    b = dict(humor="bravo")
    solta = dict(quadril=(13, -32), tronco=30, cabeca=12, pe_perto=(-22, -3), pe_longe=(30, -3), mao_perto=(50, -56), mao_longe=(44, -64))
    return [calmo(quadril=(-4, -34), tronco=-10, mao_perto=(-8, -90), mao_longe=(8, -91), efeito=feixe_em(-3, -106, 84), balanco=3, **b),
            d(**solta, balanco=4, efeito=juntar(risco(-24, 26, (-86, -72, -58), RASTRO), impacto(58, -60, 15, RASTRO)), **b),
            d(**solta, balanco=5, efeito=impacto(58, -60, 8, RASTRO), **b), d(**{**solta, "tronco": 27}, balanco=6, **b),
            d(quadril=(7, -34), tronco=16, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(30, -46), mao_longe=(24, -58), balanco=7, **b),
            d(quadril=(2, -36), tronco=4, mao_perto=(14, -44), mao_longe=(22, -56), balanco=8, **b),
            d(quadril=(1, -36), tronco=2, mao_perto=(12, -43), mao_longe=(24, -58), balanco=9, **b)]


def rede(v, pasta):
    """As 17 folhas do Baiano dormindo, em que a rede faz tudo, e as 17 dele acordado."""
    d = lambda **m: desenhar_rede(v, **m)
    volta = 2 * math.pi
    s = lambda i, n=8: math.sin(volta * i / n)
    pe = lambda x, y=-3: (x, y)
    q = {}
    q["parado"] = [d(balanco=s(i) * 3, folga=15 + abs(s(i)), z=i / 8, frente=((34 + s(i) * 0.8, -76), (37, -3 - (i in (5, 6)) * 3))) for i in range(8)]

    q["correr"] = []
    for i in range(8):
        f = volta * i / 8
        anda = lambda x, g: ((x + 6 + 3 * math.cos(g), -74 - 2 * abs(math.sin(f))), (x + 14 * math.cos(g), -3 - max(0, -math.sin(g)) * 11))
        q["correr"].append(d(tras=anda(-34, f), frente=anda(34, f + math.pi), balanco=-4 + 3 * math.sin(f * 2), folga=15 + 2 * math.cos(f * 2)))
    q["pular"] = [d(tras=((-33, -86), (-26, -18 - i)), frente=((35, -88), (27, -22 - i)), folga=19 + i, balanco=-2) for i in range(2)]
    q["cair"] = [d(tras=((-35, -80), (-44, -9)), frente=((34, -80), (45, -11)), folga=8 - i * 2, balanco=2) for i in range(2)]
    baixa = dict(tras=((-36, -46), (22, -3)), frente=((36, -46), (-22, -3)))      # os postes se cruzam, como um banquinho
    q["abaixar"] = [d(**baixa, folga=9 + i) for i in range(2)]

    # soco: o poste da frente da uma cabecada
    q["soco"] = [d(tras=((-38, -75), (-38, -3)), frente=((22, -75), (33, -3)), folga=20, balanco=-3),
                 d(tras=((-28, -74), (-36, -3)), frente=((66, -68), (34, -3)), folga=7, balanco=3, poste_na_frente=True, efeito=impacto(72, -72, 13, RASTRO)),
                 d(tras=((-28, -74), (-36, -3)), frente=((65, -68), (34, -3)), folga=9, balanco=2, poste_na_frente=True),
                 d(tras=((-33, -76), (-37, -3)), frente=((42, -75), (36, -3)), folga=15, balanco=-2)]
    # chute: o poste de tras passa por baixo do pano
    bate = dict(tras=((-12, -68), (57, -43)), frente=((46, -78), (32, -3)))
    q["chute"] = [d(tras=((-36, -76), (-44, -8)), frente=((36, -76), (36, -3)), folga=16, balanco=-3),
                  d(tras=((-22, -74), (2, -10)), frente=((42, -77), (34, -3)), folga=18, balanco=2),
                  d(**bate, folga=17, balanco=-3, efeito=juntar(arco(-10, -66, 74, 160, 112, 7, RASTRO), impacto(65, -41, 11, RASTRO))),
                  d(**bate, folga=18, balanco=-1),
                  d(tras=((-22, -74), (0, -8)), frente=((40, -77), (35, -3)), folga=17, balanco=2)]
    varre = dict(tras=((-42, -46), (-16, -3)), frente=((22, -46), (62, -5)))
    q["rasteira"] = [d(**baixa, folga=9), d(tras=((-40, -46), (8, -3)), frente=((28, -48), (-8, -6)), folga=11),
                     d(**varre, folga=10, efeito=juntar(risco(18, 48, (-12, -7), RASTRO), impacto(66, -7, 10, RASTRO), poeira(46, 4))), d(**varre, folga=11, efeito=poeira(50, 5)),
                     d(tras=((-40, -46), (6, -3)), frente=((30, -46), (10, -4)), folga=10)]
    # no ar: os dois postes vao na frente, como quem chuta. No 4o quadro ela amortece no chao
    voa = dict(tras=((-30, -84), (-12, -22)), frente=((34, -92), (64, -40)))
    q["voadora"] = [d(tras=((-33, -86), (-22, -22)), frente=((33, -90), (30, -24)), folga=20, balanco=-3),
                    d(**voa, folga=13, balanco=5, efeito=juntar(risco(-46, -18, (-60, -44, -30), RASTRO), impacto(71, -38, 12, RASTRO))),
                    d(**voa, folga=15, balanco=3, efeito=risco(-42, -20, (-56, -36), RASTRO)),
                    d(tras=((-37, -60), (-44, -3)), frente=((37, -60), (44, -3)), folga=22, efeito=poeira(0, 5))]
    # agarrao: pesca com o poste da frente, deixa o pano afundar com o peso e atira, como um estilingue
    q["agarrar"] = [d(tras=((-40, -75), (-38, -3)), frente=((26, -78), (34, -3)), folga=17, balanco=-3),
                    d(tras=((-28, -75), (-36, -3)), frente=((58, -72), (35, -3)), folga=9, balanco=4, efeito=risco(-62, -40, (-66, -52, -30), RASTRO), poste_na_frente=True),
                    d(tras=((-32, -76), (-37, -3)), frente=((44, -77), (36, -3)), folga=14, balanco=1),
                    d(tras=((-31, -71), (-40, -3)), frente=((31, -71), (40, -3)), folga=27, balanco=-3),
                    d(tras=((-36, -78), (-35, -3)), frente=((42, -78), (36, -3)), folga=5, balanco=4, efeito=juntar(arco(6, -66, 46, -10, 70, 8, RASTRO), poeira(-14, 4))),
                    d(folga=16, balanco=1)]
    # provocacao: nem acorda. O poste da frente e que chama o outro
    q["provocar"] = [d(tras=((-34, -76), (-37, -3)), frente=((34 + x, -76 + abs(x) * 0.12), (37, -3)), folga=15 - x * 0.3, balanco=x * 0.3, efeito=zes((52 + x * 0.4, -96 - i * 3, 7 + i))) for i, x in enumerate((0, 15, -7, 15, -7, 2))]
    # golpe proprio: o poste da frente faz de catapulta e joga um acaraje. Solta no 4o
    com = lambda x, y, g=0: frente(lambda t, P: acaraje(t, *P((x, y)), 11, g))
    q["atacar"] = [d(tras=((-36, -76), (-37, -3)), frente=((26, -77), (35, -3)), folga=17, balanco=-2, efeito=com(27, -92)),
                   d(tras=((-42, -73), (-36, -3)), frente=((8, -80), (32, -3)), folga=21, balanco=-5, efeito=com(5, -95, -20)),
                   d(tras=((-44, -72), (-36, -3)), frente=((3, -80), (32, -3)), folga=23, balanco=-7, efeito=com(-1, -95, -30)),
                   d(tras=((-30, -76), (-37, -3)), frente=((58, -72), (35, -3)), folga=9, balanco=4, efeito=juntar(arco(28, -22, 76, -26, 34, 7, RASTRO), impacto(64, -80, 11, RASTRO))),
                   d(tras=((-30, -76), (-37, -3)), frente=((60, -71), (35, -3)), folga=10, balanco=3), d(tras=((-32, -76), (-37, -3)), frente=((50, -74), (36, -3)), folga=13, balanco=1),
                   d(tras=((-34, -76), (-37, -3)), frente=((40, -76), (37, -3)), folga=16, balanco=-1)]
    # golpe forte: ronca, junta o sono e sopra os Zs rente ao chao. Solta no 4o
    ronca = lambda k: dict(tras=((-35 - k, -76 + k), (-37, -3)), frente=((33 - k, -76 + k), (37, -3)), folga=15 + k * 2, balanco=-k)
    sopra = dict(tras=((-28, -74), (-38, -3)), frente=((42, -70), (36, -3)), balanco=5)
    q["forte"] = [d(**ronca(0), efeito=zes((44, -96, 9))), d(**ronca(2), efeito=zes((44, -98, 13), (58, -112, 9))), d(**ronca(4), efeito=zes((42, -98, 19), (62, -114, 13), (78, -124, 9))),
                  d(**sopra, folga=11, efeito=juntar(zes((56, -52, 13)), poeira(52, 5))), d(**sopra, folga=12, efeito=poeira(58, 4)), d(**sopra, folga=13),
                  d(tras=((-32, -76), (-37, -3)), frente=((38, -75), (37, -3)), folga=14, balanco=2), d(folga=15, balanco=1, z=0.2)]
    # especial: acorda bravo, levanta, pega a rede e joga. Solta no 5o; o que voa e desenhado pelo jogo
    bravo = {**v, "folhas": None, "juba": True, "humor": "bravo", "pele": PELES["raiva"], "fumaca": True}      # como ele fica depois de jogar a rede
    de_pe, com_raiva = lambda **m: desenhar({**v, "juba": True}, **m), lambda **m: desenhar(bravo, **m)
    vazia = desenhar_rede(v, vazia=True, tras=((-46, -74), (-48, -3)), frente=((20, -74), (22, -3)), folga=9)
    def atras(t, P, atras):
        px = vazia.load()
        for y in range(ALT):
            for x in range(LARG):
                if px[x, y][3]: t.ponto(x, y, px[x, y])
    q["especial"] = [d(folga=17, balanco=-3, fundo=aura(50, RASTRO)), d(folga=12, balanco=3, humor="bravo", fundo=aura(60, RASTRO, 10), efeito=frente(lambda t, P: [t.colar(capsula(P((48, -118)), P((47, -108)), 2.6, 1.6, LARANJA)), t.colar(capsula(P((47, -101)), P((47, -101)), 2, 2, LARANJA))])),
                     de_pe(quadril=(4, -37), tronco=2, mao_perto=(-6, -70), mao_longe=(28, -72), humor="bravo", fundo=atras), *pega_e_joga(de_pe, com_raiva)]
    q["defender"] = [d(tras=((-37, -72), (-37, -3)), frente=((26, -72), (32, -3)), folga=17 + i, juba=37 + i * 2, escudo=(51, -48)) for i in range(2)]

    dor = dict(tras=((-44, -73), (-32, -3)), frente=((22, -82), (28, -12)), balanco=-7, folga=20)
    q["dano"] = [d(tras=((-38, -75), (-36, -3)), frente=((30, -78), (35, -5)), balanco=-4), branquear(d(**dor)), d(**{**dor, "balanco": -5}), d(tras=((-36, -76), (-37, -3)), frente=((32, -76), (36, -3)), balanco=3)]
    caido = lambda k: dict(tras=((-52 - k, -10), (16, -4)), frente=((38 + k, -9), (100, -4)))
    q["derrota"] = [d(**dor), d(tras=((-52, -62), (-24, -3)), frente=((12, -72), (40, -6)), folga=20, balanco=-8), d(tras=((-58, -42), (-2, -3)), frente=((14, -50), (70, -5)), folga=16, balanco=-4),
                    d(tras=((-56, -22), (10, -4)), frente=((26, -26), (92, -5)), folga=4), d(**caido(0), folga=-6), d(**caido(1), folga=-7, z=0.3)]
    for nome, quadros in q.items(): tira(quadros, pasta / f"{nome}.png")
    personagem({**bravo, "golpe": golpe_fogo, "forte": forte_com(quiabo, RASTRO_VERDE), "especial": lambda d: especial_gigante(d, bravo), "defesa": defesa_juba}, pasta / "acordado")
