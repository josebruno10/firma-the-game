"""As cores, as medidas e as formas com que tudo e desenhado: Tela, capsula, dobra."""
import math
from pathlib import Path

from PIL import Image

IMG = Path(__file__).resolve().parents[2] / "img"
DESENHOS = Path(__file__).resolve().parents[1]                    # partes desenhadas a mao pela turma
LARG, ALT, CX, CHAO = 256, 160, 100, 150


def cor(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def tons(*lista):
    """Tres tons: sombra, base e luz."""
    return [cor(h) for h in lista]


LINHA = cor("#1d1626")
BRANCO = tons("#b7bfd6", "#e9edf5", "#ffffff")
VERDE = tons("#1d6b3a", "#2f9e4f", "#5cc46d")
LIMAO = tons("#5f8f1f", "#8cc030", "#b9e05a")
JEANS = tons("#33548a", "#4a77b8", "#7aa5da")
PRETO = tons("#17151f", "#2b2935", "#454254")
CARVAO = tons("#121019", "#211f2b", "#38354a")
CINZA = tons("#4a4d5c", "#696d7e", "#8b90a1")
BEGE = tons("#9c8a6c", "#c4b18d", "#e0d1b0")
VERMELHO = tons("#9c2430", "#d8404a", "#f27a74")
AZUL = tons("#22386e", "#3557a5", "#5c82d3")
LARANJA = tons("#a34a1c", "#e07a30", "#ffb066")
ROXO = tons("#35206e", "#5b38b0", "#8f6be0")
ACO = tons("#6f7a8e", "#aab5c6", "#e8edf5")
AGUA = tons("#2c6fc0", "#4fa6ea", "#c4e9ff")
TURQUESA = tons("#0e7378", "#17a3a2", "#62d6cc")
VINHO = tons("#470f22", "#74203b", "#a03e5a")
SALMAO = tons("#bd3d3c", "#ec625d", "#ff9c8f")
MOLETOM = tons("#212026", "#2f2e35", "#3b3a43")
COSTURA = cor("#09080c")
FOLHA = tons("#125233", "#1c7c47", "#3fae66")                    # a camisa social do Professor
JEANS_ESCURO = tons("#141c36", "#222f58", "#3d5088")
SINO = tons("#65727d", "#76848f", "#85929c")
ASFALTO = tons("#101418", "#1c2328", "#343d44")
MARINHO = tons("#12123e", "#22246a", "#43469c")
# Tons que so existem na roupa "livre": o jogo troca cada um pela cor que a pessoa escolher (js/lutadores/visual.js).
LIVRE_CAMISA = tons("#a53f1f", "#e2662d", "#ff9d5c")
LIVRE_CALCA = tons("#1b3b3d", "#2a5a5c", "#45827f")
PELES = {
    "palida": tons("#d9b6a5", "#f1ddce", "#fbeee3"),
    "branca": tons("#d8a283", "#f8d3b6", "#ffeadb"),
    "clara": tons("#c98d68", "#efbd95", "#ffdcbc"),
    "trigo": tons("#b87d58", "#e2ab84", "#f8cfac"),
    "parda": tons("#ab744e", "#d79d72", "#f1c39b"),
    "dourada": tons("#a8683f", "#d2935f", "#edb686"),
    "morena": tons("#96603f", "#c68a5e", "#e3ad80"),
    "negra": tons("#5b3626", "#855239", "#a8714f"),
    "bronze": tons("#935739", "#be7b50", "#d69a70"),
    "raiva": tons("#94241f", "#d8432f", "#ff8361"),
    "amarela": tons("#b9851a", "#f0c02c", "#ffe678"),
    "boneco": tons("#8d8798", "#b9b4c4", "#dedbe6"),
}
FUMO = tons("#0b0a11", "#1a1823", "#35323f")
NEVOA = cor("#6f6d80")
VAPOR = tons("#b4b9c9", "#dfe2ea", "#ffffff")
OLHO_ACESO = cor("#fdfeff")
QUIABO = tons("#3d6a20", "#6ea332", "#a9d860")
CEREJA = tons("#7a1424", "#bd2a3c", "#ea5a62")
CABELOS = {
    "preto": tons("#17131f", "#2c2637", "#4c4460"),
    "castanho": tons("#3a2119", "#5d3827", "#875840"),
    "cafe": tons("#1c110d", "#38231a", "#6b4833"),
    "chocolate": tons("#2a1711", "#48291c", "#754b35"),
}


class Tela:
    """Folha de pixels. Cada peca entra com contorno escuro por fora."""

    def __init__(self, larg=LARG, alt=ALT, chao=CHAO, borda=0):
        self.im = Image.new("RGBA", (larg, alt))
        self.px, self.larg, self.alt, self.chao, self.borda = self.im.load(), larg, alt, chao, borda

    def ponto(self, x, y, c):
        x, y = round(x) + self.borda, round(y) + self.borda
        if 0 <= x < self.larg and 0 <= y < min(self.alt, self.chao):
            self.px[x, y] = c

    def colar(self, peca, contorno=LINHA):
        """peca = {(x, y): cor}"""
        if contorno:
            for x, y in peca:
                for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if v not in peca:
                        self.ponto(*v, contorno)
        for (x, y), c in peca.items():
            self.ponto(x, y, c)


def capsula(a, b, ra, rb, t, peca=None):
    peca = {} if peca is None else peca
    dx, dy = b[0] - a[0], b[1] - a[1]
    comp, m = dx * dx + dy * dy or 1e-6, max(ra, rb) + 1
    for y in range(int(min(a[1], b[1]) - m), int(max(a[1], b[1]) + m) + 2):
        for x in range(int(min(a[0], b[0]) - m), int(max(a[0], b[0]) + m) + 2):
            k = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / comp))
            nx, ny = x - a[0] - dx * k, y - a[1] - dy * k
            r = ra + (rb - ra) * k
            if math.hypot(nx, ny) <= r:
                luz = (0.35 * nx - 0.94 * ny) / max(r, 1)
                peca[x, y] = t[2] if luz > 0.55 else t[0] if luz < -0.4 else t[1]
    return peca


def polar(o, graus, dist):
    """0 = para cima; positivo = para a frente (direita)."""
    a = math.radians(graus)
    return o[0] + math.sin(a) * dist, o[1] - math.cos(a) * dist


def dobra(ini, fim, l1, l2, lado):
    """Joelho ou cotovelo entre dois pontos. Devolve (dobra, ponta)."""
    dx, dy = fim[0] - ini[0], fim[1] - ini[1]
    d = max(1e-3, math.hypot(dx, dy))
    al = min(d, l1 + l2 - 0.3)
    ux, uy = dx / d, dy / d
    p = (l1 * l1 - l2 * l2 + al * al) / (2 * al)
    h = math.sqrt(max(0, l1 * l1 - p * p)) * lado
    return (ini[0] + ux * p - uy * h, ini[1] + uy * p + ux * h), (ini[0] + ux * al, ini[1] + uy * al)
