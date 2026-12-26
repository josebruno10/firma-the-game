"""O kickboxing, a aura e os codigos do Professor."""
import math
import random

from PIL import Image

from alunos.base import BRANCO, CHAO, LARG, LINHA, ROXO, VERMELHO, cor, polar, tons
from alunos.corpo import desenhar
from alunos.golpes import carga, defesa_bracos
from alunos.movimentos import personagem
from alunos.pecas import RASTRO_VERDE, arco, aura, brilho, coracao, frente, impacto, juntar, livro, poeira, risco

# ---------------------------------------------------------------- Professor: kickboxing, aura e codigo
POATAN = dict(quadril=(-1, -35), tronco=4, cabeca=1, pe_perto=(-16, -3), pe_longe=(15, -3), mao_perto=(13, -63), mao_longe=(31, -62))
RASTRO_GO = [cor("#1a7fd0"), cor("#4fe0f5"), cor("#effffb")]
AURA = [cor("#e6fffa"), cor("#35c9f5"), cor("#1f86e0"), cor("#2fe58a"), cor("#17a866")]


def espera_professor(d):
    """Parado como quem estuda o outro: base larga, corpo quase imovel e a mao da frente medindo a distancia."""
    quadros = []
    for i in range(8):
        s, mede = math.sin(math.pi * i / 4), max(0, math.sin(math.pi * i / 4 - 0.6))
        quadros.append(d(**{**POATAN, "quadril": (-1 + s * 0.8, -35 + abs(s) * 0.8), "mao_perto": (13, -63 + s * 0.8), "mao_longe": (30 + mede * 5, -61 - mede * 2)}, balanco=math.pi * i / 4))
    return quadros


def soco_gancho(d, rastro):
    """No lugar do soco comum: um cruzado curto, com o cotovelo alto. 4 quadros, acerta no 2o."""
    b = dict(humor="bravo")
    bate = dict(quadril=(8, -35), tronco=16, pe_perto=(-16, -3), pe_longe=(21, -3), pe_ang=(16, 0), mao_perto=(39, -69), mao_longe=(6, -58))
    return [d(quadril=(-3, -34), tronco=-4, mao_perto=(-13, -62), mao_longe=(26, -60), **b),
            d(**bate, balanco=1, efeito=juntar(arco(6, -48, 47, 14, 66, 8, rastro), impacto(50, -68, 11, rastro)), **b), d(**{**bate, "mao_perto": (39, -66)}, balanco=2, efeito=impacto(51, -66, 6, rastro), **b),
            d(**{**POATAN, "quadril": (2, -35), "mao_perto": (17, -58)}, balanco=3, **b)]


def esfera(x, y, r, paleta, fase=0):
    """Bola de energia, com faiscas em volta."""
    def efeito(t, P):
        (ox, oy), rnd, peca = P((x, y)), random.Random(fase), {}
        for i in range(-int(r) - 3, int(r) + 4):
            for j in range(-int(r) - 3, int(r) + 4):
                longe = math.hypot(i, j) + math.sin(math.atan2(j, i) * 9 + fase * 1.9) * r * 0.035 + math.sin(math.atan2(j, i) * 4 - fase) * r * 0.03
                if longe <= r: peca[round(ox + i), round(oy + j)] = paleta[2 if longe < r * 0.5 else 1 if longe < r * 0.8 else 0]
        t.colar(peca, None)
        for k in range(7):
            g, longe = fase * 37 + k * 51, r + 2 + rnd.uniform(0, r * 0.5)
            for e in range(int(2 + r * 0.3)): t.ponto(*polar((ox, oy), g + math.sin(e) * 5, longe + e), paleta[1 if e % 3 else 2])
    return frente(efeito)


def golpe_aura(d, rastro):
    """Farma Aura Six Seven: as duas maos sobem e descem, quatro socos seguidos e um direto cheio de energia. 9 quadros, acerta do 3o ao 7o."""
    b = dict(humor="bravo")
    base = dict(pe_perto=(-18, -3), pe_longe=(22, -3))
    fim = dict(quadril=(13, -33), tronco=26, pe_perto=(-21, -3), pe_longe=(29, -3), pe_ang=(14, 0), mao_perto=(51, -60), mao_longe=(-3, -54), humor="grito")
    return [d(quadril=(-2, -35), tronco=0, mao_perto=(20, -68), mao_longe=(27, -44), fundo=aura(42, rastro), humor="riso"),
            d(quadril=(-2, -35), tronco=0, mao_perto=(20, -44), mao_longe=(28, -72), balanco=1, fundo=aura(50, rastro, 10), humor="riso"),
            d(**base, quadril=(4, -35), tronco=8, mao_perto=(9, -62), mao_longe=(50, -68), balanco=2, efeito=juntar(risco(20, 44, (-70, -64), rastro), impacto(57, -68, 9, rastro)), **b),
            d(**base, quadril=(8, -34), tronco=19, mao_perto=(48, -62), mao_longe=(14, -60), balanco=3, efeito=juntar(risco(10, 40, (-66, -56), rastro), impacto(58, -62, 10, rastro)), **b),
            d(**base, quadril=(6, -35), tronco=8, mao_perto=(7, -58), mao_longe=(48, -76), balanco=4, efeito=juntar(arco(6, -50, 50, 5, 58, 6, rastro), impacto(56, -77, 10, rastro)), **b),
            d(**base, quadril=(8, -28), tronco=26, mao_perto=(44, -42), mao_longe=(15, -58), balanco=5, efeito=juntar(risco(12, 36, (-46, -38), rastro), impacto(54, -42, 10, rastro)), **b),
            d(**fim, balanco=6, fundo=aura(52, rastro, 5), efeito=juntar(risco(-24, 34, (-76, -68, -50, -44), rastro), impacto(66, -60, 24, rastro), esfera(52, -60, 9, rastro, 2))),
            d(**fim, balanco=7, efeito=juntar(impacto(68, -60, 15, rastro), esfera(52, -60, 6, rastro, 3))),
            d(**{**POATAN, "quadril": (4, -35), "tronco": 10, "mao_perto": (24, -56)}, balanco=8, **b)]


def forte_machado(d, rastro):
    """Chute Machado: a perna sobe reta ate em cima da cabeca e desce de calcanhar. 7 quadros, acerta no 4o."""
    b = dict(humor="bravo")
    desce = dict(quadril=(10, -33), tronco=20, cabeca=6, pe_perto=(45, -5), pe_longe=(6, -3), pe_ang=(-14, 0), mao_perto=(-16, -48), mao_longe=(22, -54), humor="grito")
    return [d(quadril=(-4, -31), tronco=14, mao_perto=(4, -50), mao_longe=(24, -56), **b),
            d(quadril=(2, -39), tronco=-14, pe_perto=(33, -58), pe_longe=(3, -3), pe_ang=(-86, 0), mao_perto=(-17, -54), mao_longe=(12, -62), balanco=1, efeito=arco(4, -38, 36, 150, 62, 7, rastro), **b),
            d(quadril=(4, -41), tronco=-24, cabeca=-8, pe_perto=(17, -77), pe_longe=(5, -3), pe_ang=(-140, 18), mao_perto=(-22, -52), mao_longe=(-2, -66), balanco=2,
              efeito=juntar(arco(4, -40, 42, 120, 24, 8, rastro), brilho(19, -88, 9, rastro[::-1])), **b),
            d(**desce, balanco=3, efeito=juntar(arco(6, -38, 56, 4, 128, 14, rastro), impacto(50, -8, 19, rastro), poeira(50, 6))),
            d(**desce, balanco=4, efeito=juntar(impacto(51, -7, 11, rastro), poeira(52, 8))),
            d(quadril=(5, -35), tronco=12, pe_perto=(27, -10), pe_longe=(4, -3), pe_ang=(8, 0), mao_perto=(2, -54), mao_longe=(26, -60), balanco=5, efeito=poeira(54, 5), **b),
            d(**POATAN, balanco=6, **b)]


def especial_raio(d, rastro):
    """Raio Desbugador, 18 quadros, dispara no 11o. Ergue os bracos, junta a energia em cima da cabeca e empurra tudo para a frente. O raio quem desenha e o jogo."""
    b = dict(humor="bravo")
    alto = lambda k, r: d(quadril=(0, -36 - k * 0.3), tronco=-3, cabeca=-5, pe_perto=(-15, -3), pe_longe=(15, -3), mao_perto=(-12 + k % 2, -86), mao_longe=(20 - k % 2, -87), balanco=k,
                          fundo=aura(48 + k * 2, rastro, k * 7), efeito=esfera(4, -100 - r * 0.6, r, rastro, k), humor="grito" if k > 5 else "bravo")
    atira = lambda k, r: d(quadril=(8 - k % 2, -32), tronco=13, pe_perto=(-23, -3), pe_longe=(24, -3), pe_ang=(16, 0), mao_perto=(47 - k % 2, -57), mao_longe=(48 - k % 2, -66), balanco=k,
                           efeito=esfera(56, -62, r, rastro, k), humor="grito")
    return carga(d, rastro, mao_perto=(8, -44), mao_longe=(19, -46)) + [
        d(quadril=(-1, -35), tronco=0, mao_perto=(-17, -62), mao_longe=(30, -64), balanco=2, fundo=aura(50, rastro, 14), **b),
        alto(3, 5), alto(4, 8), alto(5, 11), alto(6, 13.5), alto(7, 16), alto(8, 18),
        d(quadril=(-6, -33), tronco=-12, pe_perto=(-19, -3), pe_longe=(18, -3), mao_perto=(-13, -56), mao_longe=(2, -62), balanco=9, efeito=esfera(-10, -61, 11, rastro, 9), **b),
        atira(10, 13), atira(11, 12), atira(12, 13), atira(13, 11), atira(14, 8),
        d(quadril=(2, -35), tronco=8, mao_perto=(28, -50), mao_longe=(34, -56), balanco=15, efeito=esfera(44, -54, 3, rastro, 15), **b),
        d(quadril=(0, -37), tronco=-4, cabeca=-8, mao_perto=(4, -92), mao_longe=(-6, -46), balanco=16, fundo=aura(50, RASTRO_GO, 6), efeito=juntar(brilho(5, -103, 13, RASTRO_GO[::-1]), esfera(5, -97, 5, RASTRO_GO, 4)), humor="grito"),
        d(**POATAN, balanco=17, fundo=aura(56, RASTRO_GO, 16), **b)]


def vitoria_professor(d):
    """Joga coracoes para todos: junta as maos no peito e abre os bracos, para um lado e para o outro. 8 quadros."""
    def quadro(i):
        k, lado = i % 4, 1 if i < 4 else -1
        solta = [dict(mao_perto=(14, -52), mao_longe=(17, -54)), dict(mao_perto=(12, -56), mao_longe=(18, -57)),
                 dict(mao_perto=(32, -76), mao_longe=(29, -64)) if lado > 0 else dict(mao_perto=(-26, -74), mao_longe=(20, -62)),
                 dict(mao_perto=(34, -70), mao_longe=(31, -60)) if lado > 0 else dict(mao_perto=(-28, -68), mao_longe=(22, -58))][k]
        ar = [coracao(18, -56, 4 + k * 1.6)] if k < 2 else [coracao(lado * (42 + (k - 2) * 20), -84 - (k - 2) * 9, 6), coracao(lado * (36 + (k - 2) * 16), -104 - (k - 2) * 8, 4), coracao(lado * (50 + (k - 2) * 17), -62 - (k - 2) * 5, 4)]
        antes = [coracao(-lado * (78 + k * 13), -102 - k * 8, 5 - k), coracao(-lado * (66 + k * 11), -122 - k * 7, 3.4 - k * 0.6)] if k < 2 else []      # os da vez anterior ainda sobem
        return d(quadril=(lado * (k > 1) * 2, -36.5 + (k == 1)), tronco=(k > 1) * lado * 5 - 1, cabeca=-3 if k > 1 else 3, balanco=i, humor="riso", efeito=juntar(*ar, *antes), **solta)
    return [quadro(i) for i in range(8)]


LETRAS_DE_RAIVA = {"#": ".#.#.|#####|.#.#.|#####|.#.#.", "@": ".###.|#..##|#.#.#|#.##.|.##..", "!": "##|##|##|..|##", "%": "##..#|##.#.|..#..|.#.##|#..##", "*": "#.#.#|.###.|#####|.###.|#.#.#", "?": "###|..#|.##|...|.#."}


def balao(x, y, texto, treme=0):
    """Balao de xingamento, com o rabinho para a cabeca dele."""
    def efeito(t, P):
        ox, oy = P((x, y))
        larg = sum(len(LETRAS_DE_RAIVA[c].split("|")[0]) + 2 for c in texto) + 4
        peca = {(ox + i, oy + j): BRANCO[2] for i in range(larg) for j in range(13) if not (i in (0, larg - 1) and j in (0, 12))}
        for k in range(6): peca.update({(ox + 6 + k - i, oy + 12 + k): BRANCO[2] for i in range(5 - k if k < 5 else 1)})
        t.colar(peca)
        cx = ox + 3
        for n, c in enumerate(texto):
            linhas = LETRAS_DE_RAIVA[c].split("|")
            for j, linha in enumerate(linhas):
                for i, q in enumerate(linha):
                    if q == "#": t.ponto(cx + i, oy + 4 + j + ((n + treme) % 2), VERMELHO[1] if n % 2 else LINHA)
            cx += len(linhas[0]) + 2
    return frente(efeito)


def cabisbaixo(d):
    """Depois de cair, senta, abaixa a cabeca e xinga o FlutterFlow. 5 quadros a mais na derrota; os dois ultimos se repetem."""
    senta = dict(quadril=(-10, -9), pe_perto=(17, -3), pe_longe=(23, -3), mao_perto=(9, -20), mao_longe=(16, -22), humor="sono")
    return [d(quadril=(-10, -9), tronco=-46, cabeca=-30, pe_perto=(24, -4), pe_longe=(27, -5), pe_ang=(-30, -30), mao_perto=(-40, -8), mao_longe=(-20, -10), humor="dor"),
            d(**{**senta, "humor": "dor"}, tronco=2, cabeca=12, balanco=1), d(**senta, tronco=20, cabeca=38, balanco=2),
            d(**senta, tronco=22, cabeca=42, balanco=3, efeito=balao(24, -76, "#@!%")), d(**senta, tronco=21, cabeca=36, balanco=4, efeito=balao(24, -76, "*?#!", 1))]


def com_aura(v, **m):
    """A Forma Suprema: fogo azul e verde em volta do corpo em todos os quadros. O contorno sai so do corpo, sem os efeitos."""
    corpo = desenhar(v, **{**m, "efeito": None, "fundo": None})
    fase, tem = m.get("balanco", 0) * 1.3 + m.get("quadril", (0, 0))[0] * 0.2, corpo.getchannel("A").load()
    im = Image.new("RGBA", corpo.size)
    px = im.load()
    for x in range(1, LARG - 1):
        longe = 99
        alto = 6.5 + 3.4 * math.sin(x * 0.9 + fase * 2.2) + 2.4 * math.sin(x * 0.37 - fase * 1.4)      # cada lingua de fogo tem uma altura
        verde = math.sin(x * 0.16 + fase * 0.8) > 0
        for y in range(CHAO - 1, 0, -1):
            longe = 0 if tem[x, y] else longe + 1
            perto = min((k for k in (1, 2, 3) if (x + k < LARG and tem[x + k, y]) or (x - k >= 0 and tem[x - k, y])), default=9)
            f = min(longe / max(2.5, alto), (perto - 0.4) / 2.7)
            if 0 < f <= 1: px[x, y] = (AURA[0] if f < 0.3 else AURA[3 if verde else 1] if f < 0.66 else AURA[4 if verde else 2])[:3] + (235 if f < 0.3 else 205 if f < 0.66 else 130,)
    im.alpha_composite(desenhar(v, **m))
    return im


def programador(v, pasta):
    """Os dois modos do Professor: preso ao FlutterFlow e, dentro de go/, a Forma Suprema da Programacao."""
    corpo = {k: x for k, x in v.items() if k != "folhas"}
    def modo(rastro, destino, **muda):
        personagem({**corpo, **muda, "parado": espera_professor, "soco": lambda d: soco_gancho(d, rastro), "golpe": lambda d: golpe_aura(d, rastro), "forte": lambda d: forte_machado(d, rastro),
                    "especial": lambda d: especial_raio(d, rastro), "defesa": defesa_bracos, "vitoria": vitoria_professor, "depois_de_cair": cabisbaixo}, destino)
    modo(RASTRO_VERDE, pasta)
    modo(RASTRO_GO, pasta / "go", pinta=com_aura, iris=cor("#1fb4ff"))


cantiga = lambda ang: livro(ang, 1.1, tons("#1c5a3c", "#2f8a58", "#f0bf3c"))      # capa verde e dourada
mangas = lambda tam: lambda ang: livro(ang, tam, ROXO)
