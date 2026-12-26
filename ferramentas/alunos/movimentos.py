"""Os movimentos iguais para todos e a folha de cada acao: personagem() salva todas as imagens de alguem."""
import math

from PIL import Image

from alunos.base import ALT, LARG
from alunos.corpo import desenhar
from alunos.pecas import RASTRO, arco, impacto, juntar, poeira, risco


def tira(quadros, destino):
    im = Image.new("RGBA", (LARG * len(quadros), ALT))
    for i, q in enumerate(quadros):
        im.paste(q, (i * LARG, 0))
    im.save(destino, optimize=True)


def branquear(im):
    im = im.copy()
    px = im.load()
    for y in range(ALT):
        for x in range(LARG):
            if px[x, y][3]: px[x, y] = (255, 255, 255, 255)
    return im


# ---------------------------------------------------------------- iguais para todos
def soco_comum(d):
    """4 quadros, acerta no 2o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(7, -35), tronco=15, pe_perto=(-16, -3), pe_longe=(21, -3), mao_perto=(43, -67), mao_longe=(4, -56))
    return [d(quadril=(-2, -35), tronco=-2, mao_perto=(-8, -56), mao_longe=(24, -62), **b),
            d(**bate, balanco=1, efeito=impacto(52, -67, 10, RASTRO), **b), d(**bate, balanco=2, **b),
            d(quadril=(2, -36), tronco=8, mao_perto=(18, -54), balanco=3, **b)]


def chute_comum(d):
    """5 quadros, acerta no 3o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(6, -38), tronco=-20, pe_perto=(43, -40), pe_longe=(1, -3), pe_ang=(-32, 0), mao_perto=(-18, -50), mao_longe=(14, -64))
    return [d(quadril=(0, -37), tronco=-6, pe_perto=(12, -20), pe_longe=(3, -3), pe_ang=(25, 0), mao_perto=(-4, -56), mao_longe=(20, -62), **b),
            d(quadril=(2, -38), tronco=-14, pe_perto=(18, -32), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(-12, -54), mao_longe=(18, -64), balanco=1, **b),
            d(**bate, balanco=2, efeito=juntar(risco(14, 40, (-46, -34), RASTRO), impacto(55, -42, 11, RASTRO)), **b), d(**bate, balanco=3, **b),
            d(quadril=(2, -37), tronco=-6, pe_perto=(16, -20), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(0, -54), mao_longe=(20, -62), balanco=4, **b)]


ABAIXADO = dict(quadril=(-4, -15), tronco=15, cabeca=6, pe_perto=(-15, -3), pe_longe=(16, -3), mao_perto=(13, -27), mao_longe=(24, -40), humor="bravo")


def abaixar(d):
    return [d(**{**ABAIXADO, "quadril": (-4, -15 + i)}, balanco=i * 2) for i in range(2)]


def rasteira(d):
    """5 quadros, acerta no 3o."""
    bate = dict(quadril=(-2, -13), tronco=-24, cabeca=4, pe_perto=(39, -4), pe_longe=(10, -3), pe_ang=(-8, 0), mao_perto=(-28, -6), mao_longe=(12, -40), humor="bravo")
    return [d(**ABAIXADO), d(**{**ABAIXADO, "tronco": -6, "pe_perto": (8, -5), "mao_perto": (-18, -14)}, balanco=1),
            d(**bate, balanco=2, efeito=juntar(risco(6, 36, (-14, -9), RASTRO), impacto(50, -7, 10, RASTRO), poeira(38, 4))), d(**bate, balanco=3, efeito=poeira(42, 5)),
            d(**{**ABAIXADO, "tronco": 4, "pe_perto": (2, -4)}, balanco=4)]


def voadora(d):
    """Golpe no ar. 4 quadros: encolhe, chuta no 2o, segura o chute ate cair e, no 4o, amortece no chao."""
    b = dict(humor="bravo")
    estica = dict(quadril=(4, -45), tronco=-24, cabeca=-2, pe_perto=(45, -31), pe_longe=(4, -25), pe_ang=(-14, 34), mao_perto=(-21, -63), mao_longe=(13, -78))
    return [d(quadril=(0, -43), tronco=4, pe_perto=(12, -27), pe_longe=(9, -18), pe_ang=(8, 22), mao_perto=(-8, -60), mao_longe=(22, -66), **b),
            d(**estica, balanco=1, efeito=juntar(risco(-40, -10, (-56, -44, -30), RASTRO), impacto(55, -32, 12, RASTRO)), **b),
            d(**{**estica, "mao_longe": (12, -80)}, balanco=2, efeito=risco(-36, -14, (-52, -36), RASTRO), **b),
            d(quadril=(-1, -26), tronco=20, cabeca=2, pe_perto=(-14, -3), pe_longe=(17, -3), mao_perto=(-9, -33), mao_longe=(23, -37), balanco=3, efeito=poeira(2, 4), **b)]


def agarrar(d):
    """Agarrao. 6 quadros: abre os bracos, pega no 2o, segura pela roupa, ergue em cima da cabeca, joga e se recompoe.
    Quem esta sendo jogado e colocado no lugar pelo jogo (js/luta/agarrao.js)."""
    b = dict(humor="bravo")
    firme = dict(pe_perto=(-17, -3), pe_longe=(20, -3))
    return [d(quadril=(-3, -33), tronco=6, pe_perto=(-16, -3), pe_longe=(15, -3), mao_perto=(-7, -58), mao_longe=(26, -70), **b),
            d(**firme, quadril=(8, -33), tronco=20, mao_perto=(43, -58), mao_longe=(41, -68), balanco=1, efeito=risco(-48, -18, (-70, -54, -38), RASTRO), **b),
            d(**firme, quadril=(4, -33), tronco=8, mao_perto=(31, -59), mao_longe=(33, -66), balanco=2, **b),
            d(quadril=(0, -36), tronco=-5, cabeca=-6, pe_perto=(-15, -3), pe_longe=(14, -3), mao_perto=(-12, -90), mao_longe=(18, -91), balanco=3, humor="grito"),
            d(**firme, quadril=(9, -32), tronco=29, cabeca=8, mao_perto=(43, -52), mao_longe=(40, -60), balanco=4, efeito=juntar(arco(4, -52, 58, 10, 78, 8, RASTRO), poeira(-14, 4)), humor="grito"),
            d(quadril=(2, -35), tronco=10, pe_longe=(17, -3), mao_perto=(20, -46), mao_longe=(25, -56), balanco=5, **b)]


def provocar(d):
    """Provocacao: mao na cintura e a outra chamando o adversario, duas vezes. 6 quadros."""
    base = dict(quadril=(-2, -37), tronco=-6, cabeca=2, pe_perto=(-10, -3), pe_longe=(12, -3), mao_perto=(-10, -42), humor="riso")
    chama = lambda k, x, y, i: d(**{**base, "cabeca": 2 + k}, mao_longe=(x, y), balanco=i)
    return [chama(0, 24, -54, 0), chama(1, 41, -60, 1), chama(6, 23, -80, 2), chama(1, 41, -61, 3), chama(6, 22, -81, 4), chama(1, 25, -56, 5)]


def personagem(v, pasta):
    """Gera as 17 folhas de animacao de um aluno."""
    pasta.mkdir(parents=True, exist_ok=True)
    if v.get("folhas"): return v["folhas"](v, pasta)            # nao e um corpo em pe: desenha tudo do seu jeito
    pinta = v.get("pinta", desenhar)                             # quem tem aura pinta o corpo de outro jeito
    d = lambda **m: pinta(v, **{"humor": v.get("humor", "normal"), **m})
    segura = v.get("segura") or (lambda acao, m: m)              # quem nunca larga a arma: muda a pose para ela caber na mao
    livre = d
    com = lambda acao: lambda **m: livre(**segura(acao, m))
    volta = 2 * math.pi
    s = lambda i, n=8: math.sin(volta * i / n)
    if v.get("vitoria"): tira(v["vitoria"](d), pasta / "vitoria.png")
    tira(v["parado"](d) if v.get("parado") else [d(quadril=(0, -36.6 + s(i) * 1.1), mao_perto=(11, -42 + s(i) * 1.5), mao_longe=(27, -61 + s(i) * 1.5),
            balanco=volta * i / 8) for i in range(8)], pasta / "parado.png")

    correr = []
    for i in range(8):
        f = volta * i / 8
        pe = lambda g: (2 + 21 * math.cos(g), -3 - max(0, -math.sin(g)) * 14)
        ang = lambda g: 38 * max(0, -math.sin(g)) * (1 if math.cos(g) < 0.3 else -0.4)
        correr.append(com("correr")(quadril=(0, -37 - abs(math.sin(f)) * 2.4), tronco=15, cabeca=6, pe_perto=pe(f), pe_longe=pe(f + math.pi),
                        pe_ang=(ang(f), ang(f + math.pi)), mao_perto=(8 - 19 * math.cos(f), -46 - 5 * math.sin(f)),
                        mao_longe=(13 + 17 * math.cos(f), -48 + 5 * math.sin(f)), balanco=f * 2))
    tira(correr, pasta / "correr.png")

    tira([com("pular")(quadril=(0, -41), tronco=10, pe_perto=(-12, -14), pe_longe=(15, -22 + i), pe_ang=(35, 10), mao_perto=(18, -72 + i),
            mao_longe=(26, -78 + i), balanco=i * 2) for i in range(2)], pasta / "pular.png")
    tira([com("cair")(quadril=(0, -41), tronco=2, pe_perto=(-12, -6), pe_longe=(11, -9), pe_ang=(20, 15), mao_perto=(-18, -70 + i),
            mao_longe=(26, -72 - i), balanco=i * 2 + 1) for i in range(2)], pasta / "cair.png")
    for chave, arquivo in (("golpe", "atacar"), ("forte", "forte"), ("especial", "especial"), ("defesa", "defender")):
        tira(v[chave](d), pasta / f"{arquivo}.png")
    for arquivo, poses in v.get("extras", {}).items(): tira(poses(d), pasta / f"{arquivo}.png")      # folhas que so esta pessoa tem
    for arquivo, poses in (("soco", v.get("soco", soco_comum)), ("chute", chute_comum), ("abaixar", abaixar), ("rasteira", rasteira),
                           ("voadora", voadora), ("agarrar", agarrar), ("provocar", provocar)):
        tira(poses(com(arquivo)), pasta / f"{arquivo}.png")

    d = com("queda")
    dor = dict(quadril=(-4, -36), tronco=-15, cabeca=-22, mao_perto=(2, -46), mao_longe=(16, -50), humor="dor")
    tira([d(quadril=(-2, -36), tronco=-6, cabeca=-8, humor="dor"), branquear(d(**dor)), d(**dor, balanco=1),
          d(quadril=(-2, -36), tronco=-4, cabeca=-5, humor="dor", balanco=2)], pasta / "dano.png")
    tira([d(**dor),
          d(quadril=(-8, -31), tronco=-30, cabeca=-38, mao_perto=(-14, -58), mao_longe=(10, -60), humor="dor"),
          d(quadril=(-11, -22), tronco=-52, cabeca=-58, pe_perto=(4, -3), pe_longe=(20, -6), mao_perto=(-34, -46), mao_longe=(-6, -52), humor="dor"),
          d(quadril=(-10, -12), tronco=-74, cabeca=-78, pe_perto=(18, -6), pe_longe=(24, -12), mao_perto=(-46, -28), mao_longe=(-20, -32), humor="dor"),
          d(quadril=(-8, -9), tronco=-85, cabeca=-86, pe_perto=(26, -4), pe_longe=(28, -7), pe_ang=(-40, -40), mao_perto=(-46, -5), mao_longe=(-14, -5), humor="dor"),
          d(quadril=(-8, -9), tronco=-86, cabeca=-88, pe_perto=(26, -4), pe_longe=(28, -6), pe_ang=(-45, -45), mao_perto=(-48, -4), mao_longe=(-12, -4), humor="dor"),
          *(v["depois_de_cair"](d) if v.get("depois_de_cair") else [])],
         pasta / "derrota.png")
