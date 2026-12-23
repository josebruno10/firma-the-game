"""Gera o kit para quem vai desenhar os sprites e os cenarios da Firma.

Uso:  python3 ferramentas/gerar_kit.py pasta-de-saida
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import gerar_alunos as ga

RAIZ = Path(__file__).resolve().parent.parent
CINZA = ga.PELES["boneco"]
ACOES = {"parado": (8, 6), "correr": (8, 4), "pular": (2, 6), "cair": (2, 6), "atacar": (6, 5), "dano": (4, 6), "derrota": (6, 7),
         "defender": (2, 14), "forte": (6, 7), "especial": (8, 5),
         "soco": (4, 4), "chute": (5, 4), "abaixar": (2, 14), "rasteira": (5, 4)}
ACERTO = {"atacar": (2, (72, 112)), "forte": (3, (56, 150)), "especial": (4, (40, 140)),
          "soco": (1, (74, 96)), "chute": (2, (84, 128)), "rasteira": (2, (118, 150))}     # quadro e altura do golpe
BASE = dict(pele=ga.PELES["morena"], cabelo=None, cor_cabelo=ga.CABELOS["preto"], camisa=ga.BRANCO, punho=ga.VERDE,
            calca=ga.JEANS, corte="longa", tenis=ga.BRANCO, golpe=ga.golpe_soco, forte=ga.forte_gancho, especial=ga.especial_carregado, defesa=ga.defesa_bracos)
MODELOS = {
    "1-boneco-neutro": {**BASE, "pele": CINZA, "camisa": CINZA, "punho": CINZA, "calca": CINZA, "tenis": CINZA,
                        "cadarco": CINZA, "logo": False, "rosto": False},
    "2-uniforme-branco": BASE,
    "3-uniforme-verde": {**BASE, "punho": ga.LIMAO, "manga": ga.LIMAO, "barra": ga.LIMAO, "calca": ga.PRETO, "corte": "curta"},
}


def fonte(tam):
    return ImageFont.truetype(str(RAIZ / "fontes" / "Jersey25-Regular.ttf"), tam)


def guia(quadros, acerto=None):
    im = Image.new("RGBA", (ga.LARG * quadros, ga.ALT))
    d = ImageDraw.Draw(im)
    d.fontmode = "1"
    for q in range(quadros):
        x = q * ga.LARG
        d.rectangle((x, 0, x + ga.LARG - 1, ga.ALT - 1), outline=(140, 130, 160, 255))
        d.rectangle((x + 82, 75, x + 118, 149), outline=(80, 200, 255, 255))
        d.line((x + 100, 50, x + 100, 158), fill=(255, 193, 59, 255))
        d.line((x + 1, 150, x + ga.LARG - 2, 150), fill=(255, 70, 70, 255))
        d.line((x + 70, 66, x + 130, 66), fill=(90, 220, 120, 255))
        d.text((x + 5, 2), str(q + 1), font=fonte(16), fill=(255, 193, 59, 255))
        if acerto and q == acerto[0]:
            d.rectangle((x + 100, acerto[1][0], x + 174, acerto[1][1]), outline=(255, 120, 40, 255))
            d.text((x + 178, 84), "acerta aqui", font=fonte(14), fill=(255, 120, 40, 255))
    return im


def previa(folha, quadros, ritmo, destino):
    im, lista = Image.open(folha).convert("RGBA"), []
    for q in range(quadros):
        f = Image.new("RGBA", (170, 124), ga.cor("#7fa8c8"))
        r = im.crop((q * ga.LARG + 28, 32, q * ga.LARG + 198, 156))
        f.paste(r, (0, 0), r)
        lista.append(f.resize((510, 372), 0).convert("P", palette=Image.Palette.ADAPTIVE))
    lista[0].save(destino, save_all=True, append_images=lista[1:], duration=round(ritmo * 1000 / 60), loop=0, disposal=2)


def paleta(pasta):
    grupos = [("Contorno", [ga.LINHA]), ("Camiseta", ga.BRANCO), ("Verde IF", ga.VERDE), ("Verde limão", ga.LIMAO), ("Vermelho IF", ga.VERMELHO),
              ("Jeans", ga.JEANS), ("Preto", ga.PRETO), ("Cinza", ga.CINZA), ("Bege", ga.BEGE), ("Azul", ga.AZUL), ("Roxo", ga.ROXO), ("Laranja", ga.LARANJA),
              ("Pele 1", ga.PELES["clara"]), ("Pele 2", ga.PELES["parda"]), ("Pele 3", ga.PELES["morena"]), ("Pele 4", ga.PELES["negra"]), ("Pele 5", ga.PELES["branca"]),
              ("Cabelo preto", ga.CABELOS["preto"]), ("Cabelo castanho", ga.CABELOS["castanho"])]
    im = Image.new("RGB", (300, 24 * len(grupos) + 8), "#33204f")
    d, linhas = ImageDraw.Draw(im), ["GIMP Palette", "Name: Firma", "Columns: 3", "#"]
    for i, (nome, cores) in enumerate(grupos):
        d.text((8, 8 + i * 24), nome, font=fonte(18), fill="#fff0bd")
        for j, c in enumerate(cores):
            d.rectangle((150 + j * 46, 6 + i * 24, 192 + j * 46, 26 + i * 24), fill=c)
            linhas.append(f"{c[0]:3d} {c[1]:3d} {c[2]:3d}\t{nome} {('sombra', 'base', 'luz')[j] if len(cores) == 3 else ''}")
    im.save(pasta / "paleta.png")
    (pasta / "paleta.gpl").write_text("\n".join(linhas) + "\n", encoding="utf-8")


def modelo_cenario(destino):
    im = Image.new("RGB", (640, 288), "#4a4458")
    d = ImageDraw.Draw(im)
    d.fontmode = "1"
    for x in range(0, 640, 32): d.line((x, 0, x, 287), fill="#554e66")
    for y in range(0, 288, 32): d.line((0, y, 639, y), fill="#554e66")
    d.rectangle((0, 0, 639, 42), fill="#6b3f58")
    d.rectangle((0, 226, 639, 287), fill="#3f5a4a")
    for x in (64, 575): d.line((x, 0, x, 287), fill="#ffc13b")
    escreve = lambda x, y, t: d.text((x, y), t, font=fonte(16), fill="#fff0bd", anchor="mm")
    escreve(320, 21, "vida e tempo: evite detalhes importantes aqui")
    escreve(320, 90, "entre as linhas amarelas: o que aparece com a câmera no centro")
    escreve(320, 110, "fora delas: aparece quando a câmera anda")
    escreve(320, 238, "chão livre a partir daqui")
    escreve(320, 276, "os pés ficam na linha vermelha (y = 260)")
    d.line((0, 260, 639, 260), fill="#ff4646")
    for x, vira in ((210, False), (430, True)):
        b = ga.desenhar(MODELOS["2-uniforme-branco"])
        b = b.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if vira else b
        im.paste(b, (x - (156 if vira else 100), 110), b)
    im.save(destino)


def modelo_arte(destino):
    """Guia da ilustracao grande que cruza a tela no especial."""
    im = Image.new("RGBA", (1024, 576))
    d = ImageDraw.Draw(im)
    d.fontmode = "1"
    d.polygon([(0, 170), (1023, 100), (1023, 420), (0, 490)], fill=(138, 95, 176, 120))
    d.rectangle((0, 0, 1023, 575), outline=(255, 193, 59, 255), width=3)
    d.rectangle((60, 20, 560, 575), outline=(80, 200, 255, 255), width=3)
    d.rectangle((570, 60, 1000, 400), outline=(255, 120, 40, 255), width=3)
    d.rectangle((440, 415, 985, 505), outline=(255, 70, 70, 255), width=3)
    for x, y, t in ((74, 28, "personagem, olhando para a direita"), (584, 68, "objeto ou efeito do especial"), (454, 423, "o nome do especial aparece aqui")):
        d.text((x, y), t, font=fonte(28), fill=(29, 22, 38, 255), stroke_width=3, stroke_fill=(255, 240, 189, 255))
    im.save(destino)


if __name__ == "__main__":
    kit = Path(sys.argv[1])
    for d in ("4-exemplos-prontos", "5-linhas-guia", "6-arte-do-especial", "previas", "cenario"):
        (kit / d).mkdir(parents=True, exist_ok=True)
    for nome, visual in MODELOS.items():
        ga.personagem(visual, kit / nome)
    for nome in ga.ALUNOS:
        shutil.copytree(RAIZ / "img" / nome, kit / "4-exemplos-prontos" / nome, ignore=shutil.ignore_patterns(*ga.SKINS), dirs_exist_ok=True)
    for acao, (n, ritmo) in ACOES.items():
        guia(n, ACERTO.get(acao)).save(kit / "5-linhas-guia" / f"{acao}.png")
        previa(kit / "2-uniforme-branco" / f"{acao}.png", n, ritmo, kit / "previas" / f"uniforme-{acao}.gif")
    for nome in ga.ALUNOS:
        for acao in ("atacar", "forte", "especial"):
            folha = RAIZ / "img" / nome / f"{acao}.png"               # alguns golpes tem mais quadros que o normal
            previa(folha, Image.open(folha).width // ga.LARG, ACOES[acao][1], kit / "previas" / f"{nome}-{acao}.gif")
    paleta(kit)
    modelo_arte(kit / "6-arte-do-especial" / "modelo-arte.png")
    for nome in ga.ALUNOS: shutil.copy(RAIZ / "img" / nome / "arte.svg", kit / "6-arte-do-especial" / f"exemplo-{nome}.svg")
    modelo_cenario(kit / "cenario" / "modelo-cenario.png")
    shutil.copytree(RAIZ / "img" / "cenarios" / "letreiro", kit / "cenario" / "exemplo-letreiro-em-camadas", dirs_exist_ok=True)
    shutil.copy(Path(__file__).with_name("kit-leia-me.txt"), kit / "LEIA-ME.txt")
    print("Kit gerado em", kit)
