"""Desenha a turma da Firma por codigo, com o uniforme do IFMS.

Uso:  python3 ferramentas/gerar_alunos.py     (precisa do Pillow)

Cada quadro tem 256 x 160. O meio do corpo fica em x = 100 e o chao em y = 150.
No jogo o desenho aparece no dobro do tamanho, igual ao cenario.
"""
import sys
from multiprocessing import Pool

import listar_arquivos
from alunos.base import IMG
from alunos.movimentos import personagem
from alunos.projeteis import projeteis
from alunos.turma import ALUNOS, SKINS, UNIFORMES


def gerar(quem):
    nome, skin = quem
    aluno = ALUNOS[nome]
    troca = aluno.get("roupa", {}) if skin is None else SKINS.get(skin, {})
    if aluno.get("calca_sempre") and skin != "livre": troca = {k: x for k, x in troca.items() if k != "calca"}      # a mesma calca em todas as roupas
    personagem({**aluno, **troca}, IMG / nome / (skin or ""))


def padrao(nome):
    """Qual skin e a roupa padrao da pessoa. Quem tem "roupa" propria veste preto, a nao ser que diga outra em "padrao"."""
    aluno = ALUNOS[nome]
    if "padrao" in aluno: return aluno["padrao"]
    return "preta" if "roupa" in aluno else next(s for s, u in UNIFORMES.items() if all(aluno[c] is u[c] for c in u))


def skins_de(nome):
    """None = a roupa padrao, com as imagens soltas na pasta."""
    return [None, *(s for s in SKINS if s != padrao(nome))]


if __name__ == "__main__":
    # Sem nada, desenha todos. Com nomes, so eles: gerar_alunos.py ana vinho
    pedidos = set(sys.argv[1:])
    estranhos = pedidos - {*ALUNOS, *SKINS, *map(padrao, ALUNOS)}
    if estranhos: sys.exit(f"Nao conheco: {', '.join(sorted(estranhos))}")
    nomes = [n for n in ALUNOS if n in pedidos] or ALUNOS
    quais = pedidos - {*ALUNOS}
    with Pool(4) as varios:                                      # quatro de cada vez
        varios.map(gerar, [(nome, skin) for nome in nomes for skin in skins_de(nome) if not quais or (skin or padrao(nome)) in quais], chunksize=1)
    projeteis()
    print("Alunos gerados em", IMG)
    listar_arquivos.listar()
