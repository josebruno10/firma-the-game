"""Quem e quem: o visual, os golpes e as roupas de cada pessoa. Para mudar alguem, comece por aqui."""
from alunos.baiano import rede
from alunos.base import (
    ASFALTO, AZUL, BRANCO, CABELOS, CARVAO, CEREJA, CINZA, FOLHA, JEANS, JEANS_ESCURO, LIMAO, LIVRE_CALCA, LIVRE_CAMISA, MARINHO, MOLETOM,
    PELES, PRETO, ROXO, SALMAO, SINO, TURQUESA, VERDE, VERMELHO, VINHO, cor
)
from alunos.cabeca import cabeca_aninha, cabeca_kevyn, camuflado
from alunos.carol import especial_flecha, espera_carol, forte_ricochete, golpe_estocadas
from alunos.gabz import especial_beixus, espera_gabz, forte_quadrilada, risada
from alunos.golpes import defesa_bracos, especial_agua, forte_com, golpe_com, golpe_soco
from alunos.kevyn import especial_apagao, forte_sombra
from alunos.lucas import caveira, mogador
from alunos.pecas import RASTRO_AGUA, RASTRO_VERDE, garrafa
from alunos.professor import cantiga, programador
from alunos.vitor import centraliza_div, especial_css, espera_vitor, forte_giro, golpe_flex, solta_quadrado, vitoria_vitor
from alunos.ze import romantico

BRANCA = dict(camisa=BRANCO, punho=VERDE, manga=BRANCO, barra=None)          # os tres modelos de uniforme
LIMA = dict(camisa=BRANCO, punho=LIMAO, manga=LIMAO, barra=None)
LIMA_CHEIA = {**LIMA, "barra": LIMAO}
UNIFORMES = {"branca": BRANCA, "mangaverde": LIMA, "barraverde": LIMA_CHEIA}

# Visual de cada integrante. Com foto ou cartaz na pasta do Drive: ze, vitor, carol, baiano e lucas.
# Ana e Kevyn mandaram o proprio desenho.
ALUNOS = {
    "ze": dict(pele=PELES["dourada"], cabelo="cachos", cor_cabelo=CABELOS["cafe"], barba_rala=True, oculos="fino", **LIMA, calca=PRETO, calca_sempre=True, corte="longa", tenis=BRANCO,
               folhas=romantico),
    "vitor": dict(pele=PELES["parda"], cabelo="black", cor_cabelo=CABELOS["preto"], luvas=VERMELHO, **LIMA_CHEIA, calca=PRETO, corte="longa", tenis=BRANCO,
                  golpe=golpe_flex, forte=forte_giro, especial=especial_css, defesa=defesa_bracos, parado=espera_vitor, vitoria=vitoria_vitor, extras={"quadrado": solta_quadrado, "centralizar": centraliza_div}),
    # Carol: branca, magra e de oculos (descricao do Ze); o tom do cabelo vem da foto
    "carol": dict(pele=PELES["branca"], sombra_pele=0.84, magro=0.8, largo=-1.6, mao=3.1, cabelo="longo", cor_cabelo=CABELOS["chocolate"], oculos=True, **LIMA, calca=JEANS, corte="longa", tenis=VERMELHO, cadarco=BRANCO,
                  golpe=golpe_estocadas, forte=forte_ricochete, especial=especial_flecha, defesa=defesa_bracos, parado=espera_carol),
    "baiano": dict(pele=PELES["morena"], cabelo="cacheado", cor_cabelo=CABELOS["preto"], **BRANCA, calca=JEANS, corte="longa", tenis=BRANCO,
                   folhas=rede),
    # Lucas: feito pela ficha dele. O moletom da caveira e so da roupa dele; a calca larga vai com todas
    "lucas": dict(pele=PELES["morena"], cabelo="mullet", cor_cabelo=CABELOS["preto"], oculos=True, **BRANCA, calca=JEANS_ESCURO, calca_sempre=True, corte="larga", tenis=PRETO, cadarco=BRANCO,
                  roupa=dict(camisa=MOLETOM, manga=MOLETOM, punho=MOLETOM, barra=None, logo=False, moletom=True, careca=True, no_peito=caveira), folhas=mogador),
    # Aninha: feita a partir do desenho que ela mesma mandou
    "ana": dict(pele=PELES["palida"], sombra_pele=0.92, contorno_pele=cor("#2e1c18"), dedos=True, mao=3.7, cabelo=None, cabeca=cabeca_aninha, **BRANCA, calca=SINO, corte="sino", tenis=ASFALTO,
                roupa=dict(camisa=MOLETOM, manga=MOLETOM, punho=MOLETOM, barra=None, logo=False, moletom=True),
                golpe=golpe_com(garrafa, RASTRO_AGUA), forte=forte_com(lambda ang: garrafa(ang, 1.5), RASTRO_AGUA), especial=especial_agua, defesa=defesa_bracos),
    "gabz": dict(pele=PELES["branca"], sombra_pele=0.86, cabelo="cacheado", cor_cabelo=CABELOS["preto"], nuca=CEREJA, **BRANCA, calca=PRETO, corte="curta", tenis=BRANCO,
                 roupa=dict(camisa=PRETO, manga=PRETO, punho=PRETO, barra=None, cor_logo=BRANCO[1], calca=CARVAO, corte="longa", tenis=PRETO, cadarco=CINZA),
                 golpe=golpe_com(cantiga, RASTRO_VERDE), forte=forte_quadrilada, especial=especial_beixus, defesa=defesa_bracos, parado=espera_gabz, vitoria=risada),
    # Kevyn: feito a partir do desenho que ele mandou
    "kevyn": dict(pele=PELES["bronze"], sombra_pele=0.63, cabelo=None, cabeca=cabeca_kevyn, **LIMA_CHEIA, calca=PRETO, corte="curta", tenis=VERDE, cadarco=BRANCO,
                  golpe=golpe_soco, forte=forte_sombra, especial=especial_apagao, defesa=defesa_bracos),
    # Professor: feito pela ficha dele. A camisa social verde e so dele, nao esta nas SKINS
    "professor": dict(pele=PELES["trigo"], cabelo="topete", cor_cabelo=CABELOS["preto"], cheio=True, sobrancelha=True, largo=0.7, **BRANCA, calca=JEANS_ESCURO, corte="longa", tenis=PRETO, cadarco=BRANCO,
                      roupa=dict(camisa=FOLHA, manga=FOLHA, punho=[FOLHA[1], FOLHA[2], FOLHA[2]], barra=None, logo=False, social=True), padrao="social", folhas=programador),
}


# Outras roupas: cada uma troca so o que esta aqui e vai para img/<aluno>/<roupa>/.
# Os nomes precisam bater com SKINS, em js/lutadores/personagens.js.
SKINS = {
    **UNIFORMES,
    "preta": dict(camisa=PRETO, manga=PRETO, punho=PRETO, barra=None, cor_logo=BRANCO[1], calca=CINZA),
    "azul": dict(camisa=MARINHO, manga=MARINHO, punho=MARINHO, barra=None, cor_logo=BRANCO[2]),
    "turquesa": dict(camisa=TURQUESA, manga=TURQUESA, punho=AZUL, barra=None, cor_logo=BRANCO[2]),
    "vinho": dict(camisa=VINHO, manga=VINHO, punho=VINHO, barra=None, cor_logo=BRANCO[2]),
    "salmao": dict(camisa=SALMAO, manga=SALMAO, punho=SALMAO, barra=None, cor_logo=BRANCO[2]),
    "interclasse": dict(camisa=ROXO, manga=ROXO, punho=PRETO, barra=None, estampa=camuflado, cor_logo=BRANCO[2], calca=PRETO),
    "livre": dict(camisa=LIVRE_CAMISA, manga=LIVRE_CAMISA, punho=LIVRE_CAMISA, barra=None, cor_logo=BRANCO[2], calca=LIVRE_CALCA),
}
