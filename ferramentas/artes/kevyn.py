"""A arte do Kevyn."""
import math
import random

from .corpo import corpo
from .pecas import fumaca


def cena_kevyn(v, _):
    """Apagao Absoluto: do peito para cima, todo preto, com fumaca nos ombros e so os dois olhos acesos."""
    rnd = random.Random(67)
    s = '<rect x="-60" y="-80" width="1240" height="760" fill="#050408"/>'
    for k in range(46):                                                       # riscos finos de luz nas bordas
        g = rnd.uniform(0, 2 * math.pi)
        a, b = rnd.uniform(0.86, 1.02), rnd.uniform(1.12, 1.5)
        s += f'<path d="M{536 + math.cos(g) * 560 * a:.0f},{262 + math.sin(g) * 330 * a:.0f} L{536 + math.cos(g) * 560 * b:.0f},{262 + math.sin(g) * 330 * b:.0f}" stroke="#fff" stroke-width="{rnd.uniform(1.5, 5):.1f}" stroke-linecap="round" opacity="{rnd.uniform(0.45, 1):.2f}"/>'
    corpo = "M214,640 C214,520 262,452 372,424 L446,396 L452,352 C404,322 380,270 384,214 L372,210 C352,196 356,164 376,158 C350,120 372,66 416,62 C430,28 486,14 520,32 C560,10 620,30 630,66 C668,82 674,134 650,164 C660,196 656,222 662,236 L678,262 C680,274 668,278 658,278 C656,316 640,344 610,352 L612,392 L690,420 C800,450 846,520 850,640 Z"
    brilho = "".join(f'<path d="{corpo}" fill="none" stroke="#a7a5ba" stroke-width="{l}" opacity="{o}"/>' for l, o in ((34, 0.07), (20, 0.12), (9, 0.55)))
    for x, y, t in ((250, 470, 1.5), (182, 400, 1.1), (300, 404, 1.0), (140, 300, .8), (232, 312, .66), (806, 462, 1.5), (880, 392, 1.15), (762, 396, 1.0), (926, 292, .8), (836, 306, .62), (180, 210, .5), (902, 200, .5)): s += fumaca(x, y, t)
    s += brilho + f'<path d="{corpo}" fill="#0a0910"/>'
    for x, y, t in ((286, 520, 1.3), (190, 566, 1.5), (780, 524, 1.3), (880, 572, 1.5), (420, 560, 1.0), (650, 566, 1.0)): s += fumaca(x, y, t, contorno="#3a3748")
    for d in ("M470,196 L548,218 C542,246 484,240 470,196 Z", "M582,220 L642,200 C638,240 592,246 582,220 Z"):      # os olhos
        s += "".join(f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{l}" opacity="{o}" stroke-linejoin="round"/>' for l, o in ((44, 0.07), (26, 0.14), (12, 0.35))) + f'<path d="{d}" fill="#fff"/>'
    return s
