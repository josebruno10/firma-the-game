"""Figurinhas para o WhatsApp: os lutadores com legenda e contorno branco, em 512 x 512.

Uso:  python3 ferramentas/gerar_figurinhas.py      (precisa do Pillow)

Cada linha de ALBUM vira uma imagem em img/figurinhas/, e a lista que o jogo mostra (js/album.js) sai
daqui tambem. Quer outra figurinha? Acrescente uma linha: arquivo, legenda, folha e quadro.

As medidas sao as do WhatsApp: 512 x 512, fundo transparente, contorno branco de 8 pixels e ate 100 KB.
"""
import json
import math
import re
import zipfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

import gerar_cenarios
import listar_arquivos

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / "img" / "figurinhas"
LADO, AREA = 512, 468           # a figura inteira cabe em AREA; o resto e o contorno e a margem
CREME, LARANJA, NOITE = (255, 240, 189, 255), (221, 84, 38, 255), (29, 16, 38, 255)
AMARELO, VERDE, VERMELHO = (255, 193, 59, 255), (155, 227, 108, 255), (255, 122, 107, 255)

SOZINHAS = {"gabz/especial"}               # folhas em que so vale o que esta encostado no corpo

# arquivo, legenda, folha (pasta/acao), quadro. A legenda e o nome do golpe na ficha ou uma palavra do jogo.
COMUNS = (("vem", "Vem!", "provocar", 2), ("ai", "Ai!", "dano", 2), ("nocaute", "Nocaute!", "derrota", 5))
ALBUM = {
    "ze": [("rosa", "Para você", "vitoria", 1), ("resuma", "Claude, resuma!", "especial", 19), ("declaracao", "Declaração", "chama/especial", 1), ("chama", "Chama de Rosas", "chama/especial", 8), *COMUNS],
    "vitor": [("programando", "Programando…", "vitoria", 0), ("mrcss", "Mr. Css", "especial", 15), ("chute", "Spinning back kick", "forte", 3), *COMUNS],
    "carol": [("glissando", "Glissando", "especial", 3), ("staccato", "Staccato", "atacar", 6), ("ricochete", "Ricochete", "forte", 6), *COMUNS],
    "baiano": [("zzzzz", "Zzzzz", "provocar", 0), ("acordar", "Hora de Acordar", "especial", 4), ("pimenta", "Pimenta Baiana", "acordado/atacar", 3), ("hurr", "HURR EU SOU O BAIANO", "acordado/especial", 9), ("iguaria", "Iguaria da Bahia", "atacar", 0), ("nemsenti", "Nem senti", "dano", 2), ("nocaute", "Nocaute!", "derrota", 5)],
    "lucas": [("especial", "", "especial", 3), ("golpe", "", "atacar", 2), *COMUNS],
    "ana": [("especial", "", "especial", 6), ("golpe", "", "atacar", 2), *COMUNS],
    "gabz": [("risada", "Hahaha!", "vitoria", 0), ("beixus", "Beixus", "especial", 6), ("leitura", "Bagagem de Leitura", "atacar", 2), ("ops", "Ops, sentei!", "forte", 3), *COMUNS],
    "kevyn": [("apagao", "Apagão Absoluto", "especial", 7), ("soco67", "Soco 67", "atacar", 2), ("punho", "", "forte", 2), *COMUNS],
    "professor": [("coracoes", "", "vitoria", 3), ("desbugador", "Raio Desbugador", "especial", 12), ("aura", "Farma Aura Six Seven", "atacar", 6), ("machado", "Chute Machado", "forte", 3), ("go", "Bora programar em Go!", "go/provocar", 2), ("bravo", "", "derrota", 10), *COMUNS[:2]],
}


NOMES = {"ze": "Zé", "vitor": "Vitor", "carol": "Carol", "baiano": "O Baiano", "lucas": "Lucas", "ana": "Aninha", "gabz": "Gabz", "kevyn": "Kevyn", "professor": "The Professor"}


def quadro_da_folha(caminho, quadro):
    return Image.open(RAIZ / "img" / f"{caminho}.png").convert("RGBA").crop((quadro * 256, 0, (quadro + 1) * 256, 160))


def folha(caminho, quadro):
    """Um quadro de uma folha de sprites, sem as bordas vazias e sem as faiscas que voaram para longe."""
    im = quadro_da_folha(caminho, quadro); cheio = im.getchannel("A").load(); visto, pecas = set(), []
    for y in range(im.height):
        for x in range(im.width):
            if (x, y) in visto or not cheio[x, y]: continue
            peca, fila = [], [(x, y)]; visto.add((x, y))
            while fila:
                a, b = fila.pop(); peca.append((a, b))
                for c in ((a + i, b + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                    if c not in visto and 0 <= c[0] < im.width and 0 <= c[1] < im.height and cheio[c]: visto.add(c); fila.append(c)
            pecas.append(peca)
    maior = max(pecas, key=len); x0, x1 = min(x for x, _ in maior), max(x for x, _ in maior); y0, y1 = min(y for _, y in maior), max(y for _, y in maior)
    for peca in pecas:
        x, y = peca[0]; longe = x < x0 - 9 or x > x1 + 9 or y < y0 - 7 or y > y1
        if longe and (len(peca) < 40 or caminho in SOZINHAS): [im.putpixel(c, (0, 0, 0, 0)) for c in peca]
    return im.crop(im.getbbox())


def cabecudo(quem, acao="parado", quadro=0):
    """O lutador com a cabeca em dobro, como no modo Cabecao. O recorte dela vem de gerar_acessorios.py."""
    texto = (RAIZ / "js" / "encaixes.js").read_text(encoding="utf-8"); texto = texto[texto.index("{", texto.index("const ENCAIXES")):texto.rindex("}") + 1]
    dele = json.loads(re.sub(r",\s*}$", "}", texto))[quem]
    n, x, y = dele["cabeca"][acao][quadro * 3:quadro * 3 + 3]; a, b, w, h = dele["recortes"][n * 4:n * 4 + 4]
    cabeca = Image.open(RAIZ / "img" / quem / "acessorios.png").convert("RGBA").crop((a, b, a + w, b + h)).resize((w * 2, h * 2), Image.Resampling.NEAREST)
    im = Image.new("RGBA", (256 + 128, 160 + 96)); im.alpha_composite(quadro_da_folha(f"{quem}/{acao}", quadro), (64, 96))
    im.alpha_composite(cabeca, (64 + x + round(w / 2) - w, 96 + y + h - h * 2))
    return im.crop(im.getbbox())


def letreiro(linhas, cor=CREME, sombra=LARANJA):
    """A legenda, na letra do jogo e no tamanho em que ela foi desenhada, para cada ponto dela ser um pixel."""
    fonte = ImageFont.truetype(str(RAIZ / "fontes" / "Jersey25-Regular.ttf"), 25)
    larg = max(round(fonte.getlength(linha)) for linha in linhas) + 8
    im = Image.new("RGBA", (larg, 19 * len(linhas) + 10))
    d = ImageDraw.Draw(im); d.fontmode = "1"
    for i, linha in enumerate(linhas): d.text((larg // 2, i * 19 + 12), linha, font=fonte, fill=sombra, anchor="mm")
    base = im.copy(); im = Image.new("RGBA", im.size)
    for x, y in ((0, 1), (0, 2)): im.alpha_composite(ImageChops.offset(base, x, y))
    d = ImageDraw.Draw(im); d.fontmode = "1"
    for i, linha in enumerate(linhas): d.text((larg // 2, i * 19 + 12), linha, font=fonte, fill=cor, anchor="mm")
    return contornar(im, NOITE, 1)


def contornar(im, cor, vezes, folga=0):
    """Pinta uma borda em volta do que esta desenhado, com os cantos cortados."""
    if folga: maior = Image.new("RGBA", (im.width + folga * 2, im.height + folga * 2)); maior.paste(im, (folga, folga)); im = maior
    masc = im.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    for i in range(vezes):
        lados = [ImageChops.offset(masc, x, y) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        masc = masc.filter(ImageFilter.MaxFilter(3)) if i % 2 else ImageChops.lighter(ImageChops.lighter(lados[0], lados[1]), ImageChops.lighter(ImageChops.lighter(lados[2], lados[3]), masc))
    fundo = Image.new("RGBA", im.size, cor); fundo.putalpha(masc); fundo.alpha_composite(im)
    return fundo


def quebrar(texto):
    """Os jeitos de dividir a legenda em ate tres linhas, dos mais parelhos para os menos."""
    p = texto.split()
    jeitos = [[" ".join(p[:i]), " ".join(p[i:j]), " ".join(p[j:])] for i in range(1, len(p) + 1) for j in range(i, len(p) + 1)]
    jeitos = [[linha for linha in jeito if linha] for jeito in jeitos]
    return sorted(jeitos, key=lambda jeito: (len(jeito), max(len(linha) for linha in jeito)))


def montar(figura, legenda="", cor=CREME, sombra=LARANJA, maior=7, cobrir=0.17):
    """Figura em cima e legenda embaixo, cobrindo um pouco os pes. Cada uma no maior tamanho inteiro que couber."""
    for k in range(maior, 0, -1):
        w, h = figura.width * k, figura.height * k
        if w > AREA or h > AREA: continue
        if not legenda: return acabar(aumentar(figura, k))
        for letra in range(min(5, k + 2), max(3, k - 1) - 1, -1):
            for linhas in quebrar(legenda):
                txt = aumentar(letreiro(linhas, cor, sombra), letra)
                cobre = max((3 if figura.height > 60 else 1) * k, h + txt.height - AREA)
                if txt.width > AREA or cobre > h * cobrir: continue
                c = Image.new("RGBA", (max(w, txt.width), h + txt.height - cobre))
                c.alpha_composite(aumentar(figura, k), ((c.width - w) // 2, 0)); c.alpha_composite(txt, ((c.width - txt.width) // 2, h - cobre))
                return acabar(c)
    raise ValueError(f"Nao coube: {legenda}")


def aumentar(im, k):
    return im.resize((im.width * k, im.height * k), Image.Resampling.NEAREST)


def acabar(c):
    """Poe o contorno branco de 8 pixels e centraliza."""
    c = contornar(c.crop(c.getbbox()), (255, 255, 255, 255), 8, 9)
    c = c.crop(c.getbbox()); im = Image.new("RGBA", (LADO, LADO))
    im.alpha_composite(c, ((LADO - c.width) // 2, (LADO - c.height) // 2))
    return im


# ---------------------------------------------------------------- as da turma toda
def empilhar(*partes):
    """Uma embaixo da outra. Cada parte e (imagem, quanto ela sobe por cima da anterior)."""
    alto = sum(im.height - sobe for im, sobe in partes); c, y = Image.new("RGBA", (max(im.width for im, _ in partes), alto)), 0
    for im, sobe in partes: c.alpha_composite(im, ((c.width - im.width) // 2, y - sobe)); y += im.height - sobe
    return c


def turma(quadro, vao, desce, alto=84):
    """Os nove em duas fileiras, da folha da torcida."""
    c = Image.new("RGBA", (vao * 4 + 72, alto + desce)); pessoas = Image.open(RAIZ / "img" / "torcida" / "perto.png").convert("RGBA")
    for fila, y in (((1, 3, 5, 7), 0), ((0, 2, 4, 6, 8), desce)):
        for i, quem in enumerate(fila):
            um = pessoas.crop(((quadro + i % 2) * 72, quem * 84, (quadro + i % 2) * 72 + 72, quem * 84 + alto - (y - desce if y else 0)))
            x = round(vao * (i + (0.5 if len(fila) == 4 else 0)))
            if i >= len(fila) / 2: um = um.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            c.paste(um, (x, y), um)
    return c.crop(c.getbbox())


def logotipo():
    return acabar(empilhar((aumentar(letreiro(["FIRMA,"]), 6), 0), (aumentar(letreiro(["THE GAME"]), 4), 36), (aumentar(turma(0, 22, 17, 36), 4), 4)))


def onibus():
    """A frente do onibus do ponto, com riscos de velocidade no lugar do resto dele."""
    im = Image.open(RAIZ / "img" / "cenarios" / "ponto" / "onibus.png").convert("RGBA").crop((0, 0, 226, 138)); d = ImageDraw.Draw(im)
    for y in range(138):
        fim = 206 + round(9 * math.sin(y * 1.9) + 7 * math.sin(y * 0.7))
        d.line([(fim, y), (226, y)], fill=(0, 0, 0, 0))
    return montar(im.crop(im.getbbox()), "Tô chegando!")


def computador():
    """Um computador do laboratorio, travado."""
    c = gerar_cenarios.Camada(); cor = gerar_cenarios.cor
    c.d.rounded_rectangle((0, 0, 78, 52), 3, fill=cor("#15151c"), outline=cor("#08080c")); c.linha([(3, 1), (75, 1)], cor("#4a4a58"))
    c.ret(4, 4, 74, 47, cor("#0b63c4")); c.texto(9, 1, ":(", 25, cor("#ffffff"))
    for k, w in enumerate((46, 38, 52)): c.ret(9, 26 + k * 5, 9 + w, 27 + k * 5, cor("#a9cdf6"))
    c.ret(9, 41, 69, 43, cor("#0a4a94")); c.ret(9, 41, 34, 43, cor("#ffffff"))
    c.ret(34, 52, 44, 60, cor("#1b1b24")); c.poli([(22, 60), (56, 60), (60, 65), (18, 65)], cor("#2a2a34"), cor("#0d0d13"))
    return montar(c.im.crop(c.im.getbbox()), "Travou…")


def cachorro(linha, legenda):
    im = Image.open(RAIZ / "img" / "cenarios" / "patio" / "cachorro.png").convert("RGBA").crop((160, linha * 50, 240, linha * 50 + 50))
    return montar(im.crop(im.getbbox()), legenda, maior=5)


def palavra(texto, dentro, fora):
    """O que o narrador grita, em cima de um estouro de quadrinho."""
    c = Image.new("RGBA", (116, 92)); d = ImageDraw.Draw(c)
    for escala, t in ((1, NOITE), (0.95, fora), (0.76, dentro)):
        d.polygon([(58 + math.sin(i * math.pi / 14) * 57 * escala * (1 if i % 2 else 0.74), 46 - math.cos(i * math.pi / 14) * 45 * escala * (1 if i % 2 else 0.72)) for i in range(28)], fill=t)
    txt = letreiro([texto]); grande, letra = aumentar(c, 4), aumentar(txt, min(6, 440 // txt.width)); letra = letra.crop(letra.getbbox())
    grande.alpha_composite(letra, ((grande.width - letra.width) // 2, (grande.height - letra.height) // 2))
    return acabar(grande)


TURMA = (
    ("logo", "FIRMA, THE GAME", logotipo),
    ("bora", "Bora jogar?", lambda: montar(turma(4, 27, 21), "Bora jogar?", AMARELO)),
    ("onibus", "Tô chegando!", onibus),
    ("travou", "Travou…", computador),
    ("soneca", "Zzz…", lambda: cachorro(0, "Zzz…")),
    ("auau", "Au au!", lambda: cachorro(1, "Au au!")),
    ("lutem", "Lutem!", lambda: palavra("Lutem!", AMARELO, LARANJA)),
    ("counter", "Counter!", lambda: palavra("Counter!", (95, 224, 212, 255), (47, 127, 208, 255))),
    ("perfeito", "Perfeito!", lambda: palavra("Perfeito!", VERDE, (47, 158, 65, 255))),
    ("empate", "Empate!", lambda: palavra("Empate!", (201, 184, 232, 255), (122, 79, 192, 255))),
)


def salvar(nome, im):
    caminho = PASTA / f"{nome}.webp"
    im.save(caminho, "WEBP", lossless=True, quality=75, method=4)        # mais esforco que isso demora 400 vezes mais e nao diminui
    peso = caminho.stat().st_size
    assert im.size == (LADO, LADO) and peso <= 100 * 1024, f"{nome}: {im.size}, {peso} bytes"
    return peso


CORES = {"vem": (AMARELO, LARANJA), "ai": (VERMELHO, (143, 30, 44, 255)), "nocaute": (VERMELHO, (143, 30, 44, 255))}


def todas():
    """Cada figurinha: pasta de quem, nome do arquivo, legenda e imagem."""
    for quem, figurinhas in ALBUM.items():
        yield quem, "cabecao", NOMES[quem], montar(cabecudo(quem), NOMES[quem], AMARELO, cobrir=0.24)
        for nome, legenda, acao, quadro in figurinhas: yield quem, nome, legenda, montar(folha(f"{quem}/{acao}", quadro), legenda, *CORES.get(nome, ()))
    for nome, legenda, desenhar in TURMA: yield "turma", nome, legenda, desenhar()


if __name__ == "__main__":
    PASTA.mkdir(parents=True, exist_ok=True)
    lista, pesos = {}, []
    for quem, nome, legenda, im in todas():
        pesos.append(salvar(f"{quem}-{nome}", im)); lista.setdefault(quem, []).append([nome, legenda])
    linhas = ",\n".join(f'  {quem}: {json.dumps(figurinhas, ensure_ascii=False)}' for quem, figurinhas in lista.items())
    (RAIZ / "js" / "album.js").write_text(f"""// As figurinhas de cada um: arquivo em img/figurinhas/ e legenda. Feito por ferramentas/gerar_figurinhas.py: nao mude a mao.
/** @type {{Record<string, [string, string][]>}} */
const ALBUM = {{
{linhas}
}};
""", encoding="utf-8")
    with zipfile.ZipFile(PASTA / "figurinhas-da-firma.zip", "w") as pacote:         # a data fixa deixa o arquivo igual quando nada mudou
        for arquivo in sorted(PASTA.glob("*.webp")): pacote.writestr(zipfile.ZipInfo(f"figurinhas-da-firma/{arquivo.name}", (2026, 1, 1, 0, 0, 0)), arquivo.read_bytes())
    print(len(pesos), "figurinhas,", sum(pesos) // 1024, "KB; a maior tem", max(pesos) // 1024, "KB")
    listar_arquivos.listar()
