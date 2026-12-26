"""O boxe e o CSS do Vitor."""
import math

from PIL import Image

from alunos.base import ACO, ALT, BRANCO, CHAO, LARG, VERMELHO, capsula, cor, tons
from alunos.cabeca import luva
from alunos.pecas import RASTRO, RASTRO_PRATA, RASTRO_ROXO, anel, arco, brilho, impacto, juntar, risco, virar

# ---------------------------------------------------------------- Vitor: boxe e CSS
GUARDA = dict(quadril=(0, -35), tronco=9, cabeca=1, pe_perto=(-14, -3), pe_longe=(14, -3), mao_perto=(15, -56), mao_longe=(28, -64))
SOMBRA = tons("#0d0818", "#180f2c", "#2b1c4d")
SO_A_SOMBRA = dict(pele=SOMBRA, cor_cabelo=SOMBRA, camisa=SOMBRA, manga=SOMBRA, punho=SOMBRA, barra=None, estampa=None, calca=SOMBRA, tenis=SOMBRA, cadarco=SOMBRA, sola=SOMBRA, luvas=SOMBRA, faixa=SOMBRA,
                   logo=False, rosto=False, olhar=cor("#f3e9ff"), na_cabeca=None, no_peito=None, mochila=None)


def opacidade(im, quanto):
    """opacity do CSS: 1 aparece inteiro, 0 some."""
    im = im.copy()
    im.putalpha(im.getchannel("A").point(lambda a: round(a * quanto)))
    return im


def achatar(im, quanto):
    """A figura sobe do chao: 1 e a altura de sempre."""
    alto = max(1, round(CHAO * quanto))
    novo = Image.new("RGBA", im.size)
    novo.paste(im.crop((0, 0, LARG, CHAO)).resize((LARG, alto), Image.NEAREST), (0, CHAO - alto))
    return novo


def espera_vitor(d):
    """Postura de boxe: guarda alta e pulinhos na ponta dos pes."""
    quadros = []
    for i in range(8):
        a, b = math.sin(math.pi * i / 4), abs(math.sin(math.pi * i / 4))
        quadros.append(d(**{**GUARDA, "quadril": (a * 1.2, -34.4 - b * 2.6), "pe_perto": (-14 + a, -3 - max(0, b - 0.6) * 4), "pe_longe": (14 + a, -3 - max(0, b - 0.6) * 3), "pe_ang": (16 * b, 5 * b),
                            "mao_perto": (15 + a, -56 - b * 1.6), "mao_longe": (28 + a * 2.4, -64 + a * 2 - b)}, balanco=i))
    return quadros


def golpe_flex(d):
    """7 quadros, ativa no 3o: mostra os musculos dos dois bracos. Flex, como no display."""
    forca = dict(quadril=(0, -36), tronco=-3, cabeca=2, pe_perto=(-16, -3), pe_longe=(16, -3), cotovelo=(-1, 1), humor="riso")
    alto = dict(**forca, mao_perto=(-13, -77), mao_longe=(19, -78))
    baixo = dict(**forca, mao_perto=(-12, -73), mao_longe=(20, -74))
    luz = lambda r: juntar(brilho(-14, -92, r), brilho(23, -93, r))
    return [d(quadril=(-1, -34), tronco=12, cabeca=6, mao_perto=(16, -42), mao_longe=(21, -44), humor="bravo"),
            d(quadril=(0, -35), tronco=3, mao_perto=(-18, -58), mao_longe=(27, -60), cotovelo=(-1, 1), humor="bravo", balanco=1),
            d(**alto, balanco=2, efeito=luz(9)), d(**baixo, balanco=3, efeito=luz(6)), d(**alto, balanco=4, efeito=luz(8)), d(**baixo, balanco=5, efeito=luz(4)),
            d(**GUARDA, balanco=6)]


def solta_quadrado(d):
    """6 quadros, solta no 3o: joga os bracos para cima e o quadrado nasce."""
    alto = dict(quadril=(7, -38), tronco=5, cabeca=-6, pe_perto=(-14, -3), pe_longe=(20, -3), pe_ang=(18, 0), mao_perto=(28, -84), mao_longe=(33, -78), humor="grito")
    return [d(quadril=(-2, -32), tronco=14, cabeca=6, mao_perto=(-6, -36), mao_longe=(18, -40), humor="bravo"),
            d(quadril=(-3, -27), tronco=22, cabeca=8, mao_perto=(-10, -24), mao_longe=(16, -28), humor="bravo", balanco=1),
            d(**alto, balanco=2, efeito=juntar(arco(6, -56, 44, 120, 40, 8, RASTRO_ROXO), brilho(38, -92, 10))), d(**alto, balanco=3, efeito=brilho(39, -94, 6)),
            d(quadril=(4, -36), tronco=9, mao_perto=(24, -70), mao_longe=(32, -68), humor="bravo", balanco=4), d(**GUARDA, balanco=5)]


def centraliza_div(d):
    """9 quadros, puxa no 6o: junta forca embaixo e ergue os bracos, levando o outro junto."""
    def junta(k):
        return d(quadril=(-2, -29 + k % 2), tronco=17, cabeca=5, pe_perto=(-16, -3), pe_longe=(17, -3), mao_perto=(9, -33 - k % 2), mao_longe=(20, -35 + k % 2), humor="bravo", balanco=k,
                 troca=dict(afro=1 + k * 0.07), efeito=juntar(brilho(17, -41, 5 + k * 2), anel(30 - k * 5, -26, 3, RASTRO_ROXO, 1)))
    alto = dict(quadril=(1, -39), tronco=-5, cabeca=-8, pe_perto=(-11, -3), pe_longe=(13, -3), pe_ang=(16, 10), mao_perto=(-11, -88), mao_longe=(21, -89), humor="grito")
    return [junta(0), junta(1), junta(2), junta(3),
            d(quadril=(-1, -33), tronco=6, mao_perto=(-8, -56), mao_longe=(26, -58), humor="grito", balanco=4, troca=dict(afro=1.3)),
            d(**alto, balanco=5, troca=dict(afro=1.35), efeito=juntar(brilho(-12, -103, 10), brilho(24, -104, 10), arco(6, -56, 46, 150, 25, 8, RASTRO_ROXO))),
            d(**alto, balanco=6, troca=dict(afro=1.3), efeito=juntar(brilho(-12, -103, 6), brilho(24, -104, 6))),
            d(**{**alto, "quadril": (1, -37)}, balanco=7, troca=dict(afro=1.15)), d(**GUARDA, balanco=8)]


def forte_giro(d):
    """Spinning back kick, 7 quadros, acerta no 4o: gira de costas e chuta com o calcanhar."""
    b = dict(humor="bravo")
    costas = lambda **m: virar(d(olha_tras=True, **b, **m))
    vento = lambda r, m: juntar(anel(r, -44, 5, RASTRO_PRATA, m), anel(r * 0.8, -30, 3, RASTRO_PRATA, m))
    chute = dict(quadril=(-13, -40), tronco=42, cabeca=-26, pe_perto=(-48, -53), pe_longe=(-7, -3), pe_ang=(84, 0), mao_perto=(20, -58), mao_longe=(22, -66))
    return [d(quadril=(2, -33), tronco=16, cabeca=4, pe_longe=(18, -3), mao_perto=(20, -50), mao_longe=(22, -58), **b),
            costas(quadril=(-1, -35), tronco=6, pe_perto=(-9, -3), pe_longe=(8, -3), mao_perto=(12, -56), mao_longe=(20, -60), balanco=1, fundo=vento(34, -1), efeito=vento(34, 1)),
            costas(quadril=(-6, -38), tronco=24, cabeca=-14, pe_perto=(-14, -27), pe_longe=(-4, -3), pe_ang=(60, 0), mao_perto=(16, -56), mao_longe=(24, -62), balanco=2, fundo=vento(30, -1), efeito=vento(30, 1)),
            costas(**chute, balanco=3, efeito=juntar(risco(-40, -12, (-60, -50, -42), RASTRO_PRATA), impacto(-59, -54, 17, RASTRO))),
            costas(**chute, balanco=4, efeito=impacto(-60, -54, 10, RASTRO)),
            costas(quadril=(-7, -37), tronco=22, cabeca=-12, pe_perto=(-20, -25), pe_longe=(-4, -3), pe_ang=(50, 0), mao_perto=(16, -56), mao_longe=(24, -62), balanco=5),
            d(**GUARDA, balanco=6, **b)]


def especial_css(d):
    """Mr. Css, 20 quadros, acerta no 15o. Levanta os bracos, o cabelo cresce, flutua e some. Volta como uma sombra."""
    b = dict(humor="bravo")
    def ergue(sobe, afro, k, **m):
        return d(**{**dict(quadril=(0, -36 - sobe), tronco=-3, cabeca=-4, pe_perto=(-9 + min(sobe, 5) * 0.4, -3 - sobe), pe_longe=(9 - min(sobe, 5) * 0.4, -4 - sobe * 1.1), pe_ang=(min(sobe, 9) * 4, min(sobe, 9) * 3),
                        mao_perto=(-15, -82 - sobe), mao_longe=(20, -83 - sobe), balanco=k, humor="grito"), **m}, troca=dict(afro=afro))
    voa = lambda k: ergue(17 + math.sin(k) * 1.4, 1.95, k)
    def vulto(afro=1.6, **m):
        return d(**{**dict(quadril=(-1, -37), tronco=4, cabeca=6, pe_perto=(-9, -3), pe_longe=(10, -3), mao_perto=(-16, -78), mao_longe=(27, -76)), **m}, troca={**SO_A_SOMBRA, "afro": afro})
    assusta = dict(quadril=(2, -38), tronco=9, cabeca=7, pe_ang=(14, 0), mao_perto=(-13, -84), mao_longe=(31, -83))
    nada = Image.new("RGBA", (LARG, ALT))
    return [d(quadril=(0, -31), tronco=14, cabeca=8, mao_perto=(10, -34), mao_longe=(18, -38), **b),
            ergue(0, 1.1, 1), ergue(3, 1.3, 2), ergue(8, 1.55, 3), ergue(13, 1.8, 4), voa(0), voa(1.6), voa(3.2),
            opacidade(voa(4), 0.66), opacidade(voa(4.6), 0.3), nada,
            opacidade(achatar(vulto(1.2), 0.3), 0.8), achatar(vulto(1.4), 0.65), vulto(), vulto(1.7, **assusta), vulto(1.7, **assusta, balanco=1), vulto(1.6, **assusta, balanco=2),
            ergue(0, 1.35, 1, mao_perto=(20, -70), mao_longe=(29, -70), humor="riso"), d(**GUARDA, humor="riso", troca=dict(afro=1.15)), d(**GUARDA, humor="riso", balanco=1)]


def notebook(t, P):
    """Aberto no colo, com a tela virada para quem digita."""
    t.colar(capsula(P((5, -19)), P((21, -20)), 1.4, 1.4, ACO))
    tampa = {}
    for i in range(17):
        for k in range(3): tampa[round(P((21 + i * 0.42 + k, 0))[0]), round(P((0, -21 - i))[1])] = ACO[2] if k == 2 else ACO[1] if k else cor("#8fe8ff")
    t.colar(tampa)
    for x, y in ((25, -29), (26, -29), (25, -30), (26, -30)): t.ponto(*P((x + 1, y)), ACO[0])
    for i in range(18):                                          # luz da tela, so onde nao tem nada
        for x in range(12 - i // 4, 21 + i // 3):
            q = tuple(round(n) for n in P((x, -21 - i)))
            if not t.px[q][3]: t.px[q] = (170, 240, 255, 40 + (x - 8) * 7)


def vitoria_vitor(d):
    """Senta no chao com o notebook no colo, digitando no ritmo. As setas de tras quem desenha e o jogo."""
    quadros = []
    for i in range(8):
        s, bate = math.sin(math.pi * i / 2), i % 2
        def cena(t, P, atras):
            if atras: return notebook(t, P)
            for x in (-31, -20): luva(t, P((x, -4)), 90 if x < -25 else 78, VERMELHO, BRANCO)
        quadros.append(d(quadril=(-8, -9.5), tronco=5, cabeca=9 + s * 3, pe_perto=(27, -5), pe_longe=(20, -4), pe_ang=(-72, -50), mao_perto=(9, -21 - bate * 2), mao_longe=(14, -21 - (1 - bate) * 2),
                         humor="riso" if i in (3, 7) else "normal", troca=dict(luvas=None), efeito=cena, balanco=i))
    return quadros
