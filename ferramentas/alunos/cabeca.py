"""Cabecas, cabelos, oculos e rostos."""
import math
import random

from PIL import Image

from alunos.base import AGUA, BRANCO, DESENHOS, LINHA, OLHO_ACESO, PELES, VAPOR, VERDE, VERMELHO, Tela, capsula, cor, polar, tons

# ---------------------------------------------------------------- cabeca
def tufos(centros, t, semente):
    """Cabelo cacheado: varias bolinhas com luz em cima."""
    rnd, peca = random.Random(semente), {}
    for x, y, r in centros:
        capsula((x, y), (x, y), r, r, [t[0], t[1], t[1]], peca)
    for x, y in list(peca):
        if rnd.random() < 0.16 and (x, y - 3) not in peca:
            peca[x, y] = t[2]
    for x, y, r in centros:
        for g in (-50, -20, 10):
            p = polar((x, y), g, r * 0.62)
            if (round(p[0]), round(p[1])) in peca:
                peca[round(p[0]), round(p[1])] = t[2]
    return peca


def black_power(k, t):
    """Black Power: uma nuvem redonda de cachinhos em volta da cabeca. k = tamanho, 1 e o normal."""
    cx, cy, r = 20, 16 - (k - 1) * 9, 14.6 * k
    rnd, peca = random.Random(5), {}
    for y in range(int(cy - r) - 3, int(cy + r) + 4):
        for x in range(int(cx - r) - 3, int(cx + r) + 4):
            dx, dy = x - cx, (y - cy) * 1.04
            g = math.atan2(dy, dx)
            if x > 28 and y > 18 - (x - 28) * 0.62: continue     # nada na frente dos olhos
            if math.hypot(dx, dy) <= r + math.sin(g * round(10 * k)) * 0.8 + math.sin(g * round(5 * k) + 1) * 0.5: peca[x, y] = t[1]
    passo, voltas = 4.6, int(r / 4.6) + 2                       # cada cachinho e uma voltinha: clara em cima, escura embaixo
    for j in range(-voltas, voltas + 1):
        for i in range(-voltas, voltas + 1):
            x, y = cx + (i + (j % 2) * 0.5) * passo + rnd.uniform(-0.9, 0.9), cy + j * passo * 0.8 + rnd.uniform(-0.7, 0.7)
            luz = -(y - cy) * 0.8 + (x - cx) * 0.3
            for gx, gy, tom in ((-1, 0, 2), (0, -1, 2), (1, -1, 2), (2, 0, 0), (1, 1, 0), (0, 1, 0)):
                if tom == 2 and luz < r * 0.12 + rnd.uniform(-4, 4): continue
                c = (round(x + gx), round(y + gy))
                if c in peca: peca[c] = t[tom]
    return peca


def luva(t, punho, g, cores, faixa):
    """Luva de boxe: punho branco, a parte redonda e o polegar."""
    t.colar(capsula(polar(punho, g, -2.4), polar(punho, g, -0.6), 3.9, 4.1, [faixa[0], faixa[1], faixa[1]]))
    t.colar(capsula(polar(punho, g, 3), polar(punho, g, 4.8), 5.2, 5.5, cores))
    dedao = polar(polar(punho, g, 2.6), g - 90, 3.4)
    t.colar(capsula(dedao, polar(dedao, g, 2.6), 1.7, 1.6, [cores[0], cores[1], cores[2]]), cores[0])


def camuflado(u, w):
    """Camisa do interclasse: manchas claras e escuras no roxo."""
    n = math.sin(u * 0.62 + w * 0.35) + math.sin(w * 0.8 - u * 0.3 + 1.7)
    if n > 0.75: return tons("#17133a", "#251c58", "#352a78")
    if n < -0.95: return tons("#5a44b8", "#8f76ea", "#bda9ff")


def estampar(peca, base, estampa, f, origem):
    """Troca a cor de cada pixel da peca pela da estampa, sem perder luz e sombra."""
    for (x, y), c in peca.items():
        t = estampa(origem[1] - y, x - origem[0])
        if t and c in base: peca[x, y] = f(t)[base.index(c)]
    return peca


def mistura(a, b, quanto):
    """Cor entre a e b: 0 e so a primeira, 1 e so a segunda."""
    return tuple(round(m + (n - m) * quanto) for m, n in zip(a[:3], b[:3])) + (255,)


def mancha(*pontos):
    """Pixels dentro de uma curva fechada que passa por todos os pontos."""
    n, curva = len(pontos), []
    for i in range(n):
        a, b, c, e = (pontos[(i + k) % n] for k in (-1, 0, 1, 2))
        for k in range(6):
            t = k / 6
            curva.append(tuple(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t ** 2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1)))
    dentro = set()
    for y in range(int(min(q[1] for q in curva)), int(max(q[1] for q in curva)) + 2):
        for x in range(int(min(q[0] for q in curva)), int(max(q[0] for q in curva)) + 2):
            cruza = [a for a, b in zip(curva, curva[1:] + curva[:1]) if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]]
            if len(cruza) % 2: dentro.add((x, y))
    return dentro


def cabeca(v, humor):
    """Desenha a cabeca olhando para a direita em uma folha de 48 x 48."""
    pele, cab, estilo = v["pele"], v["cor_cabelo"], v["cabelo"]
    borda = 0 if v.get("afro", 1) == 1 else 28                  # cabelo que cresce precisa de uma folha maior
    t = Tela(48 + borda * 2, 48 + borda * 2, 48 + borda * 2, borda)
    if estilo == "black": t.colar(black_power(v.get("afro", 1), cab))
    elif estilo == "cacheado":
        if v.get("nuca"): t.colar(tufos([(13, 28, 3.6), (15.5, 31.5, 3.4), (12, 32, 2.6)], v["nuca"], 3))      # parte de baixo colorida, atras da orelha
        if v.get("juba"): t.colar(tufos([(13, 13, 7), (9, 20, 6.5), (20, 8.5, 6.5), (28, 9, 5), (10, 28, 5.5), (14, 33, 4)], cab, 9))        # cabelo solto, cheio
        t.colar(tufos([(15, 20, 6), (13, 25, 4), (17, 15, 6)], cab, 5))
    elif estilo == "longo":
        t.colar(tufos([(15, 18, 8), (12, 25, 5.8), (12, 30, 5), (15.5, 33, 4.2)], cab, 7))
    elif estilo in ("rabo", "curto"):
        t.colar(capsula((17, 20), (17, 24), 7.5, 5, cab))
    elif estilo == "mullet":                                  # cachos so na nuca, ate embaixo da orelha
        t.colar(tufos([(14.4, 18, 3.8), (13.4, 22, 3.3), (12.8, 26, 3.2), (13.4, 29.6, 3), (12.2, 32, 2.2), (15, 32, 2)], cab, 11))
    elif estilo in ("cachos", "topete"):                      # atras e raspado: o degrade entra depois do cabelo de cima
        nuca = capsula((17.5, 19), (17, 24), 7.2, 4.6, [pele[0], pele[0], pele[1]])
        t.colar(nuca)
    rosto = capsula((23, 22), (24, 26), 8.6, 7.2, pele)
    if estilo is None:                                        # careca, para o kit
        rosto = {**capsula((19, 20), (18, 23), 8.6, 6.4, pele), **rosto}
    if v.get("cheio"):                                        # bochecha e queixo mais largos
        rosto = {**capsula((23.5, 24), (24.5, 28), 8.7, 7.2, [pele[0], pele[1], pele[1]]), **rosto}
        capsula((25, 29.5), (27, 30.5), 5.2, 4.4, [pele[0], pele[1], pele[1]], rosto)
    elif v.get("chad"):                                       # maxilar quadrado e queixo para a frente
        for y in range(27, 38):
            for x in range(16 + max(0, y - 31), 34 - max(0, y - 36)):
                if y < 37 or x > 24: rosto[x, y] = pele[0] if y > 35 or x < 19 + (y - 27) * 0.3 else pele[2] if x > 30 and 31 < y < 35 else pele[1]
        for x, y in ((20, 27), (21, 28), (22, 29), (23, 30), (24, 31)): rosto[x, y] = rosto[x, y + 1] = pele[0]      # o rosto marcado
    else: capsula((26, 29), (27, 30), 4.6, 3.8, [pele[0], pele[1], pele[1]], rosto)
    for y in (25, 26):
        rosto[32, y] = pele[1]                                  # nariz
    if v.get("cheio"): rosto[33, 26] = pele[1]; rosto[33, 25] = pele[2]; rosto[32, 27] = pele[0]
    t.colar(rosto)
    if estilo in ("cachos", "topete"):
        for (x, y), c in nuca.items():
            if x < 17 and y > 21: t.ponto(x, y, pele[0])
    t.colar(capsula((17.5, 25), (17.5, 26), 2.2, 2, pele), None)       # orelha
    t.ponto(18, 26, pele[0]); t.ponto(17, 25, pele[0])

    branco, olho = BRANCO[2], v["iris"] if v.get("iris") and humor in ("normal", "bravo", "grito") else LINHA      # iris = olhos acesos
    if v.get("rosto", True):
        if humor == "normal":
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (23, 24, 25):
                    t.ponto(x, y, c)
            for x in (24, 25, 26, 27): t.ponto(x, 20 + (x > 25), cab[0])
            for x in (30, 31): t.ponto(x, 21, cab[0])
            for x in (26, 27, 28, 29): t.ponto(x, 30, pele[0])
            t.ponto(29, 29, pele[0])
        elif humor == "bravo":
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (23, 24):
                    t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 19 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 22 - i, cab[0])
            for x in range(25, 30):
                t.ponto(x, 29, LINHA); t.ponto(x, 30, branco); t.ponto(x, 31, LINHA)
        elif humor == "mordida":                                 # bocao aberto com presas de vampiro
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (22, 23): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 18 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 21 - i, cab[0])
            for y, x0, x1, c in ((27, 24, 31, LINHA), (28, 23, 32, VERMELHO[0]), (29, 23, 32, VERMELHO[0]), (30, 23, 32, VERMELHO[0]), (31, 24, 32, VERMELHO[1]), (32, 25, 31, VERMELHO[1]), (33, 25, 30, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
            for x in range(25, 32): t.ponto(x, 28, branco)
            for x in (25, 26, 30, 31): t.ponto(x, 29, branco)
            for x in (25, 31): t.ponto(x, 30, branco)
            for x in (26, 30): t.ponto(x, 32, branco)
        elif humor == "grito":                                   # bravo, com a boca toda aberta
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (22, 23): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 18 + i * 0.7, cab[0])
            for i, x in enumerate((30, 31)): t.ponto(x, 21 - i, cab[0])
            for y, x0, x1, c in ((27, 25, 31, LINHA), (28, 24, 32, branco), (29, 24, 33, VERMELHO[0]), (30, 24, 33, VERMELHO[0]), (31, 25, 32, VERMELHO[1]), (32, 26, 31, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
        elif humor == "riso":                                    # olhos fechados e boca aberta
            for x, y in ((24, 24), (25, 23), (26, 23), (27, 24), (30, 24), (31, 23)): t.ponto(x, y, olho)
            for x in (24, 25, 26, 27): t.ponto(x, 19 + (x in (24, 27)), cab[0])
            for y, x0, x1, c in ((28, 24, 30, LINHA), (29, 24, 30, branco), (30, 24, 30, VERMELHO[0]), (31, 25, 29, VERMELHO[1]), (32, 26, 28, LINHA)):
                for x in range(x0, x1 + 1): t.ponto(x, y, c)
        elif humor == "sono":                                    # dormindo: palpebras fechadas e boca aberta
            for x, y in ((24, 24), (25, 25), (26, 25), (27, 24), (30, 24), (31, 25)): t.ponto(x, y, olho)
            for x in (24, 25, 26): t.ponto(x, 19, cab[0])
            for x in (30, 31): t.ponto(x, 19, cab[0])
            for x, y, c in ((27, 29, LINHA), (28, 29, LINHA), (26, 30, LINHA), (27, 30, VERMELHO[0]), (28, 30, VERMELHO[0]), (29, 30, LINHA), (27, 31, LINHA), (28, 31, LINHA)): t.ponto(x, y, c)
        elif humor == "chad":                                    # olhar apertado de quem ja ganhou e um sorriso de canto
            for x in range(23, 28): t.ponto(x, 21, cab[0]); t.ponto(x, 22, cab[0])
            for x in (30, 31, 32): t.ponto(x, 21, cab[0]); t.ponto(x, 22, cab[0])
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)): t.ponto(x, 24, c)
            for x in (24, 25, 26, 27, 30, 31): t.ponto(x, 23, LINHA); t.ponto(x, 25, pele[0])
            for x, y in ((25, 31), (26, 31), (27, 31), (28, 31), (29, 31), (30, 30), (31, 29)): t.ponto(x, y, LINHA)
            for x in (27, 28, 29): t.ponto(x, 33, pele[0])
            t.ponto(29, 35, pele[0]); t.ponto(29, 36, pele[0])
        elif humor == "triste":                                  # sobrancelha caida, boca para baixo e uma lagrima
            for x, c in ((25, branco), (26, olho), (27, olho), (30, olho), (31, olho)):
                for y in (24, 25): t.ponto(x, y, c)
            for i, x in enumerate((23, 24, 25, 26, 27)): t.ponto(x, 22 - i * 0.6, cab[0])
            for i, x in enumerate((30, 31, 32)): t.ponto(x, 20 + i * 0.7, cab[0])
            for x, y in ((25, 32), (26, 31), (27, 30), (28, 30), (29, 30), (30, 31)): t.ponto(x, y, LINHA)
            for x, y, c in ((25, 27, AGUA[2]), (25, 28, AGUA[1]), (24, 28, AGUA[1]), (25, 29, AGUA[1])): t.ponto(x, y, c)
        else:                                                    # dor: olhos apertados
            for i, x in enumerate((24, 25, 26, 27)):
                t.ponto(x, 22 + i * 0.7, olho); t.ponto(x, 26 - i * 0.7, olho)
            t.ponto(30, 23, olho); t.ponto(31, 24, olho); t.ponto(30, 25, olho)
            t.colar(capsula((27, 30), (28, 30), 1.8, 1.6, VERMELHO))
    if v.get("sobrancelha"):                                  # uma linha a mais embaixo, para ficar grossa
        for x, y in {"normal": ((23, 21), (24, 21), (25, 21), (30, 20), (31, 20), (24, 20), (25, 20), (26, 20), (27, 20)), "riso": ((25, 20), (26, 20)),
                     "bravo": ((23, 20), (24, 21), (25, 21), (26, 22), (30, 21), (31, 20)), "grito": ((23, 19), (24, 20), (25, 20), (30, 20), (31, 19))}.get(humor, ()): t.ponto(x, y, cab[0])
    if v.get("barba_rala"):                                   # barba fechada, mas fina: a pele aparece por baixo
        for x in range(17, 32):                               # linha do maxilar, da orelha ao queixo
            fim = max([y for y in range(26, 36) if t.px[x, y] in pele], default=None)
            if fim is None: continue
            for k, forca in enumerate((0.8, 0.7, 0.42) if x > 24 else (0.68, 0.52, 0.3) if x > 18 else (0.52, 0.34)):
                if t.px[x, fim - k] in pele: t.ponto(x, fim - k, mistura(pele[0], cab[1], forca))
        for x, forca in ((24, 0.34), (25, 0.5)):              # do bigode ate o queixo
            for y in (29, 30, 31):
                if t.px[x, y] in pele: t.ponto(x, y, mistura(pele[1], cab[1], forca))
        for x in range(25, 32): t.ponto(x, 28, mistura(pele[0], cab[1], 0.55 if x in (25, 31) else 0.82))
        if humor == "normal":                                 # sorriso de canto
            for x in range(26, 32): t.ponto(x, 29, pele[1])
            for x in range(27, 31): t.ponto(x, 30, cor("#a34c3c"))
            t.ponto(26, 29, pele[0])
            for x in (23, 24, 25, 26, 27): t.ponto(x, 19, cab[0]); t.ponto(x, 20, cab[0] if x < 27 else pele[1])      # sobrancelha grossa
            for x in (30, 31): t.ponto(x, 19, cab[0]); t.ponto(x, 20, cab[0])
        if humor in ("normal", "bravo"):
            for y in (23, 24, 25) if humor == "normal" else (23, 24): t.ponto(30, y, branco)
    if v.get("oculos") == "fino":                             # armacao redonda fina e preta, com lente amarela
        metal, claro, lente = cor("#2a2631"), cor("#fff6c9"), cor("#f7c325")
        for x0, x1 in ((23, 28), (30, 33)):
            for x in range(x0, x1 + 1):
                for y in range(22, 27):
                    if t.px[x, y][3] and t.px[x, y] != LINHA: t.ponto(x, y, mistura(t.px[x, y], lente, 0.62))
        for x, y in ((24, 21), (25, 21), (26, 21), (27, 21), (23, 22), (28, 22), (22, 23), (22, 24), (22, 25), (29, 23), (29, 24), (29, 25), (23, 26), (28, 26), (24, 27), (25, 27), (26, 27), (27, 27),
                     (31, 21), (32, 21), (30, 22), (33, 22), (33, 23), (33, 24), (33, 25), (30, 26), (32, 27), (31, 27), (18, 23), (19, 23), (20, 23), (21, 23)): t.ponto(x, y, metal)
        for x, y in ((24, 22), (24, 23), (31, 22)): t.ponto(x, y, claro)
    elif v.get("oculos"):
        for x0, x1 in ((23, 28), (30, 33)):
            for x in range(x0, x1 + 1):
                t.ponto(x, 21, LINHA); t.ponto(x, 27, LINHA)
            for y in range(21, 28):
                t.ponto(x0, y, LINHA); t.ponto(x1, y, LINHA)
        for x in range(18, 23): t.ponto(x, 23, LINHA)
        t.ponto(29, 23, LINHA); t.ponto(24, 22, branco)
    if v.get("olhar"):                                        # na sombra, so os olhos bravos aparecem
        for x, y in ((23, 22), (24, 22), (24, 23), (25, 23), (26, 23), (27, 23), (25, 24), (26, 24), (27, 24), (26, 25), (30, 23), (31, 23), (32, 23), (32, 22), (33, 22), (30, 24), (31, 24), (30, 25)): t.ponto(x, y, v["olhar"])
    if v.get("barba"):
        for x in range(23, 31): t.ponto(x, 33, cab[1])
        for x in range(25, 30): t.ponto(x, 28, cab[1])

    if estilo == "black":
        t.colar(tufos([(15.5, 15, 4.6), (20.5, 13.6, 4.8), (26, 13.6, 4.2), (30, 15.2, 2.6)], cab, 8), None)
    elif estilo == "cacheado":
        t.colar(tufos([(16, 15, 5), (22, 12, 5.6), (28, 13, 5), (31, 16, 3.2), (15, 20, 3.4)], cab, 6))
    elif estilo == "longo":
        t.colar(tufos([(16, 14, 6), (22, 11.5, 6), (28, 13, 4.6), (14, 21, 4.4), (15, 28, 3.6)], cab, 9))
    elif estilo == "cachos":
        topo = {}
        for x, y, r in ((13, 16.4, 3.2), (14.5, 12.8, 3.8), (18.5, 10.4, 4), (23.5, 9.4, 4), (28.5, 10.4, 3.9), (31.6, 13.4, 3), (18, 15.4, 3.2), (22.5, 14, 3.4), (27, 14.2, 3), (30.6, 15.8, 1.8)): capsula((x, y), (x, y), r, r, [cab[1]] * 3, topo)
        for q in ((16, 7), (21, 5), (26, 5), (31, 8), (24, 17), (28, 17), (20, 18), (32, 17)): topo[q] = cab[1]      # pontas soltas
        for x, y in ((13, 16), (14, 12), (18, 9), (23, 7), (28, 8), (32, 12), (18, 14), (22, 12), (27, 13)):      # cada cacho e uma voltinha
            for g, tom in ((-100, 2), (-60, 2), (-20, 2), (20, 2), (60, 2), (120, 0), (160, 0), (200, 0)):
                q = tuple(round(k) for k in polar((x, y), g, 2.1 if tom else 2.6))
                if q in topo: topo[q] = cab[tom]
        t.colar(topo)
        tons_do_degrade = {15: 1, 16: 1, 17: 1, 18: 1, 19: 0.85, 20: 0.62, 21: 0.4, 22: 0.2}
        for x, y in {**nuca, **rosto}:                        # degrade: do cabelo ate a pele, em volta da orelha
            if y in tons_do_degrade and (x, y) not in topo and x < 21 - max(0, y - 18) * 0.6:
                t.ponto(x, y, mistura(pele[0], cab[0], tons_do_degrade[y]))
    elif estilo == "topete":                                  # ondulado, com volume em cima e uma mecha caindo na testa
        topo = dict.fromkeys(mancha((12.4, 17.4), (11.6, 13.6), (13, 10), (16.4, 7.8), (20, 7.4), (23.4, 5.6), (27.6, 5.8), (30.8, 7.8), (32.8, 11), (32.4, 14), (31, 15), (30.6, 17.6), (28.6, 18.8), (27.4, 16.4), (24.6, 15.2), (21.4, 16.4), (17.4, 17.4)), cab[1])
        for x, y in list(topo):                               # mechas em onda: clara em cima, escura embaixo
            onda = (y - 3.6 + math.sin((x - 11) * 0.42) * 1.6 + (x - 22) * 0.12) % 4
            if onda < 1 and y < 14 - abs(x - 23) * 0.16: topo[x, y] = cab[2]
            elif 2.4 < onda < 3.4 or (x, y + 1) not in topo: topo[x, y] = cab[0]
        t.colar(topo)
        tons_do_degrade = {14: 1, 15: 1, 16: 1, 17: 0.95, 18: 0.84, 19: 0.68, 20: 0.52, 21: 0.36, 22: 0.22, 23: 0.1}
        for x, y in {**nuca, **rosto}:                        # degrade: do cabelo ate a pele, em volta da orelha
            if y in tons_do_degrade and (x, y) not in topo and x < 20.5 - max(0, y - 17) * 0.55:
                t.ponto(x, y, mistura(pele[0], cab[0], tons_do_degrade[y]))
    elif estilo == "mullet":
        t.colar(tufos([(15.5, 15.6, 4), (19, 12, 4.6), (24, 10.6, 4.8), (28.6, 12.4, 4.2), (31.4, 15.6, 3), (22, 14.6, 3.2), (27, 16.4, 2.6)], cab, 12))
        for (x, y), c in rosto.items():                       # degrade do lado: some antes da orelha
            if 17 <= x < 24 - max(0, y - 18) * 0.7 and 17 <= y <= 23 and t.im.getpixel((x, y))[:3] in [q[:3] for q in pele]: t.ponto(x, y, mistura(pele[0], cab[0], (0.8, 0.7, 0.56, 0.42, 0.3, 0.18, 0.08)[y - 17]))
    elif estilo == "curto":
        topo = capsula((19, 17), (27, 17), 6.4, 5, cab)
        capsula((15, 18), (15, 22), 3.4, 2, cab, topo)
        t.colar(topo)
    elif estilo == "rabo":
        topo = capsula((20, 17), (26, 16.5), 7.4, 6, cab)
        capsula((14, 18), (16, 24), 3.4, 1.6, cab, topo)
        capsula((25, 16), (32, 21), 3, 1, cab, topo)
        for x in range(21, 27):
            topo.pop((x, 21), None); topo.pop((x, 22), None)
        t.colar(topo)
        for x, y in ((18, 13), (19, 12), (20, 12), (21, 11), (22, 11), (28, 14), (29, 15), (30, 16)): t.ponto(x, y, cab[2])
    if v.get("bone"):
        t.colar(capsula((17, 15), (27, 14.5), 6.8, 5.6, v["bone"]))
        t.colar(capsula((28, 18), (38, 19), 1.8, 1.2, v["bone"]))
        for x, y, c in ((26, 12, VERMELHO[1]), (27, 12, VERDE[1]), (28, 12, VERDE[1]), (26, 13, VERDE[1]),
                        (27, 13, VERDE[1]), (26, 14, VERDE[1]), (27, 14, VERDE[1]), (28, 14, VERDE[1]), (26, 15, VERDE[1])):
            t.ponto(x, y, c)
    return t.im


def cabeca_de(v, humor):
    """A cabeca da pessoa, desenhada por codigo ou por ela mesma, ja com o acessorio (gerar_acessorios.py)."""
    folha = v["cabeca"](humor) if v.get("cabeca") else cabeca(v, humor)
    if v.get("na_cabeca"): v["na_cabeca"](folha, (folha.width - 48) // 2, v)
    return folha


def cabeca_pronta(arquivo):
    """Cabeca que ja veio desenhada, em uma imagem de 48 x 48 olhando para a direita."""
    t = Tela(48, 48, 48)
    t.im.paste(Image.open(DESENHOS / arquivo).convert("RGBA"))
    t.px = t.im.load()
    return t


def cabeca_kevyn(humor):
    """Desenho que o Kevyn mandou. Ele ja e bravo: aqui so mudam a boca, a dor e os olhos acesos."""
    t = cabeca_pronta("kevyn-cabeca.png")
    pele, branco = PELES["bronze"], BRANCO[2]
    def pinta(*linhas):
        for x, y, cores in linhas:
            for i, c in enumerate(cores):
                if c != ".": t.ponto(x + i, y, {"p": pele[1], "s": pele[0], "L": LINHA, "w": branco, "v": VERMELHO[0], "r": VERMELHO[1], "o": OLHO_ACESO}[c])
    if humor == "aceso":                                         # os dois olhos brilhando em branco
        pinta((23, 20, "LL"), (23, 21, "LooLLLLL"), (23, 22, "LooooLoo"), (23, 23, "LooooLoo"), (24, 24, "LoooLoo"), (25, 25, "LLL"), (26, 30, "LLLL"))
    elif humor == "bravo":
        pinta((25, 29, ".LLLL"), (25, 30, "Lwwww"), (25, 31, ".LLLL"))
    elif humor == "dor":
        pinta((24, 20, "pLLppp"), (24, 21, "pppLLp"), (24, 22, "pLLppp"), (24, 23, "pppLLp"), (24, 24, "pppLLp"), (24, 25, "pLLppp"),
              (25, 28, ".LLLL"), (25, 29, "Lvvvv"), (25, 30, "Lrrrr"), (25, 31, ".LLLL"))
    return t.im


def cabeca_aninha(humor):
    """Desenho da propria Aninha, olhando para a direita. So a expressao muda aqui."""
    t = cabeca_pronta("aninha-cabeca.png")
    pele, traco, branco = PELES["palida"], cor("#1c100e"), BRANCO[2]
    def pinta(*linhas):
        for x, y, cores in linhas:
            for i, c in enumerate(cores):
                if c != ".": t.ponto(x + i, y, {"p": pele[1], "s": pele[0], "L": traco, "w": branco, "v": VERMELHO[0], "r": VERMELHO[1]}[c])
    if humor in ("bravo", "mordida"):
        pinta((22, 22, "LLpppppp"), (22, 23, "sLLLpppp"), (22, 24, "wwLLLLpp"), (22, 25, "pswwLLpp"), (22, 26, "ppsLLLpp"),      # sobrancelha caindo para a frente
              (25, 30, "ppLLLL"), (25, 31, "pLwwww"), (25, 32, "ppLLLL"))
    elif humor not in ("normal", "riso"):
        pinta((22, 22, "pppppppp"), (22, 23, "pLLppppp"), (22, 24, "pppLLLpp"), (22, 25, "pppLLLpp"), (22, 26, "pLLppppp"),      # olho apertado
              (25, 29, "pppLLL"), (25, 30, "ppLvvv"), (25, 31, "ppLrrr"), (25, 32, "pppLLL"))
    return t.im


def bufar(t, centro, giro, balanco):
    """Fumaca saindo da cabeca de quem esta com raiva: sobe sem parar, abrindo e sumindo."""
    fase, nuvem = balanco / (2 * math.pi), {}
    for i, (lado, abre) in enumerate(((-30, -7), (2, -1), (32, 6))):
        x, y = polar(centro, giro + lado, 18)
        for j in range(3):
            f = (fase + j / 3 + i * 0.37) % 1
            r = 4.6 * math.sin(math.pi * min(1, f * 0.8 + 0.2)) + 0.8
            cx, cy = x + abre * f + math.sin(f * 7 + i * 2) * 2.2, y - 25 * f
            for dx, dy, k in ((0, 0, 1), (-0.8, 0.3, 0.6), (0.7, -0.5, 0.65)): capsula((cx + dx * r, cy + dy * r), (cx + dx * r, cy + dy * r), r * k, r * k, VAPOR, nuvem)
    t.colar(nuvem, cor("#767c92"))
