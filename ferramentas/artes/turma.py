"""Quem e quem: o rosto, o cabelo e a arte de cada um, e as cores das skins."""
from .ana import arte_garrafa
from .baiano import arte_baiano
from .base import CAFE, PELE, PRETO, VERDE_ESCURO
from .cabeca import ROSTO_CHEIO, black, cacheado, cachinhos, chanel, juba, longo, mullet, topete
from .carol import arte_carol
from .gabz import arte_gabz
from .kevyn import cena_kevyn
from .lucas import arte_lucas
from .professor import arte_raio, energia_professor
from .vitor import arte_vitor
from .ze import arte_ze

TURMA = {
    "ze": dict(pele="dourada", cabelo=CAFE, estilo=cachinhos, oculos="fino", barba_rala=True, boca="canto", uniforme="lima", arte=arte_ze),
    "vitor": dict(pele="parda", cabelo=PRETO, estilo=black, oculos=None, boca="riso", uniforme="cheio", arte=arte_vitor),
    "carol": dict(pele="branca", cabelo=("#4d2d1f", "#805338"), estilo=longo, oculos="quadrado", boca="canto", uniforme="lima", arte=arte_carol),
    "baiano": dict(pele="raiva", cabelo=PRETO, estilo=juba, oculos=None, boca="furia", uniforme="branco", arte=arte_baiano, calmo="morena"),
    "lucas": dict(pele="morena", cabelo=PRETO, estilo=mullet, oculos="quadrado", boca="riso", uniforme="branco", arte=arte_lucas, roupa=dict(cor="#302f37", sombra="#1c1b21", gola="#1c1b21", careca=True), moletom=True),
    "ana": dict(pele="palida", cabelo=VERDE_ESCURO, estilo=chanel, oculos=None, boca="canto", uniforme="branco", arte=arte_garrafa, roupa=dict(cor="#302f37", sombra="#1c1b21", gola="#1c1b21"), moletom=True),
    "gabz": dict(pele="branca", cabelo=PRETO, estilo=cacheado, nuca=("#bd2a3c", "#ea5a62"), oculos=None, boca="beijo", pisca=True, uniforme="branco", arte=arte_gabz, roupa=dict(cor="#3a3748", sombra="#211f2c", gola="#211f2c")),
    "kevyn": dict(pele="bronze", cabelo=PRETO, estilo=lambda c: cachinhos(c, PELE["bronze"][1]), oculos=None, boca="canto", uniforme="cheio", cena=cena_kevyn),
    "professor": dict(pele="trigo", cabelo=PRETO, estilo=topete, rosto=ROSTO_CHEIO, sobrancelha=True, oculos=None, boca="canto", uniforme="branco", fundo=energia_professor, arte=arte_raio,
                      roupa=dict(cor="#1f8a4f", sombra="#125233", gola="#43b56c", social=True), padrao="social"),
}
# As mesmas roupas de alunos/turma.py.
TECIDO = '<defs><pattern id="tecido" width="%d" height="%d" patternUnits="userSpaceOnUse">%s</pattern></defs>'
UNIFORMES = {"branca": "branco", "mangaverde": "lima", "barraverde": "cheio"}
SKINS = {
    "preta": dict(cor="#3a3748", sombra="#211f2c", gola="#211f2c"),
    "azul": dict(cor="#282a78", sombra="#15164a", gola="#15164a"),
    "turquesa": dict(cor="#1fb0ad", sombra="#0e7378", gola="#3557a5"),
    "vinho": dict(cor="#7d2340", sombra="#4b1025", gola="#4b1025"),
    "salmao": dict(cor="#f06a64", sombra="#c0423f", gola="#c0423f"),
    "livre": dict(cor="#e2662d", sombra="#a53f1f", gola="#a53f1f"),      # o jogo troca pela cor escolhida
    "interclasse": dict(cor="#6a45c8", sombra="#35206e", gola="#211f2c", estampa=TECIDO % (150, 130, '<path d="M10,20 C40,0 70,16 62,44 C50,66 14,60 10,20 Z M92,74 C124,60 150,84 138,112 C116,130 84,112 92,74 Z" fill="#2a2160"/><path d="M92,10 C118,2 134,22 122,40 C104,48 84,34 92,10 Z M20,86 C44,74 62,94 50,116 C32,126 12,112 20,86 Z" fill="#a892f0"/>')),
}
