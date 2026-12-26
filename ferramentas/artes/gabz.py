"""A arte do Gabz."""
from .base import BRANCO, PELE, VERDE, forma, grupo, risco, tubo
from .pecas import coracao


def morcego(x, y, tam=1.0, giro=0):
    """Coracao com asas de morcego e presas."""
    asa = "M-34,-22 C-66,-74 -120,-78 -156,-36 C-130,-40 -118,-26 -114,-6 C-98,-22 -80,-18 -70,2 C-58,-12 -42,-10 -28,6 Z"
    asas = forma(asa, "#4a1838", 8) + '<g transform="scale(-1 1)">' + forma(asa, "#4a1838", 8) + "</g>"
    cara = '<path d="M-22,-20 L-6,-12 L-20,-6 Z M22,-20 L6,-12 L20,-6 Z" fill="#fff"/><path d="M-16,6 L-4,6 L-10,24 Z M16,6 L4,6 L10,24 Z" fill="#fff"/>'
    return grupo(asas, x, y, giro, tam) + coracao(x, y, tam, "#e03a5a", giro, False) + grupo(cara, x, y, giro, tam)


def arte_gabz(v):
    """Manda um beijinho: a mao aberta perto da boca e os coracoes saindo voando."""
    luz, sombra = PELE[v["pele"]]
    k = v.get("skin")
    manga = (k["cor"], k["sombra"], k["gola"]) if k else (*BRANCO[:2], VERDE[0])
    s = tubo([(668, 560), (560, 392)], luz, 60) + risco("M640,560 L540,404", sombra, 13)
    s += forma("M436,470 L500,420 L700,530 L676,620 L440,620 Z", manga[0]) + (forma("M436,470 L500,420 L700,530 L676,620 L440,620 Z", "url(#tecido)") if k and k.get("estampa") else "") + risco("M462,600 L650,604", manga[1], 16) + risco("M690,536 L668,606", manga[2], 14)
    s += forma("M474,338 C500,326 590,330 622,344 C640,354 632,372 612,374 C606,398 566,412 530,406 C492,400 466,366 474,338 Z", luz) + risco("M540,356 L616,356 M546,374 L606,374", sombra, 7)
    ar = coracao(560, 262, 0.55, "#ff8fa8", -14) + coracao(664, 210, 0.8, "#e03a5a", 10) + coracao(690, 330, 0.5, "#ff8fa8", 18) + coracao(1010, 110, 0.55, "#ff8fa8", -10)
    return s + ar + morcego(842, 150, 1.0, -8) + morcego(880, 372, 1.25, 7)
