"""A arte do Ze, normal e com a espada acesa."""
import math
import random

from .base import bola, forma, grupo, risco
from .corpo import braco
from .pecas import estrela


# ---------------------------------------------------------------- objetos
def petala(x, y, giro, cor="#d8404a", tam=1):
    return grupo(forma("M0,-20 C22,-14 20,16 0,24 C-20,16 -22,-14 0,-20 Z", cor, 6), x, y, giro, tam)


ROSAS = ("#5c0d2a", "#961536", "#d3243f", "#f2505a", "#ffa59a")          # as cores da rosa em pixel
CHAMAS = ("#8a0f3c", "#d61f48", "#ff5a78", "#ffb0b4", "#fff6ec")


def rosa_aberta(x, y, r, giro=0):
    """Rosa com tres voltas de petalas e o miolo enrolado."""
    s = "".join(grupo(forma("M0,-30 C34,-26 44,18 0,34 C-44,18 -34,-26 0,-30 Z", "#2f9e41", 8), math.sin(math.radians(g)) * 88, -math.cos(math.radians(g)) * 88, g, 0.8) for g in (100, 175, 250))
    for n, longe, tam, cor, luz, g0 in ((5, 52, 1.5, ROSAS[1], ROSAS[2], 0), (5, 34, 1.2, ROSAS[2], ROSAS[3], 36), (4, 18, 0.95, ROSAS[3], ROSAS[4], 15)):
        for k in range(n):
            g = g0 + k * 360 / n
            petala_ = forma("M-34,8 C-44,-24 -18,-40 0,-32 C18,-40 44,-24 34,8 C20,30 -20,30 -34,8 Z", cor, 7) + risco("M-26,-12 C-20,-26 -8,-28 0,-24 C8,-28 20,-26 26,-12", luz, 6)
            s += grupo(petala_, round(math.sin(math.radians(g)) * longe, 1), round(-math.cos(math.radians(g)) * longe, 1), g, tam)
    s += bola(0, 0, 21, ROSAS[1], 6) + risco("M-10,6 A12,12 0 1 1 9,8 M-3,5 A6,6 0 1 1 5,1", ROSAS[4], 5)
    return grupo(s, x, y, giro, r / 90)


def katana(chama=False):
    """Deitada, com a mao no zero e a ponta para a direita."""
    s = forma("M-128,-17 L62,-17 L62,17 L-128,17 Z", "#2c2438") + "".join(forma(f"M{x},-13 L{x + 15},0 L{x},13 L{x - 15},0 Z", ROSAS[2], 5) for x in range(-104, 60, 38))
    s += forma("M-146,-21 L-122,-21 L-122,21 L-146,21 Z", "#f2b93b")
    fio = "M70,-17 C220,-14 350,-32 486,-82 L468,-46 C350,2 220,20 70,17 Z"
    if chama:
        meio = lambda u: -0.00034 * max(0, u - 70) ** 2          # a mesma curva da lamina
        linguas = [(64, 74, 84), (138, 66, 128), (204, 78, 98), (282, 62, 122), (344, 70, 84), (414, 64, 66)]      # inicio, largura e altura
        for k, tam in enumerate((1, 0.74, 0.5, 0.26)):
            d = f"M60,{12 + 26 * tam:.0f} L62,-16"
            for u, larg, alto in linguas:                        # cada labareda sobe curva e volta para a lamina
                h, y0, y1 = alto * tam, meio(u) - 16, meio(u + larg) - 16
                d += f" C{u - 12},{y0 - h * 0.55:.0f} {u + larg * 0.1:.0f},{y0 - h * 0.7:.0f} {u - 8 + larg * 0.1:.0f},{y0 - h - 10:.0f} C{u + larg * 0.55:.0f},{y0 - h * 0.8:.0f} {u + larg * 0.8:.0f},{y0 - h * 0.35:.0f} {u + larg},{y1:.0f}"
            d += f" Q500,{meio(490) - 20:.0f} {536 - k * 12},{meio(536) - 16:.0f} Q440,{meio(440) + 34 * tam + 14:.0f} 300,{meio(300) + 40 * tam + 14:.0f} Q180,{meio(180) + 34 * tam + 18:.0f} 60,{12 + 26 * tam:.0f} Z"
            s += forma(d, CHAMAS[k], 9) if k == 0 else f'<path d="{d}" fill="{CHAMAS[k]}"/>'
        s += f'<path d="{fio}" fill="{CHAMAS[4]}"/>' + risco("M84,-10 C220,-6 350,-24 470,-70", CHAMAS[3], 6)
    else:
        s += forma(fio, "#cfd6e6") + '<path d="M74,4 C220,8 350,-10 472,-54 L464,-46 C350,-2 220,16 74,13 Z" fill="#ffffff"/>' + risco("M80,-9 C220,-6 345,-24 462,-66", "#8a93ad", 7)
        s += risco("M74,-22 C104,-22 104,20 134,20 C164,20 160,-24 190,-24 C218,-24 212,12 238,10", "#1c4a35", 17) + risco("M74,-22 C104,-22 104,20 134,20 C164,20 160,-24 190,-24 C218,-24 212,12 238,10", "#2f9e41", 9)
        s += grupo(forma("M0,0 C10,-30 44,-34 62,-18 C52,8 22,16 0,0 Z", "#5cc46d", 7), 238, 10, 20) + grupo(forma("M0,0 C10,-30 44,-34 62,-18 C52,8 22,16 0,0 Z", "#2f9e41", 7), 186, -24, -50, 0.8)
    return s + forma("M58,-46 L80,-46 L80,46 L58,46 Z", "#f2b93b")


def terminal(x, y):
    """Janela com > _ e uma estrelinha laranja ao lado."""
    s = forma("M0,0 L236,0 L236,132 L0,132 Z", "#1b192e", 10) + '<path d="M4,4 L232,4 L232,34 L4,34 Z" fill="#3e3a5c"/>'
    s += "".join(f'<circle cx="{24 + k * 26}" cy="19" r="8" fill="{c}"/>' for k, c in enumerate(("#ff5f56", "#ffbd2e", "#27c93f")))
    s += risco("M112,62 L140,83 L112,104 M156,106 L196,106", "#86ef96", 11)
    estrela = lambda x, y, r: f'<path d="M{x},{y - r} Q{x + r * .18:.0f},{y - r * .18:.0f} {x + r},{y} Q{x + r * .18:.0f},{y + r * .18:.0f} {x},{y + r} Q{x - r * .18:.0f},{y + r * .18:.0f} {x - r},{y} Q{x - r * .18:.0f},{y - r * .18:.0f} {x},{y - r} Z" fill="#ffa25c"/>'
    s += estrela(54, 88, 34) + estrela(84, 58, 14)
    return grupo(s, x, y, -4)


def petalas_no_ar(semente, n):
    rnd = random.Random(semente)
    return "".join(petala(rnd.randint(520, 1040), rnd.randint(-20, 560), rnd.randint(0, 360), rnd.choice(ROSAS[2:4]), round(rnd.uniform(0.7, 1.3), 2)) for _ in range(n))


def arte_ze(v):
    return petalas_no_ar(3, 12) + terminal(770, 330) + braco(v, (640, 440), grupo(katana(), 640, 440, -52), "") + grupo(rosa_aberta(0, 0, 54), 684, 384, 10)


def arte_chama(v):
    return petalas_no_ar(8, 30) + braco(v, (640, 440), grupo(katana(chama=True), 640, 440, -44), "") + grupo(rosa_aberta(0, 0, 60), 690, 392, 10)
