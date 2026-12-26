"""A arte da Carol."""
import math

from .base import BRANCO, LIMAO, PELE, TINTA, VERDE, forma, grupo, risco, tubo
from .corpo import braco
from .pecas import estrela


def arte_carol(v):
    """Puxa a corda de um arco dourado com a flecha acesa na altura do rosto."""
    luz, sombra = PELE[v["pele"]]
    k = v.get("skin")
    manga = k["cor"] if k else LIMAO[0] if v["uniforme"] != "branco" else BRANCO[0]
    punho = k["gola"] if k else VERDE[0]
    x, y, giro = 520, 392, -10                                # mao que puxa e inclinacao da flecha
    na_mira = lambda s: grupo(s, x, y, giro)
    frente = (x + math.cos(math.radians(giro)) * 262, y + math.sin(math.radians(giro)) * 262)
    curva = "M176,-318 C250,-226 214,-92 262,0 C214,92 250,226 176,318"
    arco = risco(curva, TINTA, 46) + risco(curva, "#e0a02a", 28) + risco(curva, "#fff0a8", 8) + risco("M176,-318 L0,0 L176,318", TINTA, 12) + risco("M176,-318 L0,0 L176,318", "#fff6cf", 6)
    feixe = '<path d="M-20,-9 L470,-46 L470,46 L-20,9 Z" fill="#ffe07a" opacity="0.45"/>'
    haste = risco("M-34,0 L440,0", TINTA, 28) + risco("M-34,0 L440,0", "#f2b93b", 13) + risco("M0,-3 L430,-3", "#fffbe6", 4)
    ponta = forma("M430,-40 L528,0 L430,40 L450,0 Z", "#fff0a8", 9)
    pena = forma("M-30,-4 L-78,-32 L-46,-32 L4,-5 Z", "#fff0a8", 7) + forma("M-30,4 L-78,32 L-46,32 L4,5 Z", "#f2b93b", 7)
    puxa = tubo([(196, 566), (x - 26, y + 14)], luz, 60) + risco(f"M236,566 L{x - 44},{y + 40}", sombra, 13) + tubo([(120, 610), (286, 522)], manga, 92) + risco("M282,470 L322,554", punho, 14)
    mao = grupo(forma("M-44,-26 C-34,-50 26,-50 42,-26 C52,2 44,36 12,42 C-24,46 -48,20 -44,-26 Z", luz) + risco("M4,-22 L42,-18 M2,0 L46,3 M0,20 L36,24", sombra, 7), x, y)
    return na_mira(arco) + braco(v, (round(frente[0]), round(frente[1]))) + puxa + na_mira(feixe + haste + pena + ponta) + mao + estrela(950, 190, 38) + estrela(820, 110, 26) + estrela(640, 190, 20)
