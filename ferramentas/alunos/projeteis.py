"""O que sai voando e as janelas: imagens soltas, que nao dependem da roupa."""
import math

from PIL import Image, ImageDraw, ImageFont

from alunos.baiano import acaraje, feixe, zes
from alunos.base import DESENHOS, IMG, LINHA, Tela, cor
from alunos.kevyn import onda_de_sombra
from alunos.ze import ESTRELA, PETALAS, ROSA_VIVA, besouro, carimbar, rosa_gigante


def janela(nome, *quadros, icone=False):
    """Janela de terminal, um quadro ao lado do outro. Cada quadro e uma lista de linhas (texto, cor). Vai para a tela sem ampliar."""
    letra = ImageFont.truetype(str(DESENHOS.parent / "fontes" / "Jersey25-Regular.ttf"), 25)
    linhas, lado = max(map(len, quadros)), 34 if icone else 0
    larg = 24 + lado + 2 * math.ceil(max(letra.getlength(texto) for q in quadros for texto, _ in q) / 2)
    alt = 28 + 26 * linhas
    im = Image.new("RGBA", (larg * len(quadros), alt))
    for i, quadro in enumerate(quadros):
        d = ImageDraw.Draw(im); d.fontmode = "1"
        x = i * larg
        d.rectangle((x, 2, x + larg - 1, alt - 3), fill=LINHA); d.rectangle((x + 2, 0, x + larg - 3, alt - 1), fill=LINHA)
        d.rectangle((x + 2, 2, x + larg - 3, alt - 3), fill="#1b192e"); d.rectangle((x + 2, 2, x + larg - 3, 15), fill="#3e3a5c")
        for k, c in enumerate(("#ff5f56", "#ffbd2e", "#27c93f")): d.rectangle((x + 8 + k * 12, 6, x + 13 + k * 12, 11), fill=c)
        if icone:
            t = Tela(15, 17, 17); carimbar(t, (7.5, 8.5), ESTRELA, dict(o=cor("#ffa25c"), e=cor("#ffe2c4")))
            f = t.im.resize((30, 34), Image.NEAREST); im.paste(f, (x + 8, 20), f)
        for k, (texto, c) in enumerate(quadro): d.text((x + 12 + lado, 13 + k * 26), texto, font=letra, fill=c)
    im.save(IMG / "ze" / f"janela-{nome}.png", optimize=True)


def janelas_do_ze():
    verde, claro, rosado, azul = "#86ef96", "#ececf6", "#ff96aa", "#8fe1ff"
    janela("push", [("$ git push --force", verde), ("enviando: 42%", claro)], [("$ git push --force", verde), ("enviando: 99%", claro)])
    janela("claude", *([(f"> {digitado}", verde)] for digitado in ("_", "cla_", "claude,_", "claude, res_", "claude, resuma!")), icone=True)
    janela("resumo", [("Resumo:", rosado), ("", claro)], [("Resumo:", rosado), ("já era.", claro)], icone=True)
    janela("desfazer", [("Ctrl + Z", azul), ("desfazendo.", claro)], [("Ctrl + Z", azul), ("desfazendo..", claro)], [("Ctrl + Z", azul), ("desfazendo...", claro)])
    janela("trocado", [("bug:", rosado), ("esquerda = direita", claro)])
    janela("erro", [("erro 404", rosado), ("", claro)], [("erro 404", rosado), ("vida não encontrada", claro)])


def projeteis():
    """O que sai voando nos golpes: um quadro ao lado do outro. O tamanho dobra na tela."""
    def folha(nome, larg, alt, quadros):
        im = Image.new("RGBA", (larg * len(quadros), alt))
        for i, pinta in enumerate(quadros):
            t = Tela(larg, alt, alt); pinta(t); im.paste(t.im, (i * larg, 0))
        im.save(IMG / nome, optimize=True)
    folha("baiano/acaraje.png", 36, 36, [lambda t, g=g: acaraje(t, 18, 18, 13, g) for g in (0, 90, 180, 270)])
    folha("baiano/sono.png", 48, 36, [lambda t, k=k: zes((31, 18 - k, 22), (11, 21 + k, 13))(t, lambda c: c, atras=False) for k in (0, 1, 0, -1)])
    folha("baiano/rede.png", 96, 96, [lambda t, g=g: feixe(t, 48, 48, g) for g in range(0, 360, 45)])
    folha("ze/bug.png", 48, 32, [lambda t, k=k: besouro(t, 22, 15 - k % 2, k) for k in range(4)])
    folha("ze/rosa.png", 80, 80, [lambda t, g=g: rosa_gigante(t, 40, 40, g) for g in range(0, 72, 12)])
    clara = dict(b=cor("#d3243f"), c=cor("#f2505a"), d=cor("#ff8a94"), e=cor("#ffe0de"))
    def solta(m, cores):                                         # com contorno, para aparecer no tijolo
        x0, y0 = 5 - len(m[0]) // 2, 5 - len(m) // 2
        return lambda t: t.colar({(x0 + x, y0 + y): cores[c] for y, linha in enumerate(m) for x, c in enumerate(linha) if c != "."}, ROSA_VIVA["L"])
    folha("ze/petalas.png", 10, 10, [solta(m, cores) for cores in (clara, ROSA_VIVA) for m in PETALAS])
    janelas_do_ze()
    folha("kevyn/sombra.png", 112, 106, [lambda t, k=k: onda_de_sombra(t, k) for k in range(4)])
