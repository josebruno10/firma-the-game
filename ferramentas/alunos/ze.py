"""A espada de rosas do Ze, a chama e os especiais dele."""
import math
import random

from alunos.base import LINHA, PELES, PRETO, VERDE, capsula, cor, polar
from alunos.golpes import carga
from alunos.movimentos import personagem
from alunos.pecas import OURO, RASTRO_ROSA, arco, aura, brilho, frente, impacto, juntar

# ---- Ze: programador romantico. Katana do jardim, que pega fogo e vira a chama de rosas
def cores_de(texto): return dict(zip("Labcde", (cor(c) for c in texto.split()), strict=True), g=cor("#1c4a35"), G=cor("#2f8a45"), H=cor("#86d060"))


ROSA_VIVA = cores_de("#2b0a1c #5c0d2a #961536 #d3243f #f2505a #ffa59a")
CHAMA = [cor(c) for c in ("#8a0f3c", "#d61f48", "#ff5a78", "#ffb0b4", "#fff6ec")]      # da borda para o miolo
RASTRO_CHAMA = [CHAMA[1], CHAMA[2], CHAMA[4]]
ROSA_GRANDE = """.....LLLLL......
...LLdeedcLL....
..LdebaabddcL...
.LdcbacdbabecL..
.LebacebdabddL..
LLdbabddbabceLL.
LdLcbaabbacdLdL.
LddLccbbbcdLdcL.
LcedLLcccLLdecL.
LbcddeLLLeddcbL.
.LbcdddeeddcbL..
.LabccdddccbaL..
..LabbccccbaL...
...LGabbbbaGL...
....LGGLLGGL....
.....LLGgLL.....""".split("\n")
ROSA_MEDIA = """...LLLLL...
..LdeedcL..
.LebaabdcL.
LdcacebadbL
LebabdbacdL
LdcLbbbLdcL
LcdeLLLedbL
.LbcdddcbL.
..LabccbL..
..LGabaGL..
...LLGLL...""".split("\n")
PETALAS = [m.split() for m in (".ee. eddc .cb.", "..ee .edc ddcb .b..", "ee.. dde. .cdd ..b.", ".ed. edcb", "ed dc")]
ESTRELA = """.......o....e..
.......o...eee.
......ooo...e..
......ooo......
.....ooooo.....
....ooeeeoo....
.oooooeeeooooo.
....ooeeeoo....
.....ooooo.....
......ooo......
......ooo......
.......o.......
.......o.......""".split("\n")


def carimbar(t, centro, mapa, cores):
    """Desenho feito de letras, sempre em pe, com o meio em centro."""
    x0, y0 = round(centro[0] - len(mapa[0]) / 2), round(centro[1] - len(mapa) / 2)
    for y, linha in enumerate(mapa):
        for x, c in enumerate(linha):
            if c != ".": t.ponto(x0 + x, y0 + y, cores[c])


def lamina_de(t, m, ang, pinta, ate, folga):
    """Pinta pixel a pixel em volta da linha da lamina: pinta(u, w), u = distancia da mao, w = para o lado de baixo."""
    n, l, peca = polar((0, 0), ang, 1), polar((0, 0), ang + 90, 1), {}
    for y in range(int(m[1] - ate - folga), int(m[1] + ate + folga) + 1):
        for x in range(int(m[0] - ate - folga), int(m[0] + ate + folga) + 1):
            dx, dy = x - m[0], y - m[1]
            u, w = dx * n[0] + dy * n[1], dx * l[0] + dy * l[1]
            c = pinta(u, w) if 5 <= u <= ate and abs(w) <= folga else None
            if c: peca[x, y] = c
    return peca


ACO_CLARO = [cor("#7c86a3"), cor("#cfd6e6"), cor("#ffffff")]
curva = lambda u: -5.2 * (max(0, u - 4) / 50) ** 2               # a katana entorta para o lado das costas


def cabo_de_katana(t, m, ang):
    """Cabo comprido, trancado em losangos, com a guarda dourada."""
    peca = capsula(polar(m, ang, -13), polar(m, ang, 5), 1.7, 1.7, PRETO)
    for x, y in peca:
        u, w = -(x - m[0]) * -math.sin(math.radians(ang)) - (y - m[1]) * math.cos(math.radians(ang)), (x - m[0]) * math.cos(math.radians(ang)) + (y - m[1]) * math.sin(math.radians(ang))
        if abs((u + 40) % 5 - 2.5) + abs(w) * 0.9 < 1.5: peca[x, y] = ROSA_VIVA["d"]
    t.colar(peca)
    t.colar(capsula(polar(m, ang, -14), polar(m, ang, -13), 1.9, 1.9, OURO))
    meio = polar(m, ang, 6)
    t.colar(capsula(polar(meio, ang - 90, 6.5), polar(meio, ang + 90, 6.5), 1.3, 1.3, OURO))


def espada_jardim(ang, fase=0):
    """Katana com uma trepadeira subindo da guarda e uma rosa no lugar do escudo."""
    def item(t, m, v):
        def pinta(u, w):
            w -= curva(u)
            if w < -1.9 or w > min(1.9, (54 - u) * 0.62 - 1.9): return None      # a ponta e cortada na diagonal
            if u < 25 and abs(w - 2.3 * math.sin(u / 2.7)) < 0.9: return ROSA_VIVA["G"] if w < 0.6 else ROSA_VIVA["g"]
            return ACO_CLARO[0] if w < -0.8 else ACO_CLARO[2] if w > 0.55 + 0.5 * math.sin(u * 0.9) else ACO_CLARO[1]      # costas, tempera e fio
        cabo_de_katana(t, m, ang)
        t.colar(lamina_de(t, m, ang, pinta, 55, 8))
        ramo = polar(polar(m, ang, 24), ang + 90, curva(24))
        t.colar(capsula(ramo, polar(ramo, ang + 56, 4.5), 1.6, 0.5, VERDE))
        carimbar(t, polar(m, ang, 6), ROSA_MEDIA, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def espada_chama(ang, fase=0, ate=1.0):
    """A mesma katana pegando fogo. ate: quanto da lamina ja queimou, de 0 a 1."""
    fim = 6 + 53 * ate
    def item(t, m, v):
        if ate < 1: espada_jardim(ang)(t, m, v)
        else: cabo_de_katana(t, m, ang)
        def pinta(u, w):
            w -= curva(u)
            k, a, b = (u - 5) / (fim - 5), ((u + fase) % 8.5) / 8.5, ((u * 1.7 + fase * 2 + 3) % 13) / 13
            sobe = (2.8 + 4.4 * a ** 1.6 + 2.2 * b) * (1 - k ** 3) * min(1, (u - 3) / 5)      # linguas de fogo, saindo das costas da lamina
            desce = (2.6 + 0.9 * ((u + fase + 4) % 7) / 7) * (1 - k ** 3)
            q = -w / max(0.1, sobe) if w < 0 else w / max(0.1, desce)
            if q > 1: return None
            if -1.1 < w < 1.5 and u < fim * 0.9: return CHAMA[3] if w < -0.2 else CHAMA[4]      # a lamina em brasa
            return CHAMA[4 if q < 0.2 else 3 if q < 0.45 else 2 if q < 0.74 else 1]
        t.colar(lamina_de(t, m, ang, pinta, fim, 16), CHAMA[0])
        rnd = random.Random(5 + round(fase))
        for _ in range(int(7 * ate)):                            # as brasas sao petalas
            carimbar(t, polar(polar(m, ang, rnd.uniform(14, fim + 6)), ang - 90, rnd.uniform(9, 20)), rnd.choice(PETALAS[:4]), dict(b=CHAMA[0], c=CHAMA[1], d=CHAMA[2], e=CHAMA[3]))
        carimbar(t, polar(m, ang, 6), ROSA_MEDIA, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def rosa(ang):
    """Uma rosa de haste comprida, com folhas e espinhos."""
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, -5), polar(m, ang, 19), 0.9, 0.9, VERDE))
        for d, g in ((6, 60), (11, -58)): t.colar(capsula(polar(m, ang, d), polar(polar(m, ang, d), ang + g, 4.5), 1.6, 0.6, VERDE))
        carimbar(t, polar(m, ang, 22), ROSA_GRANDE, ROSA_VIVA)
        t.colar(capsula(m, m, 2.6, 2.6, v["pele"]))
    return item


def petalas(semente, n, x0, x1, y0, y1, cores=ROSA_VIVA):
    """Petalas soltas no ar."""
    rnd = random.Random(semente)
    lista = [((rnd.uniform(x0, x1), rnd.uniform(y0, y1)), rnd.choice(PETALAS[:4])) for _ in range(n)]
    return frente(lambda t, P: [carimbar(t, P(c), m, cores) for c, m in lista])


def corte_de_petalas(semente, rastro, fogo=False):
    """Meia-lua do corte, com petalas indo junto."""
    rnd = random.Random(semente)
    soltas = [(rnd.uniform(-30, 104), rnd.uniform(58, 92), rnd.choice(PETALAS[:4])) for _ in range(22 if fogo else 14)]
    luas = [arco(6, -54, 80, -30 + k, 100, 14, rastro) for k in (0, 0.45)] + [arco(6, -54, 65, -6, 92, 5, rastro)] if fogo else [arco(6, -54, 74, -20 + k, 96, 7, rastro) for k in (0, 0.45)]
    return juntar(*luas, frente(lambda t, P: [carimbar(t, polar(P((8, -54)), g, r), m, ROSA_VIVA) for g, r, m in soltas]))


def redemoinho(giro, raio, n=16):
    """Petalas girando em volta do corpo."""
    def efeito(t, P):
        for i in range(n):
            a = math.radians(giro + i * 360 / n * 2.4)
            carimbar(t, P((math.cos(a) * raio * (0.6 + 0.4 * (i % 3) / 2), -8 - i * 104 / n + math.sin(a) * 7)), PETALAS[i % 4], ROSA_VIVA)
    return frente(efeito)


def espera_ze(d, arma):
    s = lambda i: math.sin(math.pi * i / 4)
    return [d(quadril=(0, -36.4 + s(i) * 1.1), tronco=4, mao_perto=(17, -49 + s(i) * 1.6), mao_longe=(-11, -44 + s(i)), item=arma(30 + s(i) * 2, i * 3.1), balanco=math.pi * i / 4) for i in range(8)]


def golpe_corte(d, arma, rastro, fogo=False):
    """Corte largo, de cima para a frente. 7 quadros, acerta no 4o."""
    b, firme = dict(humor="bravo"), dict(pe_perto=(-18, -3), pe_longe=(26, -3))
    return [d(quadril=(-3, -36), tronco=-4, mao_perto=(-8, -64), mao_longe=(20, -58), item=arma(-28, 0), **b),
            d(quadril=(-6, -35), tronco=-12, mao_perto=(-16, -78), mao_longe=(22, -60), item=arma(-52, 3), balanco=1, **b),
            d(quadril=(1, -36), tronco=4, mao_perto=(8, -86), mao_longe=(12, -54), item=arma(2, 6), balanco=2, **b),
            d(quadril=(10, -33), tronco=20, **firme, mao_perto=(42, -60), mao_longe=(-6, -50), item=arma(92, 9), balanco=3, efeito=corte_de_petalas(2, rastro, fogo), **b),
            d(quadril=(11, -33), tronco=22, **firme, mao_perto=(43, -52), mao_longe=(-7, -48), item=arma(104, 12), balanco=4, efeito=petalas(3, 9, 40, 104, -70, -14), **b),
            d(quadril=(8, -35), tronco=14, pe_longe=(22, -3), mao_perto=(33, -45), mao_longe=(-8, -46), item=arma(112, 15), balanco=5, efeito=petalas(4, 5, 46, 100, -40, -4), **b),
            d(quadril=(2, -36), tronco=7, mao_perto=(20, -50), mao_longe=(-10, -45), item=arma(48, 18), balanco=6, **b)]


def corte_rapido(d, arma, rastro, fogo=False):
    """No lugar do soco: corte curto, de baixo para a frente. 4 quadros, acerta no 2o."""
    b, firme = dict(humor="bravo"), dict(quadril=(6, -35), tronco=13, pe_perto=(-16, -3), pe_longe=(21, -3), mao_longe=(-8, -48))
    lua = juntar(*(arco(4, -56, 80 if fogo else 76, 138 - k, 66, 9 if fogo else 5, rastro) for k in (0, 0.45)))
    return [d(quadril=(-2, -35), tronco=2, mao_perto=(-9, -42), mao_longe=(20, -58), item=arma(-128, 0), **b),
            d(**firme, mao_perto=(29, -61), item=arma(80, 4), balanco=1, efeito=juntar(lua, petalas(8, 7 if fogo else 4, 50, 92, -60, -20)), **b),
            d(**firme, mao_perto=(28, -68), item=arma(56, 8), balanco=2, efeito=petalas(9, 4, 50, 96, -92, -50), **b),
            d(quadril=(2, -36), tronco=7, mao_perto=(20, -54), mao_longe=(-10, -45), item=arma(38, 12), balanco=3, **b)]


def forte_empurra(d, arma, altura=-62):
    """Empurra com a mao livre: o que sai voando e desenhado pelo jogo. 7 quadros, sai no 4o."""
    b = dict(humor="bravo")
    vai = dict(quadril=(9, -33), tronco=17, pe_perto=(-18, -3), pe_longe=(25, -3), mao_perto=(-15, -45), mao_longe=(47, altura))
    return [d(quadril=(-3, -35), tronco=-6, mao_perto=(-8, -47), mao_longe=(8, -58), item=arma(-50, 0), **b),
            d(quadril=(-6, -34), tronco=-13, mao_perto=(-17, -50), mao_longe=(-4, -60), item=arma(-64, 3), balanco=1, **b),
            d(quadril=(-5, -33), tronco=-10, mao_perto=(-18, -48), mao_longe=(-2, -56), item=arma(-70, 6), balanco=2, efeito=petalas(1, 5, -20, 24, -80, -40), **b),
            d(**vai, item=arma(-78, 9), balanco=3, efeito=impacto(56, altura, 9, RASTRO_ROSA), **b),
            d(**vai, item=arma(-80, 12), balanco=4, **b),
            d(quadril=(6, -35), tronco=11, pe_longe=(20, -3), mao_perto=(-10, -46), mao_longe=(34, altura + 8), item=arma(-66, 15), balanco=5, **b),
            d(quadril=(1, -36), tronco=5, mao_perto=(10, -48), mao_longe=(4, -48), item=arma(10, 18), balanco=6, **b)]


def especial_claude(d):
    """Escreve um textao, pede um resumo e atira a rosa que sobrou; as petalas voltam e acendem a espada. 20 quadros, dispara no 11o.
    O textao, a janela e a rosa sao desenhados pelo jogo (janelas.js)."""
    J, C, b = espada_jardim, espada_chama, dict(humor="bravo")
    digita = lambda i: d(quadril=(-2, -36), tronco=3, cabeca=8, mao_perto=(-14, -44), mao_longe=(23 + (i % 2) * 3, -56 - (i % 2) * 5), item=J(-150 - i % 2), balanco=i, humor="normal")
    junta = dict(quadril=(-4, -35), tronco=-8, mao_perto=(-15, -46), mao_longe=(28, -72))
    aponta = dict(quadril=(7, -34), tronco=14, pe_perto=(-17, -3), pe_longe=(22, -3), mao_perto=(-14, -46), mao_longe=(46, -66))
    acende = lambda k, y, ang, **e: d(quadril=(0, -36), tronco=2, mao_perto=(17, y), mao_longe=(-12, -46), balanco=6 + k * 4, item=C(ang, k * 9, k), **b, **e)
    return carga(d, RASTRO_ROSA, mao_perto=(14, -48), mao_longe=(-8, -46), item=J(24)) + [digita(i) for i in range(5)] + [
        d(**junta, item=J(-64), balanco=5, **b), d(**junta, item=J(-66), balanco=6, **b), d(quadril=(-6, -34), tronco=-13, mao_perto=(-17, -48), mao_longe=(20, -70), item=J(-70), balanco=7, **b),
        d(**aponta, item=J(-76), balanco=8, efeito=impacto(56, -66, 13, RASTRO_ROSA), **b), d(**aponta, item=J(-78), balanco=9, **b),
        *[d(quadril=(2, -36), tronco=3, mao_perto=(-12, -47), mao_longe=(30 - i * 5, -64 + i * 5), item=J(-84 - i * 8), balanco=10 + i, humor="normal") for i in range(3)],      # espera as petalas voltarem
        acende(0.25, -56, 20, efeito=redemoinho(0, 58)), acende(0.55, -60, 14, efeito=redemoinho(50, 50)), acende(0.85, -64, 8, efeito=redemoinho(100, 38)),
        acende(1, -66, 4, efeito=petalas(7, 18, -40, 64, -140, -30), fundo=aura(50, RASTRO_CHAMA)), acende(1, -54, 26)]


def especial_declaracao(d):
    """Ajoelha, oferece a rosa, some em um corte e a chama se apaga. 15 quadros, corta no 7o."""
    J, C, b = espada_jardim, espada_chama, dict(humor="bravo")
    joelho = dict(quadril=(-4, -22), tronco=2, cabeca=0, pe_perto=(-24, -3), pe_longe=(14, -3), pe_ang=(48, 0), mao_perto=(-16, -26), mao_longe=(30, -56))
    oferta = frente(lambda t, P: rosa(18)(t, P((30, -56)), dict(pele=PELES["dourada"])))
    saque = dict(quadril=(-6, -28), tronco=26, cabeca=8, pe_perto=(-26, -3), pe_longe=(18, -3), mao_perto=(-14, -40), mao_longe=(14, -40))
    passou = dict(quadril=(8, -31), tronco=24, pe_perto=(-24, -3), pe_longe=(26, -3), mao_perto=(42, -66), mao_longe=(-16, -44))
    guarda = lambda k, ang, item, **e: d(quadril=(1, -36), tronco=4, mao_perto=(18, -50), mao_longe=(-11, -45), balanco=k, item=item, **e)
    return [d(**joelho, item=C(-128, 0), efeito=oferta), d(**joelho, item=C(-128, 4), balanco=1, efeito=juntar(oferta, petalas(1, 6, 10, 60, -110, -40))),
            d(**joelho, item=C(-128, 8), balanco=2, efeito=juntar(oferta, petalas(2, 12, 0, 80, -124, -20))),
            d(quadril=(-5, -33), tronco=12, mao_perto=(-12, -44), mao_longe=(8, -46), item=C(-112, 12), balanco=3, efeito=redemoinho(30, 62), **b),
            d(**saque, item=C(-108, 16), balanco=4, efeito=redemoinho(80, 48), **b), d(**saque, item=C(-108, 20), balanco=5, efeito=juntar(redemoinho(130, 32), brilho(-24, -50, 14, [CHAMA[2], CHAMA[3], CHAMA[4]])), **b),
            d(**passou, item=C(74, 24), balanco=6, efeito=corte_de_petalas(5, RASTRO_CHAMA, True), **b),
            d(**passou, item=C(76, 28), balanco=6, efeito=petalas(6, 12, -60, 90, -120, -20), **b), d(**passou, item=C(76, 32), balanco=7, efeito=petalas(7, 9, -60, 90, -90, -8), **b),
            d(quadril=(5, -34), tronco=12, pe_longe=(20, -3), mao_perto=(32, -48), mao_longe=(-14, -44), item=C(104, 36), balanco=8),
            guarda(9, 0, C(40, 40)), guarda(10, 0, C(36, 44, 0.7)), guarda(11, 0, C(33, 48, 0.4)), guarda(12, 0, C(31, 52, 0.15)), guarda(13, 0, J(30))]


def defesa_espada(d, arma):
    return [d(quadril=(-2, -35), tronco=-3, mao_perto=(19, -46), mao_longe=(24, -68), humor="bravo", item=arma(6, i * 4), balanco=i) for i in range(2)]


def segura_espada(arma):
    """Correndo, apanhando ou caindo, a espada continua com ele. Caido, ela fica no chao."""
    def segura(acao, m):
        fase, y = m.get("balanco", 0) * 3, m.get("quadril", (0, -37))[1]
        if acao == "correr": return {**m, "mao_perto": (-13, -46 + math.sin(fase / 3) * 1.5), "item": arma(-106 + math.sin(fase / 3) * 4, fase)}
        if acao == "soco": return m                              # e um corte: a pose ja vem com a espada
        if acao == "agarrar":                                    # guarda nas costas, para ficar com as duas maos livres
            ombro = polar(m["quadril"], m.get("tronco", 0), 27)
            return {**m, "fundo": lambda t, P, atras: arma(m.get("tronco", 0) - 146, fase)(t, P((ombro[0] - 7, ombro[1])), dict(pele=VERDE))}
        if acao == "queda" and y > -24:                          # soltou
            baixo = {-22: (30, -34, 128), -12: (36, -16, 104)}.get(y, (38, -5, 90))
            larga = lambda t, P, atras: (arma if y == -22 else espada_jardim)(baixo[2], fase)(t, P(baixo[:2]), dict(pele=VERDE))
            return {**m, "fundo": larga}
        return {**m, "item": arma({"pular": 38, "cair": -42, "chute": -64, "voadora": -64, "rasteira": -80, "abaixar": 44, "provocar": -150, "queda": -62 if y == -31 else 58}[acao], fase)}
    return segura


def vitoria_ze(d, arma):
    """Finca a espada no chao e cheira uma rosa enquanto chovem petalas."""
    def fincada(i): return lambda t, P, atras: arma(180, i * 3)(t, P((33, -50)), dict(pele=VERDE))
    chuva = random.Random(12)
    gotas = [(chuva.uniform(-46, 58), chuva.uniform(0, 128), PETALAS[k % 4]) for k in range(13)]
    cai = lambda i: frente(lambda t, P: [carimbar(t, P((x + 5 * math.sin(i * math.pi / 4 + y), -132 + (y + i * 16) % 128)), m, ROSA_VIVA) for x, y, m in gotas])
    s = lambda i: math.sin(math.pi * i / 4)
    return [d(quadril=(0, -36.5 + s(i)), tronco=-2, cabeca=1, mao_perto=(12, -50 + s(i)), mao_longe=(-10, -42), humor="riso", item=rosa(8), balanco=math.pi * i / 4, fundo=fincada(i), efeito=cai(i)) for i in range(8)]


def romantico(v, pasta):
    """Os dois modos: a katana do jardim e, dentro de chama/, a mesma katana pegando fogo."""
    corpo = {k: x for k, x in v.items() if k != "folhas"}
    def modo(arma, golpe, forte, especial, destino):
        rastro = RASTRO_ROSA if arma is espada_jardim else RASTRO_CHAMA
        personagem({**corpo, "soco": lambda d: corte_rapido(d, arma, rastro, arma is espada_chama), "segura": segura_espada(arma), "parado": lambda d: espera_ze(d, arma), "vitoria": lambda d: vitoria_ze(d, arma), "defesa": lambda d: defesa_espada(d, arma),
                    "golpe": golpe, "forte": forte, "especial": especial}, destino)
    modo(espada_jardim, lambda d: golpe_corte(d, espada_jardim, RASTRO_ROSA), lambda d: forte_empurra(d, espada_jardim), especial_claude, pasta)
    modo(espada_chama, lambda d: golpe_corte(d, espada_chama, RASTRO_CHAMA, True), lambda d: forte_empurra(d, espada_chama, -30), especial_declaracao, pasta / "chama")


def besouro(t, x, y, passo):
    """Um bug, literalmente."""
    for i, px in enumerate((-5, -1, 3)):
        for lado in (-1, 1):
            k = 1 if (i + passo) % 2 else 0
            for e in range(4): t.ponto(x + px + (k if e > 1 else 0) - (e == 3), y + 3 + e, LINHA) if lado > 0 else t.ponto(x + px + 1 - k, y + 4 + e * 0.6, LINHA)
    t.colar(capsula((x - 3, y), (x + 3, y), 5.4, 5, [cor("#5a1020"), cor("#c9203f"), cor("#ff7a86")]))
    t.colar(capsula((x + 8, y + 1), (x + 8, y + 1), 2.8, 2.8, [cor("#1c1626"), cor("#2c2438"), cor("#5b4c74")]))
    for dx, dy in ((-4, -2), (0, 1), (-3, 3), (3, -3)): t.ponto(x + dx, y + dy, LINHA); t.ponto(x + dx + 1, y + dy, LINHA)
    t.ponto(x + 9, y, cor("#9ff0ea"))
    for e in range(4): t.ponto(x + 9 + e, y - 2 - e, LINHA)


def rosa_gigante(t, cx, cy, giro):
    """O textao inteiro resumido em uma rosa. Cinco petalas por volta: girando 72 graus, repete."""
    c = [ROSA_VIVA[k] for k in "abcde"]
    for longe, meia, alto, tons_, g0 in ((23, 15, 11, (c[0], c[1], c[2], c[3]), 0), (16, 13, 10, (c[1], c[2], c[3], c[4]), 36), (9.5, 9.5, 8, (c[1], c[2], c[3], c[4]), 10), (4.5, 6, 5.5, (c[0], c[2], c[3], c[4]), 48)):
        for k in range(5):
            g = g0 + giro + k * 72
            mx, my = polar((cx, cy), g, longe)
            fx, fy = polar((0, 0), g, 1)                         # para fora
            peca = {}
            for y in range(int(my) - 18, int(my) + 19):
                for x in range(int(mx) - 18, int(mx) + 19):
                    n, l = (x - mx) * fx + (y - my) * fy, (x - mx) * -fy + (y - my) * fx
                    borda = alto * math.sqrt(max(0, 1 - (l / meia) ** 2)) + (1.4 if abs(l) < meia * 0.2 else 0) - 1.2 * (abs(l) < meia * 0.08)      # a borda tem uma pontinha
                    if abs(l) > meia or not -alto <= n <= borda: continue
                    perto = borda - n
                    peca[x, y] = tons_[3] if perto < 1.7 and l < meia * 0.5 else tons_[2] if perto < alto * 0.62 else tons_[1] if perto < alto * 1.15 else tons_[0]
            t.colar(peca, ROSA_VIVA["L"])
    for i in range(46):                                          # miolo enrolado
        x, y = polar((cx, cy), giro + i * 17, 0.6 + i * 0.075)
        t.ponto(x, y, c[4] if i % 23 < 9 else c[0])
