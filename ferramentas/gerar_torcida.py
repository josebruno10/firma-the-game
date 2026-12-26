"""Desenha a turma pequena, que aparece no fundo dos cenarios vendo a luta.

    python3 ferramentas/gerar_torcida.py

Cria img/torcida/perto.png e longe.png, em dois tamanhos: o segundo e para quem esta la no fundo.
Cada linha e uma pessoa, na ordem de ALUNOS, que e a mesma de js/lutadores/personagens.js. Os 4 primeiros quadros
sao de quem so assiste e os 4 ultimos sao da festa. O pulo quem faz e o jogo (js/cenario/torcida.js).
"""
import math
from collections import Counter
from multiprocessing import Pool

from PIL import Image

import gerar_alunos as g
import listar_arquivos

CORTE = (52, 40, 148, 152)                                      # so o pedaco da folha em que a pessoa cabe
TAMANHOS = {"perto": 0.75, "longe": 0.5}
LUZ = {"perto": 0.86, "longe": 0.76}                            # mais escuros que os lutadores, para ninguem confundir
EM_PE = dict(quadril=(0, -37), tronco=0, cabeca=0, pe_perto=(-6, -3), pe_longe=(7, -3), mao_perto=(-9, -36), mao_longe=(12, -37))


def assistindo(d, dorme):
    """Parado, trocando o peso de perna. O Baiano dorme em pe."""
    humor = {"humor": "sono"} if dorme else {}
    return [d(**{**EM_PE, "quadril": (q, -37 + s), "cabeca": 9 if dorme else c}, balanco=i, **humor) for i, (q, s, c) in enumerate(((0, 0, 0), (1, 1, 2), (0, 0, 0), (-1, 1, -2)))]


def comemorando(d):
    """Um braco para cima, os dois, o outro, os dois."""
    b = dict(quadril=(0, -37), tronco=0, cabeca=0, pe_perto=(-9, -3), pe_longe=(10, -3), humor="riso", cotovelo=(-1, 1))
    maos = (((-24, -58), (24, -94)), ((-26, -90), (28, -90)), ((-22, -94), (27, -60)), ((-22, -94), (24, -94)))
    return [d(**b, mao_perto=perto, mao_longe=longe, balanco=i * 2) for i, (perto, longe) in enumerate(maos)]


def diminuir(im, quanto, luz):
    """Cada pixel novo fica com a cor que mais aparece no lugar dele: nada borra."""
    largura, altura = round(im.width * quanto), round(im.height * quanto)
    de, saida = im.load(), Image.new("RGBA", (largura, altura))
    para, linha = saida.load(), g.LINHA[:3]
    for y in range(altura):
        for x in range(largura):
            x0, x1, y0, y1 = x / quanto, (x + 1) / quanto, y / quanto, (y + 1) / quanto
            cores, vazio = Counter(), 0
            for yy in range(int(y0), min(im.height, math.ceil(y1))):
                for xx in range(int(x0), min(im.width, math.ceil(x1))):
                    area = max(0, min(xx + 1, x1) - max(xx, x0)) * max(0, min(yy + 1, y1) - max(yy, y0))
                    p = de[xx, yy]
                    if p[3] < 128: vazio += area
                    else: cores[p[:3]] += area * (0.62 if p[:3] == linha else 1)      # o contorno cede: senao a pessoa vira uma mancha
            if cores and sum(cores.values()) > vazio * 0.8: para[x, y] = (*(int(c * luz) for c in cores.most_common(1)[0][0]), 255)
    return saida


def fila(nome):
    """Os 8 quadros de uma pessoa, nos dois tamanhos."""
    aluno = g.ALUNOS[nome]
    v = {**aluno, **aluno.get("roupa", {}), "luvas": None}      # na plateia ninguem usa luva
    d = lambda **pose: g.desenhar(v, **pose).crop(CORTE)
    quadros = assistindo(d, nome == "baiano") + comemorando(d)
    return {tamanho: [diminuir(q, quanto, LUZ[tamanho]) for q in quadros] for tamanho, quanto in TAMANHOS.items()}


if __name__ == "__main__":
    pasta = g.IMG / "torcida"
    pasta.mkdir(exist_ok=True)
    with Pool(3) as varios: filas = varios.map(fila, g.ALUNOS, chunksize=1)
    for tamanho in TAMANHOS:
        l, a = filas[0][tamanho][0].size
        folha = Image.new("RGBA", (l * 8, a * len(filas)))
        for j, pessoa in enumerate(filas):
            for i, quadro in enumerate(pessoa[tamanho]): folha.paste(quadro, (l * i, a * j))
        folha.save(pasta / f"{tamanho}.png", optimize=True)
        print(tamanho, folha.size, "quadro", (l, a))
    listar_arquivos.listar()
