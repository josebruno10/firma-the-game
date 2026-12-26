"""A arte da Aninha."""
from .base import PELE, forma, grupo, risco
from .corpo import braco
from .pecas import gota


def arte_garrafa(v):
    jato = forma("M760,268 C820,220 930,222 1120,110 L1120,470 C940,360 850,370 776,330 Z", "#4fa6ea") + '<path d="M786,284 C850,260 960,262 1120,190 L1120,372 C960,320 850,320 790,312 Z" fill="#c4e9ff"/>'
    garrafa = grupo(forma("M-110,-52 L70,-52 C96,-52 98,-34 116,-34 L116,34 C98,34 96,52 70,52 L-110,52 C-124,40 -124,-40 -110,-52 Z", "#aab5c6") + '<path d="M-100,18 L74,18 L70,44 L-102,44 Z" fill="#6f7a8e"/><path d="M-90,-36 L60,-36" stroke="#fff" stroke-width="13" stroke-linecap="round"/>' + forma("M112,-40 L142,-40 L142,40 L112,40 Z", "#2c2438"), 678, 344, -22)
    gota = lambda x, y, t: grupo(forma("M0,-30 C16,-6 22,6 22,16 A22,22 0 0 1 -22,16 C-22,6 -16,-6 0,-30 Z", "#4fa6ea", 7), x, y, 60, t)
    return jato + braco(v, (640, 400), "", "", False) + garrafa + grupo(forma("M-30,-34 C0,-52 40,-40 44,-10 C46,22 24,44 -8,42 C-36,38 -46,-10 -30,-34 Z", PELE[v["pele"]][0]) + risco("M-6,-14 L40,-8 M-6,8 L38,14", PELE[v["pele"]][1], 7), 646, 372) + gota(840, 140, 1) + gota(900, 440, .9) + gota(800, 420, .7)
