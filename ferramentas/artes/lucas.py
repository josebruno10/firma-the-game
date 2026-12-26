"""A arte do Lucas."""
from .base import TINTA, forma, grupo, risco, tubo
from .corpo import braco
from .pecas import gota


def caveira(x, y, tam=1.0):
    """A caveira laranja do moletom do Lucas."""
    osso, fundo = "#e8552c", "#1c1b21"
    s = f'<path d="M-52,-14 C-54,-62 54,-62 52,-14 C52,8 42,18 34,22 L34,50 L-34,50 L-34,22 C-42,18 -52,8 -52,-14 Z" fill="{osso}"/>'
    s += f'<ellipse cx="-22" cy="-8" rx="14" ry="16" fill="{fundo}"/><ellipse cx="22" cy="-8" rx="14" ry="16" fill="{fundo}"/><path d="M0,8 L9,24 L-9,24 Z" fill="{fundo}"/>'
    s += '<path d="M-40,-26 C-34,-46 -14,-50 4,-48 C-8,-40 -22,-36 -30,-22 Z" fill="#ffa24a"/><path d="M36,-34 C50,-14 48,8 34,18 C40,0 40,-16 36,-34 Z" fill="#a82a22"/>'
    return grupo(s + "".join(risco(f"M{k},34 L{k},52", fundo, 6) for k in (-18, 0, 18)), x, y, 0, tam)


# As letras da estampa em riscos, cada uma em uma caixa de 20 x 34.
LETRAS_DA_BANDA = dict(S="M18,4 C6,-3 -2,8 6,14 L13,19 C22,26 14,38 1,31", E="M18,1 L2,1 L2,33 L18,33 M2,16 L14,16", P="M2,34 L2,1 C22,-2 22,20 2,18", U="M2,0 L2,24 C2,37 18,37 18,24 L18,0",
              L="M2,0 L2,33 L18,33", T="M0,1 L20,1 M10,1 L10,34", R="M2,34 L2,1 C22,-2 22,18 2,17 L18,34", A="M0,34 L10,0 L20,34 M4,22 L16,22")


def palavra(texto, x, y, cor, tam=1.0):
    return grupo("".join(f'<g transform="translate({i * 27} 0)">{risco(LETRAS_DA_BANDA[l], cor, 6)}</g>' for i, l in enumerate(texto)), x, y, 0, tam)


def arte_lucas(v):
    """Seringa cesio 137: a agulha vem para a frente, cheia de um liquido verde que brilha."""
    s = palavra("SEPULTURA", 236, 462, "#d8303f", 0.9) + caveira(338, 536, 0.72) if v.get("moletom") else ""
    brilho = '<radialGradient id="cesio"><stop offset="0" stop-color="#d8ffc8" stop-opacity="0.95"/><stop offset="0.5" stop-color="#4fe05a" stop-opacity="0.55"/><stop offset="1" stop-color="#1c7a2c" stop-opacity="0"/></radialGradient><circle cx="800" cy="300" r="210" fill="url(#cesio)"/>'
    seringa = tubo([(-150, 0), (-20, 0)], "#aab5c6", 14, 7) + forma("M-166,-44 L-146,-44 L-146,44 L-166,44 Z", "#aab5c6", 8)
    seringa += forma("M-22,-52 L-4,-52 L-4,52 L-22,52 Z", "#e8edf5", 8) + forma("M-4,-36 L214,-36 L214,36 L-4,36 Z", "#fbfaf5", 9)
    seringa += '<path d="M34,-26 L206,-26 L206,26 L34,26 Z" fill="#4fe05a"/><path d="M40,-20 L200,-20 L200,-8 L40,-8 Z" fill="#d8ffc8"/><path d="M22,-28 L36,-28 L36,28 L22,28 Z" fill="#2c2438"/>' + "".join(risco(f"M{k},36 L{k},{12 if k % 80 else 2}", traco=5) for k in range(60, 210, 20))
    seringa += forma("M214,-16 L240,-10 L240,10 L214,16 Z", "#aab5c6", 8) + forma("M240,-4 L352,-2 L366,4 L240,5 Z", "#e8edf5", 5)
    s += brilho + braco(v, (640, 382), grupo(seringa, 676, 352, -14), dedos=True)
    gota = lambda x, y, t: grupo(forma("M0,-30 C16,-6 22,6 22,16 A22,22 0 0 1 -22,16 C-22,6 -16,-6 0,-30 Z", "#4fe05a", 7) + risco("M-8,14 A9,9 0 0 0 0,23", "#d8ffc8", 4), x, y, 0, t)
    s += gota(1034, 318, .9) + gota(1006, 392, .6)
    perigo = "".join(f'<path d="M0,-14 L-30,-62 A68,68 0 0 1 30,-62 Z" transform="rotate({k})" fill="{TINTA}"/>' for k in (0, 120, 240))      # o sinal de radiacao
    return s + grupo(f'<circle r="78" fill="#ffd21f" stroke="{TINTA}" stroke-width="9"/>{perigo}<circle r="11" fill="{TINTA}"/>', 640, 150, 10, .9)
