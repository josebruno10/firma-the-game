"""As cores, o traco e as formas simples que todas as artes usam."""
import math
import random
from pathlib import Path

IMG = Path(__file__).resolve().parent.parent.parent / "img"
TINTA = "#1d1026"
PELE = {"palida": ("#f6e2d3", "#deb9a7"), "branca": ("#fbdcc4", "#e5b394"), "clara": ("#f6cba6", "#dfa27c"), "parda": ("#dca67c", "#b97f58"), "trigo": ("#e9b48c", "#c68c64"), "dourada": ("#dc9c68", "#b87446"), "morena": ("#c08457", "#955f3c"), "negra": ("#8a5636", "#653a24"), "bronze": ("#be7b50", "#935739"), "raiva": ("#e0492f", "#a32a20"), "amarela": ("#f2c42e", "#c48f1c")}
CAFE = ("#35211a", "#6b4833")
PRETO = ("#2c2438", "#4a3f5e")
VERDE_ESCURO = ("#1f5a2b", "#3d8a49")
BRANCO, LIMAO, VERDE = ("#fbfaf5", "#cfd3e2"), ("#a5d02f", "#7aa51f"), ("#2f9e41", "#1f7430")


def forma(d, cor, traco=9, extra=""):
    return f'<path d="{d}" fill="{cor}" stroke="{TINTA}" stroke-width="{traco}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def risco(d, cor=TINTA, traco=7, extra=""):
    return forma(d, "none", traco, extra).replace(f'stroke="{TINTA}"', f'stroke="{cor}"')


def tubo(pontos, cor, largura, contorno=9):
    d = "M" + " L".join(f"{x},{y}" for x, y in pontos)
    return risco(d, TINTA, largura + 2 * contorno) + risco(d, cor, largura)


def bola(x, y, r, cor, traco=9):
    return f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{cor}" stroke="{TINTA}" stroke-width="{traco}"/>'


def cachos(centros, cores, semente=1, traco=18):
    """Varias bolas com um contorno so, e voltinhas por dentro."""
    rnd = random.Random(semente)
    s = "".join(bola(x, y, r, cores[0], traco) for x, y, r in centros) + "".join(bola(x, y, r, cores[0], 0) for x, y, r in centros)
    for x, y, r in centros:
        g = rnd.uniform(-2.6, -1.2)
        a, b = (x + math.cos(g) * r * 0.62, y + math.sin(g) * r * 0.62), (x + math.cos(g + 1.7) * r * 0.62, y + math.sin(g + 1.7) * r * 0.62)
        s += risco(f"M{a[0]:.0f},{a[1]:.0f} A{r * 0.62:.0f},{r * 0.62:.0f} 0 0 1 {b[0]:.0f},{b[1]:.0f}", cores[1], 7)
    return s


def grupo(conteudo, x=0, y=0, giro=0, tam=1):
    return f'<g transform="translate({x} {y}) rotate({giro}) scale({tam})">{conteudo}</g>'
