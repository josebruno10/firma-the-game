"""Faz o arquivos.json, a lista do que o jogo instalado guarda para abrir sem internet.

Uso:  python3 ferramentas/listar_arquivos.py

Cada arquivo leva um resumo do conteúdo. Quando o site muda, quem tem o jogo instalado compara os
resumos e baixa só o que ficou diferente. Os geradores de imagem e o preparar_vozes.py já chamam
esta lista no fim. Trocou uma imagem ou um som sem passar por eles? Rode este aqui.

O código (.js e .css) não entra na lista: ele é sempre baixado de novo.
"""
import hashlib
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTAS = ("img", "som", "fontes")
TIPOS = {".png", ".jpg", ".webp", ".svg", ".mp4", ".mp3", ".ttf"}


def resumo(arquivo):
    dados = arquivo.read_bytes()
    if arquivo.suffix == ".svg": dados = dados.replace(b"\r", b"")          # no Windows a quebra de linha pode mudar
    return hashlib.sha256(dados).hexdigest()[:10]


def listar():
    arquivos = [a for pasta in PASTAS for a in (RAIZ / pasta).rglob("*") if a.suffix in TIPOS]
    lista = {a.relative_to(RAIZ).as_posix(): resumo(a) for a in arquivos}
    (RAIZ / "arquivos.json").write_bytes((json.dumps(dict(sorted(lista.items())), indent=0) + "\n").encode())

    # O botão Instalar diz quanto o jogo ocupa.
    tamanho = round(sum(a.stat().st_size for a in arquivos) / 1e6)
    pagina = RAIZ / "index.html"
    antes = pagina.read_bytes()
    depois = re.sub(rb"\(\d+ MB\)", b"(%d MB)" % tamanho, antes)
    if depois != antes: pagina.write_bytes(depois)
    print(f"arquivos.json: {len(lista)} arquivos, {tamanho} MB")


if __name__ == "__main__":
    listar()
