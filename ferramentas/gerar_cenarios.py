"""Desenha os cenarios 2D do IFMS Tres Lagoas, com base nas fotos do campus.

Uso:  python3 ferramentas/gerar_cenarios.py [nome...]     (precisa do Pillow; sem nome, faz todos)

Cada cenario e uma pasta com camadas PNG de 640 x 288. A tela mostra 512 de
largura; a sobra aparece quando a camera anda. Os pes ficam em y = 260.

O que se mexe e salvo em tiras: os quadros lado a lado, na mesma imagem. Os
numeros de quadros e as posicoes precisam bater com js/cenario/cenarios.js.
"""
import sys
from multiprocessing import Pool

import listar_arquivos
from cenarios.base import RAIZ, Camada
from cenarios.biblioteca import biblioteca
from cenarios.fachada import fachada
from cenarios.laboratorio import laboratorio
from cenarios.letreiro import letreiro
from cenarios.patio import patio
from cenarios.ponto import ponto
from cenarios.quadra import quadra
from cenarios.sala import sala

CENAS = {"letreiro": letreiro, "fachada": fachada, "quadra": quadra, "sala": sala, "patio": patio, "biblioteca": biblioteca, "laboratorio": laboratorio, "ponto": ponto}


def gerar(nome):
    pasta = RAIZ / "img" / "cenarios" / nome
    pasta.mkdir(parents=True, exist_ok=True)
    for camada, c in CENAS[nome]().items():
        (c.im if isinstance(c, Camada) else c).save(pasta / f"{camada}.png", optimize=True)


if __name__ == "__main__":
    with Pool(4) as varios:                                      # quatro cenarios de cada vez
        varios.map(gerar, sys.argv[1:] or CENAS, 1)
    print("Cenarios gerados em", RAIZ / "img" / "cenarios")
    listar_arquivos.listar()
