"""Pessoas do fundo, piso e carteiras: o que varios lugares usam."""
import math

from PIL import Image, ImageFilter

from cenarios.base import A, ESCURO, L, Camada, cor, tons

# ---------- gente do fundo: alunos genericos, pequenos e sem rosto ----------
PELES = tons("#e8b48c", "#c98a5e", "#8a5638", "#6a3f2a")
CABELOS = tons("#1f1a24", "#4a2f22", "#2a2028", "#7a5230")


def aluno(c, x, y, i, sobe=0, bracos=(0, 0), sentado=False, dy=0, olha=0, fundo=None, some=0.0):
    """x = meio do corpo, y = chao. bracos = altura das maos (0 = soltos, 1 = para cima)."""
    pele, cabelo = PELES[(i * 7 + 1) % 4], CABELOS[(i * 5) % 4]
    manga = cor("#8cc030") if i % 3 == 0 else cor("#2f9e53") if i % 3 == 1 else cor("#eef2f8")
    calca = (cor("#3f5f94"), cor("#2b2a36"), cor("#5b6070"))[i % 3]
    f = Camada(); d, y = f, y - sobe
    quadril = y - (6 if sentado else 12)
    if sentado:
        d.ret(x - 4, quadril - 1, x + 4, quadril + 2, calca); d.ret(x - 4, quadril + 2, x - 2, y, calca); d.ret(x + 2, quadril + 2, x + 4, y, calca)
    else:
        abre = 1 if sobe > 2 else 0
        d.ret(x - 4 - abre, quadril, x - 1 - abre, y - 1, calca); d.ret(x + 1 + abre, quadril, x + 4 + abre, y - 1, calca)
        d.ret(x - 5 - abre, y - 1, x - 1 - abre, y, cor("#e9edf5")); d.ret(x + 1 + abre, y - 1, x + 5 + abre, y, cor("#e9edf5"))
    ombro = quadril - 10 + dy
    d.ret(x - 4, ombro, x + 4, quadril, cor("#eef2f8")); d.ret(x - 4, quadril - 2, x + 4, quadril - 1, manga)
    d.ret(x + 1, ombro + 3, x + 2, ombro + 4, cor("#2f9e41"))
    for lado, alto in zip((-1, 1), bracos):
        ox, cy = x + lado * 5, ombro + 5 - alto * 8
        mx, my = x + lado * (6 + (1 if 0.2 < alto < 0.8 else 0)), ombro + 10 - alto * 19
        d.linha([(ox, ombro + 1), (ox + lado, cy)], manga, 3); d.linha([(ox + lado, cy), (mx, my)], pele, 2); d.ret(mx - 1, my - 1, mx + 1, my + 1, pele)
    cab = ombro - 4
    d.bola(x + olha, cab, 4, 4, pele)
    d.d.pieslice((x - 5 + olha, cab - 6, x + 5 + olha, cab + 4), 180, 360, fill=cabelo)
    if i % 4 == 1: d.ret(x - 5 + olha, cab - 1, x - 4 + olha, cab + 6, cabelo); d.ret(x + 4 + olha, cab - 1, x + 5 + olha, cab + 6, cabelo)
    if i % 4 == 2: d.bola(x + olha, cab - 3, 6, 4, cabelo)
    if i % 5 == 3: d.ret(x - 5 + olha, cab - 3, x + 5 + olha, cab - 2, cor("#d63a42"))
    masc = f.im.getchannel("A")
    base = Image.new("RGBA", (L, A), cor("#231d30")); base.putalpha(masc.filter(ImageFilter.MaxFilter(3)))
    base.alpha_composite(f.im)
    if some:                                                     # apaga um pouco, para ficar atras da luta
        limpo = base.getchannel("A"); base = Image.blend(base, Image.new("RGBA", (L, A), fundo), some); base.putalpha(limpo)
    c.im.alpha_composite(base)


# ---------- gente de perto: maior que os alunos do fundo, para lugares fechados ----------
def colega(c, x, y, i, k=2.2, bracos=(0, 0), sentado=False, sobe=0, dy=0, olha=0, celular=False, fundo=None, some=0.0):
    """Aluno generico com uns 34 x k de altura. Os parametros sao os mesmos de aluno()."""
    pele, cabelo = PELES[(i * 7 + 1) % 4], CABELOS[(i * 5) % 4]
    manga = (cor("#8cc030"), cor("#2f9e53"), cor("#dfe5ee"))[i % 3]
    calca = (cor("#3f5f94"), cor("#2f2d3c"), cor("#5b6070"))[(i // 2) % 3]
    branco, sombra = cor("#eef2f8"), cor("#c3cbdb")
    f = Camada(); y = y - sobe
    quadril = y - (9 if sentado else 15) * k
    for s in (-1, 1):
        x0, x1 = sorted((x + s * 0.4 * k, x + s * 3.8 * k))
        f.ret(x0, quadril - 1, x1, y - k, calca); f.ret(x0 - (0.5 * k if s < 0 else 0), y - 1.3 * k, x1 + (0.5 * k if s > 0 else 0), y, cor("#e9edf5"))
    if sentado: f.ret(x - 4 * k, quadril - 1, x + 4 * k, quadril + 1.6 * k, calca)
    ombro = quadril - 11 * k + dy
    f.poli([(x - 4.4 * k, ombro + k), (x - 3 * k, ombro), (x + 3 * k, ombro), (x + 4.4 * k, ombro + k), (x + 3.9 * k, quadril), (x - 3.9 * k, quadril)], branco)
    f.poli([(x + 2 * k, ombro + k), (x + 4.4 * k, ombro + k), (x + 3.9 * k, quadril), (x + 2.4 * k, quadril)], sombra)
    f.linha([(x - 1.5 * k, ombro), (x, ombro + k), (x + 1.5 * k, ombro)], manga, 2)
    f.ret(x + 1.2 * k, ombro + 3 * k, x + 2 * k, ombro + 4 * k, cor("#2f9e41"))
    larg = max(3, round(2.3 * k))
    for s, alto in zip((-1, 1), bracos):
        ox, oy = x + s * 4.2 * k, ombro + 1.4 * k
        if celular: cx, cy, mx, my = ox + s * 0.6 * k, oy + 4.6 * k, x + s * 0.9 * k, oy + 4 * k
        else:
            a = math.radians(8 + alto * 150); cx, cy = ox + s * math.sin(a) * 4.6 * k, oy + math.cos(a) * 4.6 * k
            a = math.radians(4 + alto * 168); mx, my = cx + s * math.sin(a) * 4.4 * k, cy + math.cos(a) * 4.4 * k
        f.linha([(cx, cy), (mx, my)], pele, larg - 1); f.bola(mx, my, larg * 0.6, larg * 0.6, pele)
        f.linha([(ox, oy), (cx, cy)], manga, larg); f.bola(ox, oy, larg / 2, larg / 2, manga); f.bola(cx, cy, larg / 2 - 0.5, larg / 2 - 0.5, manga)
    if celular: f.ret(x - 1.1 * k, ombro + 3.6 * k, x + 1.1 * k, ombro + 6 * k, cor("#27303f"))
    cab, h = ombro - 4 * k, x + olha * 0.5 * k
    f.ret(x - 1.2 * k, cab + 2 * k, x + 1.2 * k, ombro + 1, pele)
    if i % 4 == 1:
        for s in (-1, 1): a, b = sorted((h + s * 2.5 * k, h + s * 4.5 * k)); f.d.rounded_rectangle((a, cab - 2 * k, b, ombro + 2.6 * k), 0.9 * k, fill=cabelo)
    if i % 4 == 2: f.bola(h, cab - 1.6 * k, 5.4 * k, 4.6 * k, cabelo)
    f.bola(h, cab, 3.5 * k, 3.9 * k, pele)
    f.d.pieslice((h - 4 * k, cab - 5 * k, h + 4 * k, cab + 3.4 * k), 180, 360, fill=cabelo)
    f.ret(h - 3.4 * k, cab - 1.2 * k, h + 3.4 * k, cab - 0.6 * k, cabelo)
    for s in (-1, 1): e = h + olha * 0.8 * k + s * 1.5 * k; f.ret(e - 0.3 * k, cab + 0.4 * k, e + 0.3 * k, cab + 1.4 * k, ESCURO)
    if i % 5 == 3: f.ret(h - 4 * k, cab - 2.4 * k, h + 4 * k, cab - 1.2 * k, cor("#d63a42"))
    masc = f.im.getchannel("A")
    base = Image.new("RGBA", (L, A), cor("#231d30")); base.putalpha(masc.filter(ImageFilter.MaxFilter(3)))
    base.alpha_composite(f.im)
    if some:
        limpo = base.getchannel("A"); base = Image.blend(base, Image.new("RGBA", (L, A), fundo), some); base.putalpha(limpo)
    c.im.alpha_composite(base)


def piso(c, y0, base, junta, vao=64, alto=9, claro=None, cresce=1.42):
    """Piso de placas em perspectiva, visto de frente."""
    c.ret(0, y0, L, A, base)
    ys, h = [y0], alto
    while ys[-1] < A: ys.append(ys[-1] + h); h *= cresce
    em = lambda x, y: x + (x - 320) * 0.5 * (y - y0) / (A - y0)
    xs = list(range(320 - vao * 9 // 2 - vao * 2, 320 + vao * 9 // 2 + vao * 2 + 1, vao))
    if claro:
        for j, (a, b) in enumerate(zip(ys, ys[1:])):
            for i, (x, w) in enumerate(zip(xs, xs[1:])):
                if (i + j) % 2: c.poli([(em(x, a), a), (em(w, a), a), (em(w, b), b), (em(x, b), b)], claro)
    for y in ys[1:]: c.linha([(0, y), (L, y)], junta)
    for x in xs: c.linha([(x, y0), (em(x, A), A)], junta)


def carteira(c, x, y, i=0):
    """Carteira escolar vista por tras: encosto preto furadinho e pranchinha branca."""
    ferro, preto = cor("#4a5060"), cor("#23222c")
    for s in (-1, 1):
        c.linha([(x + s * 11, y - 26), (x + s * 13, y - 1)], ferro, 3); c.linha([(x + s * 13, y - 1), (x + s * 8, y)], ferro, 2)
    c.linha([(x - 12, y - 10), (x + 12, y - 10)], ferro, 2)
    c.linha([(x + 15, y - 34), (x + 15, y - 24)], ferro, 3)
    c.ret(x - 14, y - 29, x + 14, y - 24, preto, cor("#121118"))
    c.poli([(x + 6, y - 40), (x + 30, y - 40), (x + 33, y - 34), (x + 17, y - 34), (x + 15, y - 37), (x + 6, y - 37)], cor("#f1eee4"), cor("#6e6a62"))
    c.d.rounded_rectangle((x - 14, y - 56, x + 14, y - 32), 3, fill=preto, outline=cor("#121118"))
    c.linha([(x - 11, y - 54), (x + 11, y - 54)], cor("#4a4858"))
    for a in range(-9, 10, 6):
        for b in (48, 42, 37): c.ret(x + a, y - b, x + a + 1, y - b + 1, cor("#8b90a0"))
    if i % 3 == 1: c.d.rounded_rectangle((x - 9, y - 40, x + 9, y - 18), 3, fill=cor("#3a5fa8"), outline=ESCURO); c.ret(x - 5, y - 30, x + 5, y - 23, cor("#2c4a88"), ESCURO)   # mochila
