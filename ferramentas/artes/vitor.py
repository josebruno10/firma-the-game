"""A arte do Vitor e o susto de quem ele pega por tras."""
import math

from .base import PELE, cachos, forma, grupo, risco, tubo
from .cabeca import ROSTO, cabeca, oculos, oculos_fino
from .corpo import braco, corpo
from .pecas import estrela


def luva(x, y, giro, tam=1.0):
    """Luva de boxe com a ponta para cima."""
    s = forma("M-40,58 L40,58 L46,112 L-46,112 Z", "#fbfaf5") + risco("M-42,84 L42,84", "#cfd3e2", 8)
    s += forma("M-58,-6 C-66,-70 -34,-104 10,-102 C58,-100 78,-58 66,-4 C60,34 52,54 42,62 L-42,62 C-54,44 -58,26 -58,-6 Z", "#d8404a") + '<path d="M-48,-14 C-54,-62 -30,-90 4,-90 C-20,-70 -30,-20 -30,52 L-40,52 C-46,34 -48,10 -48,-14 Z" fill="#9c2430"/>'
    s += risco("M22,-86 C44,-78 52,-52 48,-26", "#ffb3a8", 10) + forma("M-62,30 C-90,18 -92,-28 -64,-38 C-44,-42 -34,-22 -36,0 C-36,18 -44,34 -62,30 Z", "#d8404a", 8)
    return grupo(s, x, y, giro, tam)


def arte_vitor(v):
    """Direto de direita: a luva vem para a frente."""
    vento = "".join(risco(d, "#e6dcff", 13) for d in ("M560,250 L700,214", "M604,560 L760,540", "M640,170 L720,146"))
    return vento + braco(v, (760, 392), "", "", False) + luva(842, 370, 78, 1.35) + estrela(1000, 214, 40) + estrela(930, 130, 24)


def vulto():
    """A sombra do Vitor atras de alguem: Black Power, luvas para cima e so os olhos acesos."""
    cor, luz = "#130925", "#cbb6ff"
    volta = [(300 + math.cos(g) * 138, 104 + math.sin(g) * 124, 56) for g in [math.radians(a) for a in range(0, 360, 24)]]
    bolas = [(300, 104, 140), *volta, (24, 128, 66), (706, 96, 66)]
    corpo_ = "M-20,720 C0,500 90,386 236,344 L370,344 C520,378 600,480 620,720 Z"
    bracos = "M96,470 C40,400 14,300 22,170 M508,450 C620,390 690,280 704,140"
    rosto = lambda extra: f'<path d="{ROSTO}" transform="translate(-52 -16)" {extra}/>'
    s = f'<g opacity="0.6">' + rosto(f'fill="none" stroke="{luz}" stroke-width="22"') + f'<path d="{corpo_}" fill="none" stroke="{luz}" stroke-width="22"/><path d="{bracos}" fill="none" stroke="{luz}" stroke-width="112" stroke-linecap="round"/>' + "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r + 11}" fill="{luz}"/>' for x, y, r in bolas) + "</g>"
    s += f'<path d="{corpo_}" fill="{cor}"/><path d="{bracos}" fill="none" stroke="{cor}" stroke-width="90" stroke-linecap="round"/><path d="M244,250 L240,372 L372,372 L352,250 Z" fill="{cor}"/>' + rosto(f'fill="{cor}"') + "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{cor}"/>' for x, y, r in bolas)
    s += "".join(risco(f"M{x - 15:.0f},{y + 6:.0f} A17,17 0 0 1 {x + 13:.0f},{y - 8:.0f}", "#33215e", 8) for x, y, r in volta) + risco("M-16,196 L62,196 M664,160 L744,166", "#33215e", 10)
    for x, vira, tam in ((278, 1, 1), (364, -1, 0.8)):         # os olhos bravos
        olho = "M-44,-26 C-16,-22 18,-10 40,14 C16,26 -24,20 -44,-26 Z"
        s += f'<g transform="translate({x} 196) scale({vira * tam} {tam})"><path d="{olho}" fill="#fff" stroke="#fff" stroke-width="30" stroke-linejoin="round" opacity="0.16"/><path d="{olho}" fill="#f6f0ff"/></g>'
    return s


def arte_medo(v):
    """O adversario do Vitor no Mr. Css: maos no rosto e a sombra logo atras."""
    luz, sombra = PELE[v["pele"]]
    tras, frente = v["estilo"](v["cabelo"])
    if v.get("nuca"): tras = cachos([(238, 226, 28), (252, 262, 26), (228, 264, 20)], v["nuca"], 4) + tras
    lente = grupo(oculos_fino() if v["oculos"] == "fino" else oculos(v["oculos"] == "redondo"), 6, 14, 2) if v["oculos"] else ""
    def mao(x, y, lado, pe):
        dedos = risco("M-10,-44 L-6,-6 M10,-46 L10,-6 M-28,-34 L-20,-2", sombra, 6)
        palma = forma("M-40,-20 C-44,-46 -30,-58 -20,-48 C-14,-66 2,-66 6,-50 C14,-64 30,-58 28,-40 C42,-40 44,-20 38,0 C34,34 18,50 -6,48 C-30,46 -38,16 -40,-20 Z", luz)
        k, no = v.get("skin"), lambda q: (round(pe + (x + lado * 4 - pe) * q), round(640 + (y + 34 - 640) * q))
        (a, b), (e, f) = no(0.72), no(1)
        lado_x, lado_y = (f - b) / math.hypot(e - a, f - b) * 34, -(e - a) / math.hypot(e - a, f - b) * 34
        manga = forma(f"M{pe - 40},640 L{a + lado_x:.0f},{b + lado_y:.0f} L{a - lado_x:.0f},{b - lado_y:.0f} L{pe + 40},640 Z", k["cor"]) + risco(f"M{a + lado_x * 0.86:.0f},{b + lado_y * 0.86 + 10:.0f} L{a - lado_x * 0.86:.0f},{b - lado_y * 0.86 + 10:.0f}", k["gola"], 14) if k and k.get("social") else ""
        return tubo([(pe, 640), (x + lado * 4, y + 34)], luz, 56) + risco(f"M{pe + lado * 16},640 L{x + lado * 20},{y + 48}", sombra, 12) + manga + f'<g transform="translate({x} {y}) scale({lado} 1) rotate(-14)">{palma}{dedos}</g>'
    pessoa = tras + corpo(v) + cabeca({**v, "medo": True}) + lente + frente + mao(262, 330, 1, 214) + mao(446, 322, -1, 510)
    return grupo(vulto(), -44, 0) + grupo(pessoa, 262, 58)
