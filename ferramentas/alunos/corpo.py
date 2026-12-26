"""Monta o corpo inteiro em uma pose: desenhar(visual, **pose)."""
import math

from PIL import Image

from alunos.base import BRANCO, CHAO, CINZA, COSTURA, CX, LINHA, VERDE, VERMELHO, Tela, capsula, dobra, polar
from alunos.cabeca import bufar, cabeca_de, estampar, luva

# ---------------------------------------------------------------- corpo
LOGO = ("rgg", "gg.", "ggg", "gg.")
POSE = dict(quadril=(0, -37), tronco=6, cabeca=3, pe_perto=(-13, -3), pe_longe=(13, -3), mao_perto=(11, -42),
            mao_longe=(27, -61), pe_ang=(0, 0), balanco=0.0, humor="normal", item=None, efeito=None, fundo=None, costas=True,
            cotovelo=(1, 1), olha_tras=False, troca=None)


def por_cabeca(t, v, p, centro):
    """So gira em quedas; em angulos pequenos fica inteira, mais nitida."""
    folha = cabeca_de(v, p["humor"])
    borda, vira = (folha.width - 48) // 2, p.get("olha_tras", False)
    if vira: folha = folha.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if abs(p["cabeca"]) > 14: folha = folha.rotate(-p["cabeca"], Image.NEAREST, center=(23 + borda + vira, 24 + borda))
    ox, oy = round(centro[0] - 23) - borda - vira, round(centro[1] - 24) - borda
    fp = folha.load()
    for y in range(folha.height):
        for x in range(folha.width):
            if fp[x, y][3]: t.ponto(ox + x, oy + y, fp[x, y])


def desenhar(v, **mudancas):
    p = {**POSE, **mudancas}
    if p["troca"]: v = {**v, **p["troca"]}                      # visual so deste quadro: sem luvas, cabelo maior, so a sombra...
    t = Tela()
    P = lambda c: (CX + c[0], CHAO + c[1])
    quadril = P(p["quadril"])
    ombro = polar(quadril, p["tronco"], 25)
    centro = polar(ombro, p["cabeca"], 11)
    if v.get("so_cabeca"):                                      # para o modo Cabecao (gerar_acessorios.py)
        por_cabeca(t, v, p, centro)
        return t.im
    escuro = lambda s: [tuple(int(c * 0.72) for c in k[:3]) + (255,) for k in s]
    camisa, punho, calca, pele = v["camisa"], v["punho"], v["calca"], v["pele"]
    # braco e perna de tras: pele muito clara com a sombra normal parece de outra cor
    pele_fundo = [tuple(int(c * v.get("sombra_pele", 0.72)) for c in k[:3]) + (255,) for k in pele]
    manga = v.get("manga", camisa)
    a = math.radians(p["tronco"])
    moletom = v.get("moletom")
    contorno = v.get("contorno_pele", LINHA)
    magro = v.get("magro", 1)                                # grossura dos bracos e das pernas: 1 e o normal

    def local(u, w):
        """u = altura a partir do quadril; w = para a frente do peito."""
        return quadril[0] + math.sin(a) * u + math.cos(a) * w, quadril[1] - math.cos(a) * u + math.sin(a) * w

    def braco(mao, desloc, fundo):
        f = escuro if fundo else (lambda s: s)
        o = local(23, desloc)
        cot, pul = dobra(o, P(mao), 13, 13, p["cotovelo"][fundo])
        tom = pele_fundo if fundo else pele
        t.colar(capsula(cot, pul, 3.4 * magro, 2.8 * magro, tom), contorno)
        t.colar(capsula(pul, pul, *[v.get("mao", 3.5)] * 2, tom), contorno)
        if v.get("dedos"):
            g = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
            for lado, ao_longo in ((-1.4, 0.4), (-1.4, 1.4), (1, 0.6), (1, 1.6)):
                t.ponto(*polar(polar(pul, g, ao_longo), g + 90, lado), tom[0])
        if moletom:                                             # manga larga, dobrada logo depois do cotovelo
            fim = (cot[0] + (pul[0] - cot[0]) * 0.12, cot[1] + (pul[1] - cot[1]) * 0.12)
            liso = [f(manga)[0], f(manga)[1], f(manga)[1]]
            peca = capsula(cot, fim, 5, 4.4, liso)
            t.colar(capsula(o, cot, 5.4, 5.2, liso, peca), COSTURA)
            g = math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1]))
            for i in range(-4, 5): t.ponto(*polar(polar(fim, g, 1.6), g + 90, i), f(manga)[0])
            return pul
        if v.get("social"):                                     # manga ate o pulso, com o punho abotoado
            no = lambda k: (cot[0] + (pul[0] - cot[0]) * k, cot[1] + (pul[1] - cot[1]) * k)
            t.colar(capsula(no(0.62), no(0.76), 4.1, 3.9, f(punho)))
            peca = capsula(cot, no(0.6), 4.7, 4.1, f(manga))
            t.colar(capsula(o, cot, 5.1, 4.8, f(manga), peca))
            for k in (-1, 0, 1): t.ponto(cot[0] + k, cot[1] + abs(k) - 1, f(manga)[0])       # dobra do cotovelo
            return pul
        if v.get("luvas"): luva(t, pul, math.degrees(math.atan2(pul[0] - cot[0], cot[1] - pul[1])), f(v["luvas"]), f(v.get("faixa", BRANCO)))
        t.colar(capsula(o, cot, 3.6 * magro, 3.5 * magro, tom))
        k = 0.72
        meio = (o[0] + (cot[0] - o[0]) * k, o[1] + (cot[1] - o[1]) * k)
        ini = (o[0] + (cot[0] - o[0]) * (k - 0.14), o[1] + (cot[1] - o[1]) * (k - 0.14))
        t.colar(capsula(ini, meio, 4.6 * magro, 4.8 * magro, f(punho)))
        peca = capsula(o, ini, 5 * magro, 4.8 * magro, f(manga))
        if v.get("estampa"): estampar(peca, f(manga), v["estampa"], f, o)
        t.colar(peca)
        return pul

    def perna(pe, desloc, ang, fundo):
        f = escuro if fundo else (lambda s: s)
        q = (quadril[0] + desloc, quadril[1])
        joe, tor = dobra(q, P(pe), 18, 17.5, -1)
        if v["corte"] == "sino":                                # boca de sino: abre do joelho ate o chao e cobre o calcanhar
            g, k = math.radians(ang), [tuple(int(c * 0.94) for c in m[:3]) + (255,) for m in calca] if fundo else calca
            fx, fy = tor[0] - joe[0], tor[1] - joe[1]
            comp = max(1, math.hypot(fx, fy)); fx, fy = fx / comp, fy / comp
            peca = capsula(q, joe, 6.8, 6.2, k)
            for y in range(int(min(joe[1], tor[1])) - 14, int(max(joe[1], tor[1])) + 15):
                for x in range(int(min(joe[0], tor[0])) - 14, int(max(joe[0], tor[0])) + 15):
                    s, n = (x - joe[0]) * fx + (y - joe[1]) * fy, (x - joe[0]) * fy - (y - joe[1]) * fx
                    if (y - tor[1]) * math.cos(g) - (x - tor[0]) * math.sin(g) > 3.1: continue      # nada passa da sola
                    meia = 6.2 + 2.9 * max(0, s / comp) ** 1.4
                    if 0 <= s <= comp + 2.6 and -meia + 1 <= n <= meia: peca[x, y] = k[0] if n < -meia * 0.42 else k[2] if n > meia * 0.35 else k[1]
            t.colar(peca)
            bico = capsula((tor[0] + 1.5 * math.cos(g), tor[1] + 1.5 * math.sin(g)), (tor[0] + 8.6 * math.cos(g), tor[1] + 8.6 * math.sin(g)), 3.1, 3, v["tenis"])
            t.colar(bico)
            return
        if v["corte"] == "curta":
            t.colar(capsula(joe, tor, 4.4, 3.2, pele_fundo if fundo else pele))
            meia = (joe[0] + (tor[0] - joe[0]) * 0.66, joe[1] + (tor[1] - joe[1]) * 0.66)
            t.colar(capsula(meia, tor, 3.7, 3.3, f(BRANCO)))
            fim = (q[0] + (joe[0] - q[0]) * 0.72, q[1] + (joe[1] - q[1]) * 0.72)
            t.colar(capsula(q, fim, 6.6, 6.4, f(calca)))
        elif v["corte"] == "larga":                             # sobra pano: cai reta e faz dobra em cima do tenis
            peca = capsula(joe, tor, 6.7, 6.3, f(calca))
            capsula(q, joe, 7.1, 6.7, f(calca), peca)
            t.colar({c: k for c, k in peca.items() if (c[1] - tor[1]) * math.cos(math.radians(ang)) - (c[0] - tor[0]) * math.sin(math.radians(ang)) < 1.6})
            for k, w in ((0.62, 4), (0.8, 5)):
                for i in range(-w, w - 1): t.ponto(joe[0] + (tor[0] - joe[0]) * k + i, joe[1] + (tor[1] - joe[1]) * k + (i + 9) % 3 * 0.6, f(calca)[0])
        else:
            peca = capsula(joe, tor, 5.2 * magro, 4.3 * magro, f(calca))
            capsula(q, joe, 6.4 * magro, 5.4 * magro, f(calca), peca)
            t.colar(peca)
        # tenis
        g = math.radians(ang)
        calc = (tor[0] - 2.5 * math.cos(g), tor[1] - 2.5 * math.sin(g))
        bico = (tor[0] + 8 * math.cos(g), tor[1] + 8 * math.sin(g) + 0.6)
        t.colar(capsula(calc, bico, 3.3, 2.5, f(v["tenis"])))
        for i in range(-4, 11):
            t.ponto(tor[0] + i * math.cos(g) - math.sin(g) * 2.4, tor[1] + i * math.sin(g) + math.cos(g) * 2.4, f(v.get("sola", BRANCO))[2])
        for i in (2, 4):
            t.ponto(tor[0] + i * math.cos(g), tor[1] - 2 + i * math.sin(g), f(v.get("cadarco", VERDE))[1])

    # ---- de tras para a frente
    if p["fundo"]: p["fundo"](t, P, atras=False)
    if v["cabelo"] == "rabo":
        ini = polar(centro, p["cabeca"] - 62, 9)
        for i in range(1, 6):
            fim = (ini[0] - 2.6, ini[1] + 3 + math.sin(p["balanco"] + i) * 1.3)
            t.colar(capsula(ini, fim, 3.6 - i * 0.35, 3.3 - i * 0.4, v["cor_cabelo"]), LINHA)
            ini = fim
        t.colar(capsula(polar(centro, p["cabeca"] - 62, 8.6), polar(centro, p["cabeca"] - 62, 8.6), 2, 2, VERDE), None)
    braco(p["mao_longe"], 5, True)
    perna(p["pe_longe"], 3, p["pe_ang"][1], True)
    if v.get("mochila") and p["costas"]:
        t.colar(capsula(local(20, -11), local(7, -12), 6, 6.6, v["mochila"]))
        t.colar(capsula(local(9, -14), local(7, -14), 3, 3, [v["mochila"][0], v["mochila"][0], v["mochila"][1]]), None)
    perna(p["pe_perto"], -3, p["pe_ang"][0], False)

    if moletom and not v.get("careca"): t.colar(capsula(local(20, -8), local(15, -9.5), 5, 5.2, [camisa[0], camisa[1], camisa[1]]), COSTURA)          # capuz caido nas costas
    # o moletom passa do quadril; agachando ou levantando a perna, ele sobe
    alto = min(-p["quadril"][1], 40)
    barra = max(5, 12.5 - max(0, 33 - alto) * 0.45 - max(0, -12 - max(p["pe_perto"][1], p["pe_longe"][1] - 6)) * 0.3) if moletom else 0
    # camiseta: pinta pixel a pixel no sistema do tronco, para girar sem furos
    peca = {}
    for y in range(int(quadril[1]) - 36, int(quadril[1]) + 36):
        for x in range(int(quadril[0]) - 38, int(quadril[0]) + 38):
            dx, dy = x - quadril[0], y - quadril[1]
            u, w = math.sin(a) * dx - math.cos(a) * dy, math.cos(a) * dx + math.sin(a) * dy
            if not -max(4.5, barra) <= u <= 26.5:
                continue
            meia = 8.2 + v.get("largo", 0) + max(0, 4 - abs(u - 19)) * 0.35 - max(0, u - 23) * 1.3
            if moletom: meia = 9.4 + v.get("largo", 0) * min(1, max(0, u - 4) / 10) + max(0, 14 - u) * 0.13 - max(0, u - 21) * 0.9
            if abs(w) > meia:
                continue
            c = camisa[1]
            if w < -meia * 0.45 or u < -2.6: c = camisa[0]
            elif w > meia * 0.25 and u > 8 and not moletom: c = camisa[2]
            if moletom:
                c = camisa[0] if w < -meia * 0.72 else camisa[1]
                if -barra + 3 <= u < -barra + 4: c = COSTURA            # costura da barra
            if v.get("barra") and u < 7 + w * 0.35: c = v["barra"][1] if w > -meia * 0.45 else v["barra"][0]
            if v.get("estampa"): c = (v["estampa"](u, w) or camisa)[camisa.index(c)]
            peca[x, y] = c
    for w in () if moletom else (-2, 0, 1):                      # dobras do tecido
        for u in (2, 3):
            x, y = local(u + w, w * 2 - 1)
            if (round(x), round(y)) in peca and not v.get("barra"): peca[round(x), round(y)] = camisa[0]
    t.colar(peca, COSTURA if moletom else LINHA)
    if v.get("logo", True):
        for i, linha in enumerate(LOGO):
            for j, k in enumerate(linha):
                if k != ".":
                    t.ponto(*local(18 - i, 2 + j), v["cor_logo"] if v.get("cor_logo") else VERMELHO[1] if k == "r" else VERDE[1])
        for j in range(3): t.ponto(*local(13, 2 + j), CINZA[1])
    t.colar(capsula(local(24, 1), polar(ombro, p["cabeca"], 3.5), 3.4, 3.2, [pele[0], pele[0], pele[1]]))   # pescoco
    if v.get("careca"):                                        # moletom sem capuz: so a gola redonda
        t.colar(capsula(local(24, -4.6), local(23.6, 5), 1.8, 1.7, [camisa[0]] * 3), COSTURA)
    elif moletom:                                                # gola do capuz e os cordoes
        t.colar(capsula(local(23.5, -5), local(23, 6), 3.2, 2.6, [camisa[1]] * 3), COSTURA)
        for u in range(13, 22): t.ponto(*local(u, 4.6), COSTURA)
        for u in (21, 20, 19, 18): t.ponto(*local(u, 6), CINZA[2])
    if v.get("social"):                                        # carreira de botoes e colarinho aberto
        for u in range(-3, 22): t.ponto(*local(u, 3.6), camisa[0])
        for u in (0, 5, 10, 15): t.ponto(*local(u, 4.8), BRANCO[2])
        t.colar(capsula(local(23.6, 6.6), local(20.4, 6), 1.5, 1, [camisa[1], camisa[2], camisa[2]]), camisa[0])
        t.colar(capsula(local(24.6, -4), local(21.2, 1.6), 1.9, 1.3, [camisa[1], camisa[2], camisa[2]]), camisa[0])
    for i in () if moletom or v.get("social") else range(-5, 7):                    # gola
        x, y = local(24.4 - (0 if abs(i - 0.5) > 3.6 else 1), i * 0.9 + 0.6)
        t.ponto(x, y, punho[1]); t.ponto(x, y + 1, punho[0])
    if v.get("mochila"):
        for u in range(8, 25): t.ponto(*local(u, -3.6 + (u - 16) * 0.05), v["mochila"][1]); t.ponto(*local(u, -4.6), v["mochila"][0])
    if v.get("no_peito"): v["no_peito"](t, local)

    por_cabeca(t, v, p, centro)
    if v.get("fumaca"): bufar(t, centro, p["cabeca"], p["balanco"])

    if p["efeito"]: p["efeito"](t, P, atras=True)
    pul = braco(p["mao_perto"], -3, False)
    if p["item"]: p["item"](t, pul, v)
    if p["efeito"]: p["efeito"](t, P, atras=False)
    return t.im
