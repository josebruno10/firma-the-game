"""O corpo, as roupas e os bracos."""
import math

from .base import BRANCO, LIMAO, PELE, VERDE, bola, forma, grupo, risco, tubo


def camisa_social(k):
    """Camisa de botao com colarinho aberto. As mangas vao ate o pulso."""
    s = forma("M48,610 C62,480 122,420 228,392 L280,372 C312,428 372,426 398,372 L474,394 C556,420 574,498 580,610 Z", k["cor"])
    s += f'<path d="M54,606 C70,496 114,444 168,424 C130,480 118,540 120,606 Z M246,610 C228,540 234,470 260,424 C288,470 298,540 298,610 Z" fill="{k["sombra"]}" opacity="0.75"/>'
    s += risco("M194,610 C192,536 202,462 228,398 M490,610 C488,526 470,448 436,390", traco=8) + risco("M352,430 C358,490 358,550 354,610", k["sombra"], 7)
    s += "".join(bola(372, y, 7, "#fbfaf5", 4) for y in (470, 526, 582))
    s += forma("M276,370 L300,452 L352,418 C322,408 296,390 284,366 Z M400,366 L396,448 L356,418 C376,408 392,390 396,364 Z", k["gola"], 8)
    return s + risco("M292,392 L306,430 M398,388 L392,424", "#ffffff", 4, 'opacity="0.35"')


def logo(x, y, tam=1.0, cor=None):
    q = "".join(f'<rect x="{c * 13}" y="{l * 13}" width="11" height="11" fill="{cor or "#2f9e41"}"/>' for c, l in ((1, 0), (2, 0), (0, 1), (1, 1), (0, 2), (1, 2), (2, 2), (0, 3), (1, 3)))
    return grupo(q + '<circle cx="5.5" cy="5.5" r="6.5" fill="%s"/>' % (cor or "#d8404a"), x, y, 0, tam)


def corpo_de_skin(k):
    """Camiseta de uma cor so, com estampa opcional por cima e a sombra transparente."""
    frente, mangas = "M60,610 C74,484 130,424 232,396 L280,372 C312,428 372,426 398,372 L470,398 C548,424 566,500 572,610 Z", ("M398,372 L470,398 C548,424 566,500 572,610 L486,610 C484,520 460,440 398,372 Z", "M60,610 C74,484 130,424 232,396 C206,460 196,530 198,610 Z")
    s = k.get("estampa", "") + forma(frente, k["cor"])
    if k.get("estampa"): s += forma(frente, "url(#tecido)")
    s += '<path d="M250,610 C230,540 236,470 262,424 C290,470 300,540 300,610 Z" fill="#1d1026" opacity="0.28"/>' + "".join(risco(m, traco=8) for m in mangas)
    s += '<path d="M66,606 C80,500 120,450 170,428 C132,480 120,540 122,606 Z" fill="#1d1026" opacity="0.28"/>'
    s += forma("M280,372 C312,428 372,426 398,372 L414,378 C384,456 300,458 262,380 Z", k["gola"], 8)
    return s + (logo(346, 470, 1.2, "#ffffff") if k.get("logo", True) else "")


def moletom(k):
    """Moletom liso com capuz e cordoes, ou so com a gola redonda (careca)."""
    s = "" if k.get("careca") else forma("M196,420 C190,350 250,330 300,352 L402,352 C452,340 486,372 480,420 Z", k["sombra"])
    s += forma("M52,610 C66,480 124,420 232,392 L286,384 C312,436 372,434 396,384 L470,394 C552,420 572,500 580,610 Z", k["cor"])
    s += '<path d="M60,606 C76,500 118,448 170,426 C134,480 122,540 124,606 Z" fill="#000" opacity="0.28"/>' + risco("M196,610 C194,540 204,470 232,400 M488,610 C486,530 470,450 440,392", traco=8)
    if k.get("careca"): return s + forma("M280,374 C312,430 372,428 398,374 L416,381 C386,458 300,460 264,383 Z", k["sombra"], 8)
    s += forma("M286,384 C312,436 372,434 396,384 L420,390 C392,474 292,476 256,390 Z", k["sombra"], 8)
    return s + risco("M306,446 L300,540 M376,446 L384,532", "#8b90a1", 8)


def corpo(v):
    if v.get("moletom") and v.get("skin"): return moletom(v["skin"])
    if v.get("skin") and v["skin"].get("social"): return camisa_social(v["skin"])
    if v.get("skin"): return corpo_de_skin(v["skin"])
    s = forma("M60,610 C74,484 130,424 232,396 L280,372 C312,428 372,426 398,372 L470,398 C548,424 566,500 572,610 Z", BRANCO[0])
    s += '<path d="M250,610 C230,540 236,470 262,424 C290,470 300,540 300,610 Z" fill="#cfd3e2"/>'
    if v["uniforme"] != "branco":
        s += forma("M398,372 L470,398 C548,424 566,500 572,610 L486,610 C484,520 460,440 398,372 Z", LIMAO[0])
        s += forma("M60,610 C74,484 130,424 232,396 C206,460 196,530 198,610 Z", LIMAO[0]) + '<path d="M66,606 C80,500 120,450 170,428 C132,480 120,540 122,606 Z" fill="#7aa51f"/>'
    if v["uniforme"] == "cheio": s += forma("M198,610 C196,580 198,560 200,540 C320,574 460,566 566,530 L572,610 Z", LIMAO[0])
    s += forma("M280,372 C312,428 372,426 398,372 L414,378 C384,456 300,458 262,380 Z", VERDE[0], 8)
    return s + logo(346, 470, 1.2)


def braco(v, mao, item_atras="", item_frente="", dedos=True):
    luz, sombra = PELE[v["pele"]]
    k = v.get("skin")
    manga = (k["cor"], k["sombra"]) if k else LIMAO if v["uniforme"] != "branco" else BRANCO
    x, y = mao
    dist = math.hypot(x - 490, y - 474)
    ux, uy = (x - 490) / dist, (y - 474) / dist                       # direcao do braco
    P = lambda ao_longo, ao_lado: (round(490 + ux * ao_longo - uy * ao_lado), round(474 + uy * ao_longo + ux * ao_lado))
    linha = lambda a, b: "M%d,%d L%d,%d" % (*a, *b)
    fim = dist - 96 if k and k.get("social") else dist * 0.4       # a camisa social cobre o braco ate o pulso
    s = item_atras + tubo([P(fim, 0), (x, y)], luz, 58) + risco(linha(P(fim, 20), P(dist, 20)), sombra, 14)
    pontas = P(-20, -48), P(fim + 26, -48), P(fim + 26, 48), P(-20, 48)
    d = "M%d,%d L%d,%d L%d,%d L%d,%d" % tuple(k for q in pontas for k in q)
    s += forma(d, manga[0]) + (forma(d, "url(#tecido)") if k and k.get("estampa") else "") + risco(linha(P(0, 34), P(fim + 14, 34)), manga[1], 16)
    if k or v["uniforme"] == "branco": s += risco(linha(P(fim + 17, -40), P(fim + 17, 40)), k["gola"] if k else VERDE[0], 14)
    s += forma(f"M{x - 44},{y - 24} C{x - 40},{y - 52} {x + 30},{y - 56} {x + 44},{y - 28} C{x + 56},{y + 4} {x + 46},{y + 40} {x + 14},{y + 46} C{x - 20},{y + 50} {x - 46},{y + 30} {x - 44},{y - 24} Z", luz)
    if dedos: s += risco(f"M{x + 6},{y - 22} L{x + 44},{y - 18} M{x + 4},{y} L{x + 48},{y + 4} M{x + 2},{y + 22} L{x + 40},{y + 26}", sombra, 7)
    return s + item_frente
