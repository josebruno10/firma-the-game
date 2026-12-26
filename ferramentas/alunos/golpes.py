"""Golpes que servem para qualquer pessoa. Cada um devolve a lista de poses, um quadro por vez."""
from alunos.base import AZUL, BRANCO, LARANJA, ROXO, VERDE
from alunos.pecas import (
    RASTRO, RASTRO_AGUA, RASTRO_ROXO, anel, arco, aura, garrafa, impacto, jato, juntar, livro, livros_no_ar, mochila_na_mao, poeira, risco,
    virar
)

# ---------------------------------------------------------------- golpes: 6 quadros, acerta no 3o ou 4o
def golpe_mochila(d):
    b = dict(humor="bravo", costas=False)
    return [d(quadril=(-4, -36), tronco=-6, mao_perto=(-20, -66), mao_longe=(18, -62), item=mochila_na_mao(-60), **b),
            d(quadril=(-7, -35), tronco=-14, mao_perto=(-20, -84), mao_longe=(12, -66), item=mochila_na_mao(-25), balanco=1, **b),
            d(quadril=(4, -35), tronco=10, pe_perto=(-18, -3), pe_longe=(22, -3), mao_perto=(20, -88), mao_longe=(4, -52), item=mochila_na_mao(35), balanco=2,
              efeito=arco(0, -52, 58, -30, 50, 9, RASTRO), **b),
            d(quadril=(12, -33), tronco=26, pe_perto=(-18, -3), pe_longe=(28, -3), mao_perto=(47, -50), mao_longe=(0, -46), item=mochila_na_mao(100), balanco=3,
              efeito=juntar(arco(4, -52, 72, 10, 112, 10, RASTRO)), **b),
            d(quadril=(12, -32), tronco=30, pe_perto=(-18, -3), pe_longe=(28, -3), mao_perto=(42, -34), mao_longe=(0, -44), item=mochila_na_mao(130), balanco=4, **b),
            d(quadril=(4, -36), tronco=12, pe_longe=(18, -3), mao_perto=(22, -40), item=mochila_na_mao(170), balanco=5, **b)]


def golpe_chute(d):
    b = dict(humor="bravo")
    return [d(quadril=(-2, -36), tronco=-4, pe_longe=(8, -3), mao_perto=(10, -58), mao_longe=(20, -62), **b),
            d(quadril=(0, -37), tronco=-12, pe_perto=(14, -26), pe_longe=(4, -3), pe_ang=(20, 0), mao_perto=(-8, -56), mao_longe=(18, -62), balanco=1, **b),
            d(quadril=(6, -38), tronco=-28, pe_perto=(42, -56), pe_longe=(2, -3), pe_ang=(-55, 0), mao_perto=(-20, -52), mao_longe=(10, -66), balanco=2,
              efeito=juntar(arco(6, -40, 50, 150, 66, 9, RASTRO), impacto(54, -64, 12, RASTRO)), **b),
            d(quadril=(6, -38), tronco=-30, pe_perto=(41, -60), pe_longe=(2, -3), pe_ang=(-60, 0), mao_perto=(-22, -50), mao_longe=(8, -66), balanco=3,
              efeito=impacto(53, -68, 8, RASTRO), **b),
            d(quadril=(2, -37), tronco=-14, pe_perto=(20, -30), pe_longe=(2, -3), pe_ang=(10, 0), mao_perto=(-6, -54), mao_longe=(18, -62), balanco=4, **b),
            d(balanco=5, **b)]


def golpe_com(item, rastro):
    """Golpe rapido com um objeto na mao: item(angulo) desenha o objeto."""
    def golpe(d):
        b = dict(humor="bravo")
        return [d(quadril=(-3, -36), tronco=0, mao_perto=(-10, -52), mao_longe=(22, -60), item=item(-40), **b),
                d(quadril=(-6, -35), tronco=-10, mao_perto=(-22, -62), mao_longe=(22, -62), item=item(-60), balanco=1, **b),
                d(quadril=(10, -34), tronco=20, pe_perto=(-18, -3), pe_longe=(26, -3), mao_perto=(45, -64), mao_longe=(2, -50), item=item(90), balanco=2,
                  efeito=juntar(arco(6, -54, 60, -35, 88, 10, rastro), impacto(64, -64, 9, rastro)), **b),
                d(quadril=(11, -34), tronco=22, pe_perto=(-18, -3), pe_longe=(27, -3), mao_perto=(46, -60), mao_longe=(2, -48), item=item(95), balanco=3,
                  efeito=impacto(65, -60, 6, rastro), **b),
                d(quadril=(8, -35), tronco=16, pe_longe=(23, -3), mao_perto=(36, -48), mao_longe=(6, -50), item=item(110), balanco=4, **b),
                d(quadril=(2, -37), tronco=8, mao_perto=(18, -50), item=item(60), balanco=5, **b)]
    return golpe


def golpe_soco(d):
    b = dict(humor="bravo")
    return [d(quadril=(-3, -35), tronco=-2, mao_perto=(-12, -50), mao_longe=(24, -62), **b),
            d(quadril=(-7, -33), tronco=-10, mao_perto=(-22, -50), mao_longe=(20, -62), balanco=1, **b),
            d(quadril=(12, -33), tronco=26, pe_perto=(-20, -3), pe_longe=(28, -3), mao_perto=(50, -58), mao_longe=(0, -52), balanco=2,
              efeito=impacto(60, -58, 14, RASTRO), **b),
            d(quadril=(13, -33), tronco=27, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(51, -58), mao_longe=(0, -52), balanco=3,
              efeito=impacto(62, -58, 9, RASTRO), **b),
            d(quadril=(9, -34), tronco=18, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(38, -56), mao_longe=(6, -54), balanco=4, **b),
            d(quadril=(2, -36), tronco=8, mao_perto=(20, -56), balanco=5, **b)]


# ---------------------------------------------------------------- golpes fortes: 6 quadros, acertam no 4o
def forte_mochila(d):
    b = dict(humor="bravo", costas=False)
    fim = dict(quadril=(12, -29), tronco=38, cabeca=18, pe_perto=(-20, -3), pe_longe=(30, -3), mao_perto=(45, -34), mao_longe=(39, -38), item=mochila_na_mao(128))
    return [d(quadril=(-4, -34), tronco=-8, mao_perto=(-20, -62), mao_longe=(10, -58), item=mochila_na_mao(-60), **b),
            d(quadril=(-5, -35), tronco=-14, mao_perto=(-14, -86), mao_longe=(2, -88), item=mochila_na_mao(-18), balanco=1, **b),
            d(quadril=(0, -42), tronco=-4, pe_perto=(-14, -9), pe_longe=(15, -12), pe_ang=(25, 0), mao_perto=(6, -93), mao_longe=(12, -91), item=mochila_na_mao(14), balanco=2, **b),
            d(**fim, balanco=3, efeito=juntar(arco(4, -48, 74, -5, 118, 12, RASTRO), impacto(60, -9, 16, RASTRO), poeira(60, 6)), **b),
            d(**fim, balanco=4, efeito=poeira(62, 8), **b),
            d(quadril=(4, -35), tronco=14, pe_longe=(18, -3), mao_perto=(20, -38), item=mochila_na_mao(165), balanco=5, **b)]


def forte_voadora(d):
    b = dict(humor="bravo")
    ar = dict(quadril=(8, -52), tronco=-34, cabeca=-6, pe_perto=(46, -50), pe_longe=(8, -30), pe_ang=(-12, 30), mao_perto=(-24, -64), mao_longe=(4, -84))
    return [d(quadril=(-3, -32), tronco=10, mao_perto=(-12, -44), mao_longe=(18, -50), **b),
            d(quadril=(-4, -28), tronco=20, mao_perto=(-22, -44), mao_longe=(20, -40), balanco=1, efeito=poeira(-12, 4), **b),
            d(quadril=(2, -48), tronco=-6, pe_perto=(16, -30), pe_longe=(-8, -20), pe_ang=(0, 40), mao_perto=(-12, -62), mao_longe=(18, -74), balanco=2, **b),
            d(**ar, balanco=3, efeito=juntar(risco(-46, -16, (-58, -44, -34), RASTRO), impacto(56, -51, 16, RASTRO)), **b),
            d(**ar, balanco=4, efeito=impacto(57, -51, 10, RASTRO), **b),
            d(quadril=(4, -33), tronco=12, mao_perto=(-2, -42), mao_longe=(24, -50), balanco=5, efeito=poeira(4, 4), **b)]


def forte_com(item, rastro):
    """Golpe forte de cima para baixo com um objeto grande."""
    def forte(d):
        b = dict(humor="bravo")
        fim = dict(quadril=(11, -30), tronco=34, cabeca=16, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(47, -42), mao_longe=(41, -46), item=item(112))
        return [d(quadril=(-3, -35), tronco=-4, mao_perto=(-14, -58), mao_longe=(12, -56), item=item(-50), **b),
                d(quadril=(-5, -35), tronco=-14, mao_perto=(-14, -86), mao_longe=(0, -88), item=item(-20), balanco=1, **b),
                d(quadril=(0, -41), tronco=-2, pe_perto=(-14, -8), pe_longe=(15, -10), pe_ang=(25, 0), mao_perto=(8, -92), mao_longe=(14, -90), item=item(12), balanco=2, **b),
                d(**fim, balanco=3, efeito=juntar(arco(4, -50, 72, -5, 104, 12, rastro), impacto(66, -30, 16, rastro)), **b),
                d(**fim, balanco=4, efeito=impacto(68, -28, 9, rastro), **b),
                d(quadril=(4, -36), tronco=12, pe_longe=(18, -3), mao_perto=(24, -42), item=item(130), balanco=5, **b)]
    return forte


def forte_gancho(d):
    b = dict(humor="bravo")
    alto = dict(quadril=(10, -46), tronco=-6, cabeca=-10, pe_perto=(-4, -12), pe_longe=(17, -8), pe_ang=(30, 10), mao_perto=(29, -94), mao_longe=(-4, -50))
    return [d(quadril=(-2, -33), tronco=6, mao_perto=(-10, -44), mao_longe=(22, -60), **b),
            d(quadril=(0, -27), tronco=22, mao_perto=(-8, -28), mao_longe=(28, -50), balanco=1, **b),
            d(quadril=(6, -29), tronco=20, pe_longe=(20, -3), mao_perto=(20, -26), mao_longe=(26, -52), balanco=2, efeito=poeira(-10, 4), **b),
            d(**alto, balanco=3, efeito=juntar(arco(6, -58, 46, 140, 28, 11, RASTRO), impacto(34, -100, 16, RASTRO)), **b),
            d(**alto, balanco=4, efeito=impacto(34, -104, 10, RASTRO), **b),
            d(quadril=(3, -34), tronco=8, mao_perto=(18, -58), balanco=5, efeito=poeira(4, 4), **b)]


# ---------------------------------------------------------------- especiais: 8 quadros, acertam no 5o
def carga(d, paleta, **pose):
    """Os dois primeiros quadros de todo especial."""
    p = {**dict(quadril=(-2, -33), tronco=2, mao_perto=(4, -52), mao_longe=(16, -54), humor="bravo"), **pose}
    return [d(**p, fundo=aura(44, paleta)), d(**p, balanco=1, fundo=aura(52, paleta, 10))]


def especial_furacao(d):
    b = dict(humor="bravo", costas=False)
    def giro(k, raio, grosso, ao_contrario=False, bate=0):
        fim = [anel(raio, -50, grosso, RASTRO, 1), anel(raio * 0.8, -30, grosso * 0.6, RASTRO, 1)]
        if bate: fim += [impacto(raio - 4, -50, bate, RASTRO)]
        im = lambda f: d(quadril=(0, -38), tronco=4, pe_perto=(-8, -3), pe_longe=(9, -5), pe_ang=(0, 20), mao_perto=(24, -58), mao_longe=(-20, -60), item=mochila_na_mao(92),
                         balanco=k * 2, fundo=juntar(anel(raio, -50, grosso, RASTRO, -1), anel(raio * 0.8, -30, grosso * 0.6, RASTRO, -1)), efeito=f, **b)
        return virar(im(juntar(*fim[:2]))) if ao_contrario else im(juntar(*fim))
    return carga(d, RASTRO, mao_perto=(-16, -50), item=mochila_na_mao(-110), costas=False) + [
        giro(1, 56, 5, True), giro(2, 72, 7), giro(3, 88, 9, bate=17), giro(4, 90, 8, True), giro(5, 74, 5),
        d(quadril=(0, -35), tronco=12, cabeca=10, mao_perto=(18, -36), item=mochila_na_mao(170), costas=False)]


def especial_chutes(d):
    b = dict(humor="bravo")
    chute = lambda pe, ang, k, *ef: d(quadril=(6, -38), tronco=-28, pe_perto=pe, pe_longe=(2, -3), pe_ang=(ang, 0), mao_perto=(-20, -52), mao_longe=(10, -66), balanco=k, efeito=juntar(*ef), **b)
    r = lambda ys: risco(20, 62, ys, RASTRO)
    return carga(d, RASTRO, mao_perto=(8, -58), mao_longe=(22, -64)) + [
        chute((43, -44), -20, 1, r((-62, -34)), impacto(54, -46, 9, RASTRO)),
        chute((41, -62), -60, 2, r((-46, -34)), impacto(54, -46, 6, RASTRO), impacto(55, -70, 11, RASTRO)),
        chute((44, -52), -40, 3, r((-72, -36)), impacto(60, -54, 20, RASTRO), impacto(50, -78, 8, RASTRO), impacto(52, -30, 8, RASTRO)),
        chute((43, -40), -15, 4, r((-66, -54)), impacto(56, -40, 12, RASTRO), impacto(62, -62, 8, RASTRO)),
        chute((41, -62), -60, 5, impacto(55, -70, 9, RASTRO)),
        d(quadril=(2, -37), tronco=-6, pe_perto=(4, -14), pe_longe=(2, -3), mao_perto=(0, -54), mao_longe=(20, -62), **b)]


def especial_livros(d):
    capa, rastro = ROXO, RASTRO_ROXO
    ergue = dict(quadril=(-2, -36), tronco=-6, cabeca=-8, mao_perto=(6, -92), mao_longe=(22, -84), humor="bravo", item=livro(0, 1.1, capa))
    aponta = dict(quadril=(4, -35), tronco=12, pe_longe=(19, -3), mao_perto=(38, -66), mao_longe=(14, -52), humor="bravo", item=livro(80, 1.1, capa))
    A, B, C, D = AZUL, LARANJA, BRANCO, VERDE
    return carga(d, rastro, **{k: v for k, v in ergue.items() if k != "humor"}) + [
        d(**ergue, balanco=2, efeito=livros_no_ar((48, -132, 20, A), (78, -124, -30, B), (104, -134, 50, C))),
        d(**aponta, balanco=3, efeito=livros_no_ar((50, -96, 60, A), (80, -84, 10, B), (106, -100, 90, C), (66, -128, -20, D))),
        d(**aponta, balanco=4, efeito=juntar(impacto(58, -46, 14, rastro), impacto(96, -40, 18, rastro), livros_no_ar((52, -56, 110, A), (82, -40, 50, B), (110, -62, 140, C), (72, -90, 30, D)))),
        d(**aponta, balanco=5, efeito=juntar(impacto(74, -24, 13, rastro), livros_no_ar((54, -14, 160, A), (86, -10, 80, B), (112, -22, 190, C), (74, -48, 70, D)), poeira(94, 5))),
        d(**aponta, balanco=6, efeito=juntar(livros_no_ar((56, -6, 180, A), (88, -6, 90, B), (114, -6, 184, C), (74, -14, 100, D)), poeira(76, 6))),
        d(quadril=(1, -37), tronco=6, mao_perto=(20, -52), item=livro(60, 1.1, capa), efeito=livros_no_ar((56, -5, 180, A), (88, -5, 90, B), (114, -5, 184, C)))]


def especial_agua(d):
    abre = dict(quadril=(4, -34), tronco=10, pe_perto=(-16, -3), pe_longe=(20, -3), mao_perto=(36, -58), mao_longe=(26, -52), humor="bravo", item=garrafa(90, 1.2))
    return carga(d, RASTRO_AGUA, mao_perto=(14, -54), item=garrafa(10, 1.2)) + [
        d(quadril=(-4, -34), tronco=-8, mao_perto=(-10, -70), mao_longe=(20, -60), item=garrafa(-20, 1.2), humor="bravo", balanco=2),
        d(**abre, balanco=3, efeito=jato(64, 80, -58, 6, 1)), d(**abre, balanco=4, efeito=juntar(jato(64, 112, -58, 13, 2), impacto(112, -56, 20, RASTRO_AGUA))),
        d(**abre, balanco=5, efeito=jato(64, 122, -57, 14, 3)), d(**abre, balanco=6, efeito=jato(66, 104, -52, 7, 4)),
        d(quadril=(1, -37), tronco=6, mao_perto=(20, -48), item=garrafa(150, 1.2))]


def especial_carregado(d):
    """Modelo neutro, usado no kit de quem vai desenhar."""
    b = dict(humor="bravo")
    soco = dict(quadril=(13, -32), tronco=28, pe_perto=(-20, -3), pe_longe=(29, -3), mao_perto=(51, -58), mao_longe=(0, -52))
    return carga(d, RASTRO) + [
        d(quadril=(-7, -32), tronco=-12, mao_perto=(-24, -50), mao_longe=(20, -62), balanco=2, fundo=aura(56, RASTRO), **b),
        d(quadril=(4, -33), tronco=12, pe_longe=(20, -3), mao_perto=(20, -56), mao_longe=(8, -54), balanco=3, **b),
        d(**soco, balanco=4, efeito=juntar(risco(0, 44, (-74, -44), RASTRO), impacto(72, -58, 26, RASTRO)), **b),
        d(**soco, balanco=5, efeito=impacto(74, -58, 18, RASTRO), **b),
        d(quadril=(9, -34), tronco=18, pe_perto=(-18, -3), pe_longe=(24, -3), mao_perto=(38, -56), mao_longe=(6, -54), balanco=6, **b),
        d(quadril=(2, -36), tronco=8, mao_perto=(20, -56), balanco=7, **b)]


# ---------------------------------------------------------------- defesa: 2 quadros que se repetem
def defesa_bracos(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=8, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(17, -72 + i), mao_longe=(20, -66 + i), humor="bravo", balanco=i * 2) for i in range(2)]


def defesa_mochila(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(15, -70 + i), mao_longe=(20, -50 + i), humor="bravo", costas=False,
              item=mochila_na_mao(145), balanco=i * 2) for i in range(2)]


def defesa_livro(d):
    return [d(quadril=(-5, -33 + i), tronco=-2, cabeca=6, pe_perto=(-16, -3), pe_longe=(12, -3), mao_perto=(19, -62 + i), mao_longe=(20, -52 + i), humor="bravo",
              item=livro(84, 1.45, ROXO), balanco=i * 2) for i in range(2)]
