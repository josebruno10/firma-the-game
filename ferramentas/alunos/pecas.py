"""Objetos e efeitos que mais de um golpe usa: livro, garrafa, impacto, aura, rastros..."""
import math
import random

from PIL import Image

from alunos.base import ACO, AGUA, BEGE, BRANCO, CX, LARG, PRETO, ROXO, VERDE, capsula, cor, polar, tons

# ---------------------------------------------------------------- itens e efeitos dos golpes
def mochila_na_mao(ang):
    def item(t, m, v):
        c = polar(m, ang, 13)
        lado = polar((0, 0), ang + 90, 1)
        t.colar(capsula(m, polar(m, ang, 5), 1.4, 1.4, [v["mochila"][0]] * 3))
        t.colar(capsula((c[0] - lado[0] * 2, c[1] - lado[1] * 2), (c[0] + lado[0] * 2, c[1] + lado[1] * 2), 9.5, 9.5, v["mochila"]))
        b = polar(m, ang, 17)
        t.colar(capsula((b[0] - lado[0] * 3, b[1] - lado[1] * 3), (b[0] + lado[0] * 3, b[1] + lado[1] * 3), 3.6, 3.6,
                        [v["mochila"][0], v["mochila"][0], v["mochila"][2]]))
    return item


def livro(ang, tam=1.0, cores=VERDE, mao=True):
    def item(t, m, v):
        c, l = polar(m, ang, 6 * tam if mao else 0), polar((0, 0), ang + 90, 1)
        n = polar((0, 0), ang, 1)
        capa, folhas = {}, {}
        for i in range(-28, 29):
            for j in range(-18, 19):
                u, w = i / 3, j / 3
                x, y = round(c[0] + (n[0] * w + l[0] * u) * tam), round(c[1] + (n[1] * w + l[1] * u) * tam)
                capa[x, y] = cores[1] if w > -3 else cores[2]
                if 5 < u < 9 and abs(w) < 5: folhas[x, y] = BRANCO[1 if (x + y) % 2 else 0]
        t.colar(capa); t.colar(folhas, None)
        if mao: t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def carimbo(ang):
    def item(t, m, v):
        c, l = polar(m, ang, 15), polar((0, 0), ang + 90, 1)
        t.colar(capsula(polar(m, ang, -3), polar(m, ang, 9), 3.4, 2.6, BEGE))
        t.colar(capsula((c[0] - l[0] * 9, c[1] - l[1] * 9), (c[0] + l[0] * 9, c[1] + l[1] * 9), 4.6, 4.6, ROXO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def megafone(ang):
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, -4), polar(m, ang, 15), 3, 8.5, BRANCO))
        b, l = polar(m, ang, 19), polar((0, 0), ang + 90, 1)
        t.colar(capsula((b[0] - l[0] * 8, b[1] - l[1] * 8), (b[0] + l[0] * 8, b[1] + l[1] * 8), 2.2, 2.2, ROXO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def garrafa(ang, tam=1.0):
    def item(t, m, v):
        t.colar(capsula(polar(m, ang, 20 * tam), polar(m, ang, 22 * tam), 2.8 * tam, 2.6 * tam, PRETO))
        t.colar(capsula(polar(m, ang, 2 * tam), polar(m, ang, 16 * tam), 4.4 * tam, 4.4 * tam, ACO))
        t.colar(capsula(m, m, 2.8, 2.8, v["pele"]))
    return item


def arco(cx, cy, raio, g0, g1, grosso, paleta):
    """Rastro em meia-lua do golpe, no sentido g0 -> g1."""
    def efeito(t, P, atras):
        if atras: return
        o = P((cx, cy))
        for k, c in enumerate(paleta):
            g = g0
            while abs(g - g1) > 1:
                f = (g - g0) / (g1 - g0)
                esp = grosso * math.sin(math.pi * min(1, f * 0.75 + 0.12)) * (1 - k * 0.32)
                for e in range(int(esp * 2)):
                    x, y = polar(o, g, raio - k * 0.8 - e / 2)
                    t.ponto(x, y, c)
                g += 0.9 if g1 > g0 else -0.9
    return efeito


def impacto(x, y, tam, paleta):
    """Estrela de pancada na ponta do golpe."""
    def efeito(t, P, atras):
        if atras: return
        ox, oy = P((x, y))
        for k, c in enumerate(paleta):
            r = tam * (1 - k * 0.3)
            for i in range(-int(r), int(r) + 1):
                for j in range(-int(r), int(r) + 1):
                    d, g = math.hypot(i, j), math.atan2(j, i)
                    if d <= r * (0.55 + 0.45 * abs(math.cos(g * 3 + 0.3)) ** 2): t.ponto(ox + i, oy + j, c)
    return efeito


def frente(desenhar_peca):
    """Transforma um desenho simples em efeito, na frente do corpo."""
    return lambda t, P, atras: None if atras else desenhar_peca(t, P)


def poeira(x, tam=5):
    return frente(lambda t, P: [t.colar(capsula(P((x + i * tam * 1.7, -tam * 0.4 - (i == 0) * 2)), P((x + i * tam * 1.7, -tam * 0.4)), tam * k, tam * k, BEGE))
                                for i, k in ((-1.4, 0.7), (1.4, 0.7), (-0.6, 1), (0.6, 1))])


def risco(x0, x1, ys, paleta):
    """Linhas de velocidade na horizontal."""
    return frente(lambda t, P: [t.ponto(*P((x, y + k)), paleta[(i + k) % 3]) for i, y in enumerate(ys) for x in range(x0 + i * 5 % 13, x1 - i * 7 % 11) for k in (0, 1)])


def aura(r, paleta, giro=0):
    """Raios em volta do corpo: o especial esta carregando."""
    def efeito(t, P, atras):
        if atras: return
        for i in range(18):
            g = i * 20 + giro
            for e in range(9 if i % 2 else 5):
                x, y = polar(P((0, -44)), g, r + e)
                for k in (0, 1): t.ponto(x + k, (y - P((0, -44))[1]) * 1.12 + P((0, -44))[1], paleta[min(2, e // 3)])
    return efeito


def anel(raio, y, grosso, paleta, metade):
    """Giro em volta do corpo. metade 1 = parte da frente, -1 = parte de tras."""
    def efeito(t, P, atras):
        if atras: return
        for k, c in enumerate(paleta):
            for g in range(0, 180):
                a = math.radians(g)
                for e in range(max(1, int(grosso * math.sin(a) * (1 - k * 0.3)) + 1)):
                    t.ponto(*P((math.cos(a) * (raio - k), y + metade * math.sin(a) * raio * 0.26 + e - grosso * (1 - k * 0.3) / 2)), c)
    return efeito


def livros_no_ar(*lista):
    return frente(lambda t, P: [livro(g, 0.95, c, mao=False)(t, P((x, y)), None) for x, y, g, c in lista])


def ondas(x, y, raios, paleta, abre=38):
    """Ondas de som saindo para a frente."""
    def efeito(t, P):
        for r in raios:
            for i in range(int(abre * 2 / 0.7)):
                for e, c in enumerate((0, 1, 2, 1, 0)): t.ponto(*polar(P((x, y)), 90 - abre + i * 0.7, r + e), paleta[c])
    return frente(efeito)


def jato(x0, x1, y, r, semente):
    """Jato de agua com respingos."""
    rnd = random.Random(semente)
    gotas = [(rnd.uniform(x0 + 15, x1 + 14), y + rnd.uniform(-2.4, 2.4) * r, rnd.uniform(1.2, 2.4)) for _ in range(12)]
    return frente(lambda t, P: [t.colar(capsula(P((x0, y)), P((x1, y + 3)), 2.4, r, AGUA)), t.colar(capsula(P((x0 + 6, y - 1)), P((x1 - 4, y)), 0.8, r * 0.4, [AGUA[2]] * 3), None)]
                  + [t.colar(capsula(P((a, b)), P((a, b)), c, c, AGUA)) for a, b, c in gotas])


def virar(im):
    """Espelha o quadro sem tirar o corpo do lugar."""
    novo = Image.new("RGBA", im.size)
    novo.paste(im.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (2 * CX - LARG + 1, 0))
    return novo


def juntar(*efeitos):
    return lambda t, P, atras: [e(t, P, atras=atras) for e in efeitos]


RASTRO = [cor("#f2a93b"), cor("#ffe07a"), cor("#fffbe6")]
RASTRO_ROSA = [cor("#d8404a"), cor("#ff9bb0"), cor("#fff0f3")]
RASTRO_ROXO = [cor("#5b38b0"), cor("#b79bff"), cor("#f7f2ff")]
RASTRO_AGUA = [cor("#2c6fc0"), cor("#8fd0ff"), cor("#f2fbff")]
RASTRO_SANGUE = [cor("#7d1030"), cor("#e03a5a"), cor("#ffd0d8")]
RASTRO_VERDE = [cor("#2f9e4f"), cor("#9be36a"), cor("#f6ffe0")]
RASTRO_PRATA = [cor("#7f93b8"), cor("#d3def2"), cor("#ffffff")]


def coracao(x, y, r, paleta=RASTRO_SANGUE):
    def efeito(t, P):
        ox, oy = P((x, y)); peca = {}
        for i in range(-int(r * 1.5), int(r * 1.5) + 1):
            for j in range(-int(r * 1.5), int(r * 1.5) + 1):
                a, b = i / r, -j / r + 0.15
                if (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0: peca[round(ox + i), round(oy + j)] = paleta[2 if i < -r * 0.25 and j < -r * 0.3 else 1 if j < r * 0.45 else 0]
        t.colar(peca)
    return frente(efeito)


def gotas(semente, n, x, y):
    rnd = random.Random(semente)
    pos = [(x + rnd.uniform(-12, 12), y + rnd.uniform(-4, 24), rnd.uniform(0.9, 1.7)) for _ in range(n)]
    return frente(lambda t, P: [t.colar(capsula(P((a, b - r)), P((a, b + r)), r * 0.6, r, tons("#7d1030", "#c42a48", "#ff8fa0"))) for a, b, r in pos])


# ---- Carol: espada de esgrima, que no especial vira arco e flecha
OURO = tons("#b9791c", "#f2b93b", "#fff0a8")


def brilho(x, y, r, paleta=None):
    """Estrela de quatro pontas."""
    def efeito(t, P):
        ox, oy = P((x, y))
        for k, c in enumerate(paleta or OURO):
            tam = r * (1 - k * 0.3)
            for i in range(-int(tam), int(tam) + 1):
                for j in range(-int(tam), int(tam) + 1):
                    if abs(i) ** 0.6 + abs(j) ** 0.6 <= tam ** 0.6: t.ponto(ox + i, oy + j, c)
    return frente(efeito)
