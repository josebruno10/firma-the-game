"""O ponto de onibus."""
import math

from PIL import Image, ImageDraw

from cenarios.base import A, ESCURO, FOLHA, GRAMA, L, MATA, RAIZ, Camada, cor, tira, tons
from cenarios.gente import CABELOS, PELES, colega
from cenarios.predios import ceu

# ---------------------------------------------------------------- Ponto de onibus
MINI = {"A": "010 101 111 101 101", "C": "011 100 100 100 011", "D": "110 101 101 101 110", "E": "111 100 110 100 111", "F": "111 100 110 100 100", "G": "0110 1000 1011 1001 0110",
        "I": "1 1 1 1 1", "L": "100 100 100 100 111", "M": "10001 11011 10101 10001 10001", "N": "1001 1101 1011 1001 1001", "O": "0110 1001 1001 1001 0110", "R": "110 101 110 101 101",
        "S": "011 100 010 001 110", "T": "111 010 010 010 010", "U": "101 101 101 101 111", "B": "110 101 110 101 110", "0": "111 101 101 101 111", "1": "01 11 01 01 01", "3": "111 001 011 001 111", " ": "00 00 00 00 00"}


def letrinhas(c, x, y, txt, t):
    """Texto miudo, de 5 pixels de altura. Devolve onde ele termina."""
    for l in txt:
        chapeu = l in "ÊÔ"; linhas = MINI[{"Ê": "E", "Ô": "O"}.get(l, l)].split()
        if chapeu: c.linha([(x + 1, y - 2), (x + len(linhas[0]) - 2, y - 2)], t)
        for j, linha in enumerate(linhas):
            for i, v in enumerate(linha):
                if v == "1": c.ret(x + i, y + j, x + i, y + j, t)
        x += len(linhas[0]) + 1
    return x


def busto(i, alto):
    """Cabeca e ombros de um lutador (posicao em TURMA), da folha da torcida."""
    q = Image.open(RAIZ / "img" / "torcida" / "perto.png").convert("RGBA").crop((0, i * 84, 72, i * 84 + 84))
    topo = q.getbbox()[1]
    return q.crop((22, topo, 50, topo + alto))


def ponto():
    """Ponto de onibus com o abrigo azul e vermelho de Tres Lagoas, das fotos da prefeitura."""
    sky, nuv = ceu(111, [(70, 44, 38), (250, 26, 28), (400, 58, 36), (560, 34, 32)], 186)
    concreto, telha = tons("#7f8a92", "#aab4ba", "#ccd4d8"), tons("#7d3a26", "#a9553a", "#c9714f")
    b = Camada(112)
    for x in range(-10, L + 20, 30): b.copa(x, 164, 25, 15, MATA, 8)
    # predinhos cor de creme, com telhado de telha e antena parabolica
    def predinho(x0, x1, topo, cume):
        b.ret(x0, topo, x1, 190, cor("#e6d8b2"), cor("#8f7f5c")); b.ret(x0, 150, x1, 154, cor("#cdbd94")); b.ret(x1 - 12, topo + 1, x1 - 1, 189, cor("#d3c39b"))
        b.poli([(x0 - 8, topo + 3), ((x0 + x1) // 2, cume), (x1 + 8, topo + 3)], cor("#e6d8b2"), telha[0]); b.linha([(x0 - 9, topo + 3), ((x0 + x1) // 2, cume - 1), (x1 + 9, topo + 3)], telha[1], 4); b.linha([(x0 - 9, topo + 1), ((x0 + x1) // 2, cume - 3), (x1 + 9, topo + 1)], telha[2])
        for y in (topo + 14, 162):
            for x in range(x0 + 12, x1 - 18, 30): b.ret(x, y, x + 13, y + 11, cor("#3a4a5e"), cor("#8f7f5c")); b.linha([(x + 6, y), (x + 6, y + 11)], cor("#cfd6df")); b.linha([(x + 2, y + 9), (x + 5, y + 2)], cor("#7f93ab"))
        b.ret((x0 + x1) // 2 - 6, topo - 8, (x0 + x1) // 2 + 6, topo - 3, cor("#8f7f5c"))
        for k in range(-4, 6, 3): b.linha([((x0 + x1) // 2 + k, topo - 8), ((x0 + x1) // 2 + k, topo - 3)], cor("#cdbd94"))
    predinho(60, 196, 112, 86); predinho(446, 600, 106, 78)
    b.linha([(452, 146), (460, 140)], concreto[0], 2); b.bola(464, 136, 8, 9, concreto[0]); b.bola(465, 135, 7, 8, cor("#eef2f6")); b.linha([(465, 135), (471, 131)], concreto[0]); b.ret(471, 130, 473, 132, ESCURO)
    # casas baixas
    for x0, x1, topo in ((214, 300, 146), (330, 432, 150)):
        b.ret(x0, topo + 10, x1, 190, cor("#c98a62") if x0 < 300 else cor("#e9e2d0"), cor("#7f6a52")); b.poli([(x0 - 6, topo + 12), (x0 + 12, topo), (x1 - 12, topo), (x1 + 6, topo + 12)], telha[1], telha[0])
        for x in range(x0, x1, 7): b.linha([(x, topo + 11), (x + 4, topo + 2)], telha[2] if x % 2 else telha[0])
    # postes e fios
    for x in (28, 316, 612):
        b.poli([(x - 3, 190), (x - 2, 60), (x + 2, 60), (x + 3, 190)], concreto[1], concreto[0]); b.ret(x - 17, 66, x + 17, 69, cor("#7a6048"), cor("#4d3b2c"))
        for k in (-15, -6, 6, 15): b.ret(x + k - 1, 62, x + k, 65, cor("#4d5862"))
    b.d.rounded_rectangle((318, 74, 330, 90), 2, fill=concreto[1], outline=concreto[0])
    for k, (a, z) in enumerate(((28, 316), (316, 612), (-250, 28), (612, 900))):
        for d in (-15, -6, 6, 15):
            pts = [(a + d + (z - a) * u / 24, 62 + 17 * (1 - (u / 12 - 1) ** 2)) for u in range(25)]; b.linha(pts, cor("#55606c"))

    def mato(fase):
        """Arvore, cerca de arame com moirao torto e o capim alto."""
        v = Camada(113, fase)
        v.ret(0, 182, L, 212, GRAMA[1]); v.ret(0, 182, L, 185, GRAMA[0])
        v.tufos(0, L, 180, 190, 190, GRAMA[0]); v.tufos(0, L, 181, 191, 120, GRAMA[2])
        tronco = tons("#4a4038", "#7a6c5e", "#988a7a")                    # a arvore de tronco cinza, aberta em Y
        v.poli([(98, 208), (101, 168), (84, 132), (90, 128), (106, 154), (120, 124), (127, 128), (112, 166), (113, 208)], tronco[1], tronco[0]); v.linha([(103, 206), (105, 168), (90, 134)], tronco[2])
        v.copa(74, 98, 42, 28, FOLHA, 12); v.copa(130, 92, 44, 30, FOLHA, 12); v.copa(102, 76, 40, 24, FOLHA, 11)
        for x in range(-6, L + 40, 62):                                  # moiroes com a ponta virada
            v.poli([(x - 3, 208), (x - 3, 150), (x - 11, 138), (x - 7, 135), (x + 3, 148), (x + 3, 208)], concreto[2], concreto[0]); v.linha([(x + 1, 150), (x + 1, 207)], concreto[1])
        for y in (139, 144): v.linha([(0, y), (L, y)], cor("#6f7880"))
        for x in range(-40, L + 40, 9):                                  # tela de arame
            for a, z in (((x, 151), (x + 40, 191)), ((x + 40, 151), (x, 191))): v.linha([a, z], (96, 108, 116, 120))
        v.linha([(0, 150), (L, 150)], cor("#6f7880")); v.linha([(0, 170), (L, 170)], cor("#6f7880"))
        for _ in range(420):                                             # capim alto na frente da cerca
            x, h = v.rnd.randint(0, L), v.rnd.randint(8, 24); s = v.sopro(x, 190, 2.2)[0]
            v.linha([(x, 206), (x + s * 0.4 + v.rnd.randint(-2, 2), 206 - h * 0.6), (x + s + v.rnd.randint(-4, 4), 206 - h)], v.rnd.choice((GRAMA[0], GRAMA[1], GRAMA[2], cor("#a9b04e"), MATA[1])))
        v.cerca_viva(452, 566, 176, 206, MATA)
        return v

    azul, vermelho = tons("#17489a", "#2a78dc", "#64aef8"), tons("#8a1512", "#dc2a24", "#ff6a56")
    p = Camada(114)
    # calcada avermelhada, com a sombra do abrigo
    chao = tons("#8f4d33", "#b8694a", "#cd8262")
    p.ret(0, 204, L, 228, chao[1]); p.ret(0, 204, L, 206, GRAMA[0]); p.linha([(0, 207), (L, 207)], chao[2])
    for _ in range(620): x, y = p.rnd.randint(0, L), p.rnd.randint(208, 227); p.ret(x, y, x + p.rnd.randint(0, 2), y, p.rnd.choice((chao[2], cor("#a85c3f"), cor("#c4785a"))))
    for x in range(-30, L + 60, 72): p.linha([(x, 207), (320 + (x - 320) * 1.06, 228)], chao[0])
    p.poli([(226, 212), (406, 212), (430, 225), (240, 225)], cor("#8a4c36"))
    # placa ONIBUS
    p.ret(157, 118, 161, 219, cor("#f2f4f8"), cor("#7f8a92")); p.linha([(160, 119), (160, 218)], cor("#b9c2ca"))
    p.ret(143, 84, 175, 126, cor("#ffffff"), cor("#5b6470")); p.bola(159, 100, 13, 13, cor("#d8232c")); p.bola(159, 100, 10, 10, cor("#ffffff"))
    p.d.rounded_rectangle((152, 93, 166, 106), 2, fill=ESCURO); p.ret(154, 95, 164, 100, cor("#ffffff")); p.ret(154, 103, 155, 104, cor("#ffffff")); p.ret(163, 103, 164, 104, cor("#ffffff")); p.ret(153, 107, 155, 108, ESCURO); p.ret(163, 107, 165, 108, ESCURO)
    letrinhas(p, 147, 118, "ÔNIBUS", ESCURO)
    # placa de travessia de pedestres
    p.ret(482, 126, 486, 219, cor("#f2f4f8"), cor("#7f8a92")); p.linha([(485, 127), (485, 218)], cor("#b9c2ca"))
    p.poli([(484, 86), (504, 106), (484, 126), (464, 106)], cor("#f2b81c"), ESCURO); p.poli([(484, 89), (501, 106), (484, 123), (467, 106)], cor("#f6c832"), ESCURO)
    p.bola(484, 96, 2, 2, ESCURO); p.linha([(484, 98), (484, 106)], ESCURO, 3); p.linha([(484, 106), (480, 114)], ESCURO, 2); p.linha([(484, 106), (489, 113)], ESCURO, 2); p.linha([(483, 100), (478, 104)], ESCURO); p.linha([(485, 100), (490, 103)], ESCURO)
    for x in (474, 480, 486, 492): p.linha([(x, 116), (x - 1, 118)], ESCURO)
    # o abrigo: postes azuis, painel de propaganda, banco vermelho pendurado e cobertura azul transparente
    for x in (236, 404):
        p.ret(x - 9, 211, x + 9, 214, azul[1], azul[0]); p.ret(x - 3, 104, x + 3, 212, azul[1], azul[0]); p.linha([(x - 1, 106), (x - 1, 210)], azul[2])
    p.ret(240, 118, 400, 122, azul[1], azul[0])
    p.ret(240, 122, 400, 190, cor("#2a1840"), azul[0])
    p.ret(240, 190, 400, 195, vermelho[1], vermelho[0]); p.linha([(241, 191), (399, 191)], vermelho[2])
    # o cartaz: FIRMA, THE GAME, com a turma inteira
    for y, t in ((123, "#2a1840"), (137, "#4a2358"), (149, "#7d2f5e"), (160, "#b8475a"), (170, "#e0703f"), (179, "#f2a13c")): p.ret(241, y, 399, 189, cor(t))
    for dx, dy, t in ((1, 2, cor("#1d1026")), (0, 1, cor("#e0582a")), (0, 0, cor("#fff0c0"))): p.texto(252 + dx, 133 + dy, "FIRMA,", 25, t, "lm"); p.texto(389 + dx, 134 + dy, "THE GAME", 17, t, "rm")
    for fila, y in (((1, 3, 5, 7), 145), ((0, 2, 4, 6, 8), 162)):        # foto da turma: quatro atras e cinco na frente
        for i, quem in enumerate(fila):
            c = busto(quem, 190 - y); meio = 320 + round((i - (len(fila) - 1) / 2) * 22)
            if meio > 322: c = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT)        # quem esta na direita olha para o meio
            sombra = Image.new("RGBA", c.size, cor("#1d1026")); sombra.putalpha(c.getchannel("A"))
            for a, b_ in ((-1, 0), (1, 0), (0, -1)): p.im.alpha_composite(sombra, (meio - 14 + a, y + b_))
            p.im.alpha_composite(c, (meio - 14, y))
    p.ret(240, 190, 400, 195, vermelho[1], vermelho[0]); p.linha([(241, 191), (399, 191)], vermelho[2]); p.linha([(240, 122), (240, 190)], azul[0]); p.linha([(400, 122), (400, 190)], azul[0])
    for x in (262, 320, 378): p.ret(x - 2, 195, x + 2, 203, vermelho[1], vermelho[0])
    p.poli([(252, 200), (388, 200), (394, 205), (246, 205)], vermelho[2], vermelho[0]); p.ret(246, 205, 394, 210, vermelho[1], vermelho[0])
    vidro = Image.new("RGBA", (L, A)); dv = ImageDraw.Draw(vidro)
    dv.polygon([(222, 96), (418, 96), (408, 116), (232, 116)], fill=(38, 104, 206, 225)); dv.polygon([(222, 96), (418, 96), (415, 102), (225, 102)], fill=(92, 158, 240, 235))
    p.im.alpha_composite(vidro)
    for a, z in ((232, 222), (276, 271), (320, 320), (364, 369), (408, 418)): p.linha([(a, 116), ((a + z) / 2 - 1, 104), (z, 96)], azul[0], 2)
    p.ret(220, 94, 420, 97, azul[1], azul[0]); p.linha([(222, 95), (418, 95)], azul[2]); p.ret(230, 115, 410, 118, azul[1], azul[0])

    gente = [(252, 1, True), (388, 10, True), (34, 7, False), (604, 9, False)]

    def espera(fase):
        """Esperando o onibus: cada um no celular ou olhando se ele vem."""
        c = Camada()
        for i, (x, n, senta) in enumerate(gente):
            g = fase + i * 1.7; mexe = i % 2 == 0
            colega(c, x, 225, n, 2.05, sentado=senta, celular=mexe, dy=round(0.5 + 0.5 * math.sin(g)), olha=0 if mexe else 1 if math.sin(g) > -0.3 else 0)
            if senta: c.linha([(x - 7, 213), (x + 7, 213)], cor("#231d30")); c.linha([(x, 213), (x, 222)], cor("#231d30"))        # joelhos
        return c

    def torce(fase):
        c = Camada()
        for i, (x, n, _) in enumerate(gente):
            g = fase + i * 1.7
            colega(c, x, 225, n, 2.05, sobe=round(max(0, math.sin(g)) * 8), bracos=(0.85 + 0.12 * math.sin(g), 0.85 - 0.12 * math.sin(g)), olha=1 if x < 320 else -1)
        return c

    f = Camada(116)
    amarelo = tons("#a87a10", "#e2ae1c", "#f8d24a")
    f.ret(0, 226, L, A, cor("#55555e"))
    f.ret(0, 226, L, 229, amarelo[2], None); f.ret(0, 230, L, 236, amarelo[1]); f.linha([(0, 236), (L, 236)], amarelo[0]); f.linha([(0, 226), (L, 226)], cor("#fbe48a"))
    for x in range(16, L, 54): f.linha([(x, 226), (x, 236)], amarelo[0])
    for _ in range(150): x, y = f.rnd.randint(0, L), f.rnd.randint(228, 235); f.ret(x, y, x + f.rnd.randint(1, 5), y, f.rnd.choice((amarelo[0], cor("#c99a1c"), cor("#b9a878"))))
    f.ret(0, 237, L, 239, cor("#3d3d46"))
    for x in range(0, L, 3): h = f.rnd.randint(0, 3); f.ret(x, 238, x + 3, 238 + h, cor("#7d5644") if f.rnd.random() < 0.7 else cor("#94664e"))        # terra vermelha na sarjeta
    for _ in range(1500): y = f.rnd.randint(241, A - 1); x = f.rnd.randint(0, L); f.ret(x, y, x + (y > 262), y, f.rnd.choice(tons("#5f5f69", "#666670", "#4a4a53", "#474750", "#70707a")))
    for x in range(-40, L + 60, 96): f.poli([(x, 276), (x + 54, 276), (x + 56 + (x - 300) * 0.02, 281), (x - 2 + (x - 300) * 0.02, 281)], cor("#e8bc3a"), cor("#a98a35"))
    for pts in ([(110, 250), (140, 253), (162, 251), (196, 257)], [(470, 266), (500, 262), (522, 266)]): f.linha(pts, cor("#3f3f48"))

    def onibus(fase):
        """O onibus novo da cidade: cinza e preto, com a faixa amarela no teto e as ondas. 432 x 140."""
        o = Camada(); q = round(fase / (2 * math.pi) * 4) % 4; y = 1 if q % 2 else 0
        cz, pt, am = tons("#5f626c", "#8f929b", "#a9acb4", "#c4c7ce"), tons("#101014", "#1e1e26", "#33343f"), tons("#b07c10", "#f0ae1c", "#ffd05a")
        o.ret(24, 128, 420, 134, cor("#26262e"))                          # sombra embaixo
        o.d.rounded_rectangle((196, 2 + y, 282, 16 + y), 4, fill=cz[1], outline=cz[0]); o.linha([(200, 4 + y), (278, 4 + y)], cz[3])          # ar-condicionado
        o.d.rounded_rectangle((4, 10 + y, 428, 122 + y), 9, fill=cz[2], outline=pt[0])
        o.poli([(5, 66 + y), (6, 20 + y), (14, 11 + y), (420, 11 + y), (427, 20 + y), (427, 70 + y), (300, 70 + y), (286, 64 + y), (150, 64 + y), (136, 74 + y), (5, 74 + y)], pt[1])
        o.poli([(166, 9 + y), (418, 9 + y), (426, 17 + y), (160, 17 + y)], am[1]); o.linha([(168, 10 + y), (416, 10 + y)], am[2]); o.linha([(160, 18 + y), (426, 18 + y)], am[0])
        letrinhas(o, 88, 12 + y, "AR CONDICIONADO", cz[3])
        vidro_, luz = tons("#27323e", "#3a4a5a", "#6d8296"), cor("#8fa6ba")
        def janela(x0, x1, y0=24, y1=54):
            o.d.rounded_rectangle((x0, y0 + y, x1, y1 + y), 3, fill=vidro_[1], outline=pt[0]); o.ret(x0 + 1, y0 + 1 + y, x1 - 1, y0 + 8 + y, vidro_[0])
        janela(8, 24, 22, 66); janela(30, 62, 22, 62)                     # para-brisa visto de lado e janela de quem dirige
        for x in range(72, 412, 44): janela(x, x + 40)
        # quem dirige e quem vai sentado
        for x, n in ((48, 2), (88, 0), (134, 1), (178, 3), (266, 2), (310, 0), (352, 1)):
            o.bola(x, 40 + y, 5, 5.5, PELES[n]); o.d.pieslice((x - 6, 33 + y, x + 6, 45 + y), 180, 360, fill=CABELOS[(n * 3) % 4]); o.d.rounded_rectangle((x - 8, 46 + y, x + 8, 54 + y), 3, fill=tons("#3f6fb8", "#c84a4a", "#eef2f8", "#2f9e53")[n])
            o.linha([(x - 9, 54 + y), (x + 9, 54 + y)], pt[0])
        o.d.arc((28, 44 + y, 44, 60 + y), 200, 340, fill=pt[0], width=2)
        for x in [30] + list(range(72, 412, 44)): o.linha([(x + 6, 52 + y), (x + 15, 26 + y)], luz); o.linha([(x + 9, 52 + y), (x + 18, 26 + y)], vidro_[2])
        for x in range(72, 412, 44): o.linha([(x + 20, 25 + y), (x + 20, 53 + y)], pt[0])
        o.ret(74, 25 + y, 96, 33 + y, pt[0]); letrinhas(o, 77, 27 + y, "IFMS", cor("#ff9a3a"))                                                  # letreiro de led
        x = letrinhas(o, 74, 60 + y, "TRÊS LAGOAS", cor("#ffffff")); o.ret(x + 1, 58 + y, x + 1, 66 + y, am[1]); letrinhas(o, x + 5, 60 + y, "3010", cor("#ffffff"))
        for k in range(3): o.linha([(262 + a, 82 + k * 8 + y + 2.4 * math.sin(a * 0.24)) for a in range(0, 57, 2)], am[1], 3)                    # as ondas
        o.linha([(6, 92 + y), (426, 92 + y)], cz[1]); o.linha([(6, 116 + y), (426, 116 + y)], cz[0]); o.linha([(12, 76 + y), (130, 76 + y)], cz[3])
        for x in (30, 150, 196, 236, 372, 402): o.linha([(x, 93 + y), (x, 115 + y)], cz[1])
        o.ret(166, 98 + y, 186, 110 + y, cz[1], cz[0]); o.ret(378, 96 + y, 398, 111 + y, cz[1], cz[0])
        for a in range(98, 111, 3): o.linha([(380, a + y), (396, a + y)], cz[0])
        o.poli([(4, 84 + y), (16, 82 + y), (20, 87 + y), (4, 90 + y)], am[1], am[0]); o.poli([(5, 93 + y), (22, 92 + y), (17, 101 + y), (5, 102 + y)], cor("#f2f6ff"), cz[0]); o.ret(4, 108 + y, 20, 121 + y, pt[1])      # farol e faixa da frente
        o.ret(421, 80 + y, 427, 96 + y, cor("#d8232c"), cor("#7d1218")); o.ret(140, 98 + y, 144, 100 + y, cor("#ff8a2a")); o.ret(340, 98 + y, 344, 100 + y, cor("#ff8a2a"))
        o.linha([(10, 22 + y), (2, 18 + y), (1, 30 + y)], pt[0], 2); o.d.rounded_rectangle((0, 28 + y, 5, 46 + y), 2, fill=pt[1], outline=pt[0])   # retrovisor
        for cx in (92, 336):
            o.d.pieslice((cx - 23, 91 + y, cx + 23, 137 + y), 180, 360, fill=pt[0]); o.bola(cx, 118, 18, 18, pt[0]); o.bola(cx, 118, 17, 17, cor("#2a2a32")); o.bola(cx, 118, 10, 10, cz[3]); o.bola(cx, 118, 8, 8, cz[1]); o.bola(cx, 118, 3, 3, cz[3])
            for k in range(6): a = math.radians(k * 60 - q * 15); o.ret(cx + math.sin(a) * 6 - 0.5, 118 - math.cos(a) * 6 - 0.5, cx + math.sin(a) * 6 + 0.5, 118 - math.cos(a) * 6 + 0.5, pt[1])
        return o

    return dict(ceu=sky, nuvens=nuv, casas=b, mato=tira([mato]), abrigo=p, gente=tira([espera, torce], caixa=(0, 104, L, 230)), chao=f, onibus=tira([onibus], n=4, caixa=(0, 0, 432, 138)))
