"""A quadra coberta."""
import math

from PIL import Image, ImageDraw

from cenarios.base import A, L, MATA, Camada, cor, tira, tons
from cenarios.gente import aluno

# ---------------------------------------------------------------- Quadra
def quadra():
    e = Camada(41)
    for i, t in enumerate(tons("#a8d8fa", "#c9e8fc", "#e6f5fd")): e.ret(0, i * 46, L, A, t)
    for x in range(-10, L + 20, 40): e.copa(x, 156, 30, 20, MATA, 9)
    e.ret(0, 168, L, 210, cor("#d8b98a"))

    r = Camada(42)
    cx, ybase = 320, 128
    arcos = [(178, 92), (232, 118), (300, 152), (392, 200)]
    # telhado: faixas entre os arcos
    masc = Image.new("L", (L, A), 0); md = ImageDraw.Draw(masc)
    md.rectangle((0, 0, L, ybase), fill=255); md.ellipse((cx - arcos[0][0], ybase - arcos[0][1], cx + arcos[0][0], ybase + arcos[0][1]), fill=0)
    for x0, x1 in ((0, cx - arcos[1][0] - 8), (cx + arcos[1][0] + 8, L)): md.rectangle((x0, 100, x1, ybase), fill=0)
    teto = Camada(43)
    for (rx, ry), t in zip(reversed(arcos), tons("#b9ad97", "#d2c6ae", "#e6dcc6", "#f3ebd9")): teto.bola(cx, ybase, rx + 40, ry + 24, t)
    for g in range(-90, 91, 12):
        a = math.radians(g); teto.linha([(cx + math.sin(a) * arcos[0][0], ybase - math.cos(a) * arcos[0][1]), (cx + math.sin(a) * 460, ybase - math.cos(a) * 240)], cor("#4c8a2c"), 2)
    r.im.paste(teto.im, (0, 0), masc)
    for rx, ry in arcos:                                         # trelicas verdes
        n, esp = 56, 7 + rx * 0.02
        P = lambda g, k: (cx + math.sin(g) * (rx + k), ybase - math.cos(g) * (ry + k))
        gs = [math.radians(-94 + 188 * i / n) for i in range(n + 1)]
        for i, (a, b) in enumerate(zip(gs, gs[1:])): r.linha([P(a, 0 if i % 2 else esp), P(b, esp if i % 2 else 0)], cor("#3f7a24"))
        for k in (0, esp): r.linha([P(g, k) for g in gs], cor("#63ad2f"), 2)
    # parede do fundo com cobogo
    r.d.pieslice((cx - 178, ybase - 92, cx + 178, ybase + 92), 180, 360, fill=cor("#3a3b46"))
    r.ret(cx - 178, ybase, cx + 178, 204, cor("#3a3b46")); r.ret(cx - 178, 150, cx + 178, 153, cor("#25262f"))
    for x in range(cx - 168, cx + 168, 8):
        for y in range(44, 146, 8):
            u, w = (x + 3 - cx) / 170, (y + 3 - ybase) / 86
            if (y >= ybase or u * u + w * w < 0.93) and y < 142:
                r.ret(x, y, x + 5, y + 5, cor("#b8c6f2") if y < 112 else cor("#8fb68a") if y < 128 else cor("#6d9468"))
    for x in (cx - 90, cx + 82): r.ret(x, ybase - 78, x + 8, 204, cor("#4b4c59"), cor("#25262f"))
    r.ret(cx - 176, 100, cx + 176, 105, cor("#4b4c59")); r.d.arc((cx - 178, ybase - 92, cx + 178, ybase + 92), 180, 360, fill=cor("#25262f"), width=4)
    # pilares verdes, arquibancada na direita e grade na esquerda
    for k in range(4): r.ret(cx + 180, 168 + k * 9, L, 204, tons("#5a5c6b", "#4c4e5c", "#40414e", "#343541")[k]); r.linha([(cx + 180, 168 + k * 9), (L, 168 + k * 9)], cor("#7d8092"))
    r.ret(0, 186, cx - 180, 204, cor("#40414e")); r.linha([(0, 186), (cx - 180, 186)], cor("#7d8092"))
    for x in range(cx + 196, L, 14): r.linha([(x, 148), (x, 168)], cor("#8f96a6"))
    for y in (148, 158): r.linha([(cx + 196, y), (L, y)], cor("#8f96a6"))
    p = Camada(45)                                               # na frente da torcida
    for x in range(4, cx - 180, 14): p.linha([(x, 160), (x, 186)], cor("#8f96a6"))
    for y in (160, 172): p.linha([(0, y), (cx - 180, y)], cor("#8f96a6"))
    for s in (-1, 1):
        for d, w in ((186, 13), (240, 17), (304, 20)):
            x = cx + s * d
            p.poli([(x - w * 0.5, 204), (x - w * 0.5, 112), (x + s * w * 0.9 + (w * 0.5 if s > 0 else -w * 0.5), 106), (x + w * 0.5, 204)] if s > 0 else [(x + w * 0.5, 204), (x + w * 0.5, 112), (x - w * 1.4, 106), (x - w * 0.5, 204)], cor("#8ed32f"), cor("#4c8a2c"))
            p.linha([(x - w * 0.5 + 2, 116), (x - w * 0.5 + 2, 203)], cor("#b9ee62"), 2)
    # tabela e gol
    for x in (311, 327): p.linha([(x, 146), (x, 203)], cor("#e9edf5"), 2)
    for y in range(152, 200, 10): p.linha([(311, y), (328, y + 8)], cor("#aab2c4"))
    p.ret(292, 112, 348, 146, cor("#f8fafc"), cor("#59606f")); p.ret(309, 126, 331, 141, None, cor("#d8323c")); p.ret(310, 127, 330, 140, None, cor("#d8323c"))
    p.linha([(312, 146), (328, 146)], cor("#f0562e"), 2)
    for y in range(170, 204, 5): p.linha([(276, y), (364, y)], cor("#7b7e90"))
    for x in range(276, 365, 6): p.linha([(x, 170), (x, 203)], cor("#7b7e90"))
    p.ret(272, 165, 368, 168, cor("#ffffff"), cor("#8f96a6")); p.ret(272, 165, 275, 204, cor("#ffffff"), cor("#8f96a6")); p.ret(365, 165, 368, 204, cor("#ffffff"), cor("#8f96a6"))

    def rede(fase):
        c = Camada()
        for k in range(5):
            v = math.sin(fase + k * 0.3)
            c.linha([(4 + k * 4, 3), (5 + k * 3.4 + v * 0.8, 7), (6 + k * 3 + v * 1.8, 12)], cor("#ffffff"))
        return c

    # torcida: na beira da quadra, na arquibancada (direita) e atras da grade (esquerda)
    beira = [(x, 203, False) for x in (156, 173, 189, 211, 246, 262, 382, 398, 422, 439, 455, 478)]
    degrau = [(527, 186, True), (543, 195, True), (541, 177, True), (582, 186, True), (598, 195, True), (596, 177, True), (612, 186, True)]
    grade = [(34, 187, False), (50, 187, False), (98, 187, False), (112, 187, False)]
    gente = sorted(degrau) + grade + beira
    muro = cor("#3a3b46")

    def torcida(fase):
        c = Camada()
        for i, (x, y, sentado) in enumerate(gente):
            g = fase + i * 2.4
            bate = i % 4 == 2 and math.sin(g) > 0
            aluno(c, x, y, i, bracos=(0.45, 0.45) if bate else (0.05, 0.05), sentado=sentado, dy=round(0.5 + 0.5 * math.sin(g)),
                  olha=1 if x < cx else -1, fundo=muro, some=0.3)
        return c

    def festa(fase):
        c = Camada()
        for i, (x, y, _) in enumerate(gente):
            g = fase + i * 2.4
            aluno(c, x, y, i, sobe=round(max(0, math.sin(g)) * 8), bracos=(0.85 + 0.15 * math.sin(g), 0.85 - 0.15 * math.sin(g)),
                  olha=1 if x < cx else -1, fundo=muro, some=0.3)
        return c

    f = Camada(44)
    f.ret(0, 202, L, A, cor("#a85c48")); f.ret(0, 202, L, 204, cor("#6d372c"))
    f.poli([(112, 208), (528, 208), (760, 288), (-120, 288)], cor("#2f8f62"))
    f.poli([(214, 208), (426, 208), (500, 246), (140, 246)], cor("#3aa574"))
    for x in (150, 230, 384, 470):                                # reflexo da luz no piso
        f.poli([(x, 210), (x + 26, 210), (x + 26 + (x - 307) * 0.35, 286), (x + (x - 320) * 0.35, 286)], cor("#4bb283"))
    br, am = cor("#f4f7f2"), cor("#f2c53d")
    f.linha([(112, 208), (528, 208), (760, 288)], br, 2); f.linha([(112, 208), (-120, 288)], br, 2)
    f.linha([(214, 208), (140, 246), (500, 246), (426, 208)], am, 2)
    f.d.arc((236, 232, 404, 262), 0, 180, fill=am, width=2)
    f.d.arc((180, 268, 460, 330), 180, 360, fill=br, width=2)
    return dict(fora=e, ginasio=r, torcida=tira([torcida, festa], caixa=(0, 130, L, 206)), frente=p, rede=tira([rede], caixa=(0, 0, 24, 14)), chao=f)
