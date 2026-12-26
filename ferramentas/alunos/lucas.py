"""As seringas, o sumico e o gigachad do Lucas."""
import math

from PIL import Image

from alunos.base import ACO, ALT, BRANCO, LARG, LINHA, PELES, VERMELHO, capsula, cor, polar
from alunos.corpo import desenhar
from alunos.golpes import carga, defesa_bracos
from alunos.movimentos import personagem
from alunos.pecas import RASTRO, RASTRO_PRATA, aura, brilho, frente, impacto, juntar, poeira, risco
from alunos.vitor import opacidade

# ---------------------------------------------------------------- Lucas: binlada, seringa e gigachad
CAVEIRA = """r.rr.rr.r.r
rr.r.r.rr.r
...........
..olloor...
.olloooro..
.oooooorr..
.r..or..r..
.r..or..r..
.orr.oorr..
..ooooor...
..o.o.r....
..r.o.r....""".split()
ESTAMPA = [cor("#e8552c"), cor("#ffa24a")]
RASTRO_BINLADA = [cor("#8f1420"), cor("#ff4b3e"), cor("#ffe3d6")]
CESIO = [cor("#1c7a2c"), cor("#4fe05a"), cor("#d8ffc8")]
ANATOMICA = dict(quadril=(0, -37), tronco=0, cabeca=0, pe_perto=(-7, -3), pe_longe=(7, -3), mao_perto=(-17, -35), mao_longe=(16, -35))


def caveira(t, local):
    """A estampa do moletom: o nome da banda em vermelho e a caveira laranja embaixo."""
    for i, linha in enumerate(CAVEIRA):
        for j, c in enumerate(linha):
            if c != ".": t.ponto(*local(20 - i, j - 2.6), {"r": VERMELHO[1], "o": ESTAMPA[0], "l": ESTAMPA[1]}[c])


def oculos_na_mao(ang):
    def item(t, m, v):
        a, b = polar(m, ang, 5), polar(m, ang, 12)
        for o in (a, b):
            for g in range(0, 360, 30): t.ponto(*polar(o, g, 3), LINHA)
            t.ponto(o[0] - 1, o[1] - 1, BRANCO[2])
    return item


def espera_lucas(d, chad=False):
    """Posicao anatomica: em pe, reto, bracos ao lado do corpo e as palmas para a frente. O chad faz o mesmo de peito estufado."""
    s = lambda i: math.sin(math.pi * i / 4)
    if chad: return [d(**{**ANATOMICA, "quadril": (0, -37.4 + s(i) * 0.8), "tronco": -5, "cabeca": -2, "pe_perto": (-10, -3), "pe_longe": (10, -3), "mao_perto": (-18, -37 + s(i)), "mao_longe": (17, -37 + s(i))}, cotovelo=(1, -1), balanco=i) for i in range(8)]
    return [d(**{**ANATOMICA, "quadril": (0, -37 + s(i) * 0.7), "mao_perto": (-17, -35 + s(i)), "mao_longe": (16, -35 + s(i))}, balanco=i) for i in range(8)]


def injecao(t, m, pele):
    """Uma seringa na mao fechada, com a agulha para a frente."""
    x, y = m
    t.colar(capsula((x - 7, y), (x, y), 0.8, 0.8, ACO))
    t.colar(capsula((x - 7, y - 2), (x - 7, y + 2), 0.9, 0.9, ACO))
    for k in range(9): t.ponto(x + 12 + k, y, ACO[2 if k % 3 else 1])
    t.colar(capsula((x + 3, y), (x + 11, y), 2.5, 2.5, BRANCO))
    t.colar(capsula((x + 5, y), (x + 10.5, y), 1.6, 1.6, CESIO), None)
    t.colar(capsula(m, m, 3.6, 3.4, pele))


def punhos(lista, rastro):
    """As seringas que ficaram para tras: de tao rapido, parece que ele tem varios bracos."""
    def efeito(t, P):
        for x, y, comp in lista:
            m = P((x, y))
            for k in (-2, 0, 2):
                for i in range(comp): t.ponto(m[0] - comp + i, m[1] + k, rastro[min(2, i * 3 // comp)])
            injecao(t, m, PELES["morena"])
    return frente(efeito)


def golpe_rajada(d, r=RASTRO_BINLADA):
    """Rajada de binlada: oito injecoes sem parar, uma por quadro, com uma seringa em cada mao. 12 quadros, acerta do 3o ao 10o."""
    b = dict(humor="grito")
    na_mao = lambda x, y: frente(lambda t, P: injecao(t, P((x, y)), PELES["morena"]))
    segura = lambda t, m, v: injecao(t, m, v["pele"])
    alturas = (-72, -52, -64, -78, -46, -68, -56, -74)
    quadros = [d(quadril=(-3, -34), tronco=-4, mao_perto=(-9, -50), mao_longe=(12, -50), item=segura, humor="bravo"),
               d(quadril=(-5, -32), tronco=-8, mao_perto=(-16, -52), mao_longe=(6, -54), balanco=1, fundo=aura(46, r), item=segura, efeito=na_mao(6, -54), humor="bravo")]
    for i, y in enumerate(alturas):
        soca = dict(mao_perto=(36, y), mao_longe=(12, -56)) if i % 2 == 0 else dict(mao_perto=(6, -54), mao_longe=(37, y))
        resto = [(31 - k * 4, alturas[(i + 2 + k * 2) % 8] + k, 9 - k) for k in range(3)]
        quadros.append(d(quadril=(8 + i % 2, -33), tronco=16 + i % 2 * 3, pe_perto=(-20, -3), pe_longe=(24, -3), balanco=i + 2, **soca,
                         item=segura, efeito=juntar(punhos(resto, r), na_mao(36 + i % 2, y), impacto(58, y, 13 if i == 7 else 8, r)), **b))
    return quadros + [d(quadril=(5, -34), tronco=12, pe_perto=(-16, -3), pe_longe=(18, -3), mao_perto=(28, -56), mao_longe=(16, -54), balanco=10, item=segura, humor="bravo"),
                      d(quadril=(1, -36), tronco=4, mao_perto=(10, -46), mao_longe=(18, -48), balanco=11, humor="bravo")]


def forte_te_peguei(d):
    """Te peguei!!: salto longo para cima, some, e aparece nas costas do outro ja com o soco armado. 9 quadros, acerta no 7o.
    Quem leva ele para as costas do outro e o jogo (golpe com surge, em lutador.js). No 5o quadro nao tem ninguem."""
    b, p = dict(humor="bravo"), RASTRO_PRATA
    soco = dict(quadril=(11, -33), tronco=26, pe_perto=(-20, -3), pe_longe=(27, -3), pe_ang=(14, 0), mao_perto=(47, -60), mao_longe=(-3, -52), humor="grito")
    return [d(quadril=(-2, -29), tronco=14, mao_perto=(-12, -36), mao_longe=(16, -36), **b),
            d(quadril=(-3, -21), tronco=24, cabeca=-8, pe_perto=(-14, -3), pe_longe=(12, -3), mao_perto=(-24, -30), mao_longe=(4, -28), balanco=1, efeito=poeira(0, 5), **b),
            d(quadril=(0, -46), tronco=2, cabeca=-10, pe_perto=(-6, -8), pe_longe=(4, -12), pe_ang=(60, 60), mao_perto=(8, -100), mao_longe=(-6, -38), balanco=2, efeito=risco(-14, 12, (-2, 2, 6), p), **b),
            opacidade(d(quadril=(0, -48), tronco=0, cabeca=-10, pe_perto=(-4, -10), pe_longe=(3, -13), pe_ang=(70, 70), mao_perto=(4, -102), mao_longe=(-6, -40), balanco=3, efeito=brilho(0, -60, 16, p), **b), 0.5),
            Image.new("RGBA", (LARG, ALT)),
            d(quadril=(-4, -32), tronco=2, pe_perto=(-17, -3), pe_longe=(14, -3), mao_perto=(-22, -54), mao_longe=(20, -58), balanco=5, humor="riso", efeito=brilho(-24, -58, 9, p)),
            d(**soco, balanco=6, efeito=juntar(risco(-20, 36, (-70, -58, -48), RASTRO), impacto(58, -60, 18, RASTRO))),
            d(**soco, balanco=7, efeito=impacto(58, -60, 11, RASTRO)),
            d(quadril=(3, -35), tronco=10, pe_longe=(17, -3), mao_perto=(20, -50), mao_longe=(14, -52), balanco=8, **b)]


def seringa(ang, cheia=1.0, tam=1.0):
    """Seringa gigante com o liquido verde do cesio. cheia = quanto ainda falta injetar."""
    def item(t, m, v):
        P = lambda k, lado=0: polar(polar(m, ang, k * tam), ang + 90, lado * tam)
        t.colar(capsula(P(-13 * cheia - 3), P(0), 1, 1, ACO))                                      # embolo
        t.colar(capsula(P(-13 * cheia - 4, -4), P(-13 * cheia - 4, 4), 1.4, 1.4, ACO))
        t.colar(capsula(P(0, -5.4), P(0, 5.4), 1.3, 1.3, ACO))
        for k in range(36): t.ponto(*P(21 + k / 3), ACO[2 if k % 3 else 1])                        # agulha
        t.colar(capsula(P(2), P(19), 4.4 * tam, 4.4 * tam, BRANCO))
        if cheia > 0.08: t.colar(capsula(P(19 - 16 * cheia), P(19), 3.3 * tam, 3.3 * tam, CESIO), None)
        for k in (6, 10, 14): t.ponto(*P(k, 3), LINHA); t.ponto(*P(k, 2), LINHA)
        t.colar(capsula(m, m, 2.9, 2.9, v["pele"]))
    return item


def especial_seringa(d):
    """Seringa cesio 137: tira do bolso, ergue brilhando, enfia no outro, aperta ate o fim e ri. 15 quadros, acerta no 8o."""
    b = dict(humor="bravo")
    r = CESIO
    firme = dict(quadril=(10, -32), tronco=22, pe_perto=(-20, -3), pe_longe=(27, -3), pe_ang=(14, 0), mao_perto=(40, -54), mao_longe=(24, -58))
    alto = dict(quadril=(0, -36), tronco=-4, cabeca=-6, mao_perto=(14, -84), mao_longe=(20, -52), humor="riso")
    return carga(d, r, mao_perto=(-6, -36), mao_longe=(18, -46)) + [
        d(quadril=(-1, -35), tronco=8, cabeca=12, mao_perto=(-6, -33), mao_longe=(20, -46), balanco=2, **b),                # a mao no bolso
        d(quadril=(-1, -36), tronco=2, cabeca=6, mao_perto=(8, -50), mao_longe=(20, -46), item=seringa(40), balanco=3, **b),
        d(**alto, item=seringa(20), balanco=4, fundo=aura(50, r, 7), efeito=brilho(24, -108, 9, r)),
        d(**alto, item=seringa(20), balanco=5, fundo=aura(56, r, 17), efeito=brilho(24, -108, 13, r)),
        d(quadril=(-6, -33), tronco=-10, pe_perto=(-18, -3), pe_longe=(16, -3), mao_perto=(-16, -58), mao_longe=(24, -60), item=seringa(84), balanco=6, **b),
        d(**firme, item=seringa(92), balanco=7, humor="grito", efeito=juntar(risco(-24, 26, (-66, -56, -46), r), impacto(72, -53, 14, r))),
        d(**firme, item=seringa(92, 0.7), balanco=8, humor="grito", efeito=impacto(72, -53, 10, r)),
        d(**firme, item=seringa(92, 0.35), balanco=9, humor="riso", efeito=impacto(72, -53, 13, r)),
        d(**firme, item=seringa(92, 0), balanco=10, humor="riso", efeito=impacto(72, -53, 17, r)),
        d(quadril=(2, -35), tronco=4, mao_perto=(20, -50), mao_longe=(22, -50), item=seringa(60, 0), balanco=11, humor="riso"),
        d(quadril=(-1, -37), tronco=-8, cabeca=-6, mao_perto=(-8, -40), mao_longe=(36, -64), item=seringa(150, 0), balanco=12, humor="riso"),      # aponta e ri
        d(quadril=(-1, -36), tronco=-5, cabeca=-2, mao_perto=(-8, -40), mao_longe=(37, -63), item=seringa(150, 0), balanco=13, humor="riso"),
        d(quadril=(0, -37), tronco=2, mao_perto=(-6, -38), mao_longe=(22, -48), balanco=14)]


def rebolado(d):
    """Vitoria: rebola lentinho, com as maos para cima, de um lado para o outro. 8 quadros."""
    quadros = []
    for i in range(8):
        s, c = math.sin(math.pi * i / 4), math.cos(math.pi * i / 4)
        quadros.append(d(quadril=(s * 6, -34.5 + abs(s) * 1.5), tronco=-s * 11, cabeca=s * 7, pe_perto=(-10, -3), pe_longe=(10, -3), mao_perto=(-13 + s * 3, -74 + c * 4), mao_longe=(18 + s * 3, -76 - c * 4), cotovelo=(-1, 1), humor="riso", balanco=i))
    return quadros


def passinho_triste(d):
    """Depois de cair, senta, levanta e danca o passinho do sabor chorando. 11 quadros a mais na derrota; os 8 ultimos se repetem."""
    t = dict(humor="triste")
    quadros = [d(quadril=(-10, -9), tronco=-40, cabeca=-24, pe_perto=(24, -4), pe_longe=(27, -5), pe_ang=(-30, -30), mao_perto=(-38, -8), mao_longe=(-20, -10), humor="dor"),
               d(quadril=(-7, -17), tronco=22, cabeca=16, pe_perto=(-13, -3), pe_longe=(13, -3), mao_perto=(6, -12), mao_longe=(18, -18), balanco=1, **t),
               d(quadril=(0, -36), tronco=6, cabeca=12, pe_perto=(-6, -3), pe_longe=(7, -3), mao_perto=(-6, -33), mao_longe=(14, -33), balanco=2, **t)]
    for i in range(8):                                           # um pe cruza na frente e volta, e os bracos remam para o lado contrario
        k, lado = i % 4, 1 if i < 4 else -1
        abre = (0, 0.6, 1, 0.5)[k]
        frente_, tras = (7 + 13 * abre, -3 - (k == 1) * 7), (-7 - 4 * abre, -3)
        pes = dict(pe_perto=tras, pe_longe=frente_) if lado > 0 else dict(pe_perto=(-7 - 13 * abre, -3 - (k == 1) * 7), pe_longe=(7 + 4 * abre, -3))
        quadros.append(d(quadril=(-lado * abre * 4, -35 + (k in (1, 3)) * -1.5 + (k == 2) * 2), tronco=lado * abre * 9, cabeca=6 - lado * abre * 5, **pes,
                         mao_perto=(-6 - lado * abre * 17, -46 - abre * (7 if lado > 0 else -4)), mao_longe=(16 - lado * abre * 15, -48 - abre * (-4 if lado > 0 else 9)), balanco=i + 3, **t))
    return quadros


def transformacao(d):
    """Com 25% de vida: segura os oculos, tira, joga fora e estufa o peito. 10 quadros."""
    sem = dict(troca=dict(oculos=None))
    chad = dict(troca=dict(oculos=None, chad=True, largo=2.6), humor="chad")
    r = [cor("#c98a1e"), cor("#ffd75e"), cor("#fff8dc")]
    estufa = dict(quadril=(0, -37.5), tronco=-9, cabeca=-5, pe_perto=(-11, -3), pe_longe=(11, -3), cotovelo=(1, -1))
    return [d(quadril=(0, -36), tronco=6, cabeca=12, mao_perto=(-10, -34), mao_longe=(14, -36), humor="dor"),
            d(quadril=(0, -36), tronco=6, cabeca=10, mao_perto=(21, -68), mao_longe=(14, -36), balanco=1),
            d(quadril=(0, -36), tronco=4, cabeca=8, mao_perto=(24, -67), mao_longe=(14, -36), balanco=2),
            d(quadril=(0, -36.5), tronco=2, cabeca=4, mao_perto=(28, -58), mao_longe=(14, -36), item=oculos_na_mao(80), balanco=3, **sem),
            d(quadril=(0, -37), tronco=0, cabeca=0, mao_perto=(-24, -62), mao_longe=(14, -36), item=oculos_na_mao(-60), balanco=4, **sem),
            d(**estufa, mao_perto=(-18, -36), mao_longe=(17, -36), balanco=5, fundo=aura(46, r), **chad),
            d(**{**estufa, "tronco": -12}, mao_perto=(-20, -38), mao_longe=(18, -38), balanco=6, fundo=aura(54, r, 10), efeito=brilho(22, -92, 9, r), **chad),
            d(**{**estufa, "tronco": -12}, mao_perto=(-20, -38), mao_longe=(18, -38), balanco=7, fundo=aura(60, r, 4), efeito=brilho(22, -92, 13, r), **chad),
            d(**{**estufa, "tronco": -10}, mao_perto=(-19, -37), mao_longe=(18, -37), balanco=8, fundo=aura(54, r, 14), efeito=brilho(22, -92, 8, r), **chad),
            d(**{**estufa, "tronco": -6}, mao_perto=(-18, -37), mao_longe=(17, -37), balanco=9, **chad)]


def mogador(v, pasta):
    """Os dois modos do Lucas: o de sempre e, dentro de chad/, sem oculos, de rosto gigachad e peito estufado."""
    corpo = {**{k: x for k, x in v.items() if k != "folhas"}, "golpe": golpe_rajada, "forte": forte_te_peguei, "especial": especial_seringa, "defesa": defesa_bracos, "vitoria": rebolado, "depois_de_cair": passinho_triste}
    personagem({**corpo, "parado": espera_lucas, "extras": {"transformar": transformacao}}, pasta)
    serio = lambda v, **m: desenhar(v, **{**m, "humor": "chad" if m.get("humor") in ("normal", "bravo", "riso") else m.get("humor", "chad")})
    personagem({**corpo, "oculos": None, "chad": True, "largo": 2.6, "pinta": serio, "parado": lambda d: espera_lucas(d, True)}, pasta / "chad")
