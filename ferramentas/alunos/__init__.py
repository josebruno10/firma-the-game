"""O desenho dos lutadores, um arquivo por assunto e um por pessoa. Quem gera as imagens e o gerar_alunos.py.

Aqui so fica o que os outros geradores usam (acessorios, torcida e kit).
"""
from alunos.base import (
    ALT, AZUL, BEGE, BRANCO, CABELOS, CINZA, IMG, JEANS, LARANJA, LARG, LIMAO, LINHA, PELES, PRETO, ROXO, VERDE, VERMELHO, Tela, capsula,
    cor, tons
)
from alunos.corpo import desenhar
from alunos.golpes import defesa_bracos, especial_carregado, forte_gancho, golpe_soco
from alunos.movimentos import personagem, tira
from alunos.professor import com_aura
from alunos.turma import ALUNOS, SKINS
