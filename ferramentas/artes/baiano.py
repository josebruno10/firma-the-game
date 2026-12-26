"""A arte do Baiano e o gigante do modo acordado."""
from .base import BRANCO, LIMAO, PELE, TINTA, forma, grupo, risco, tubo
from .corpo import braco, logo
from .pecas import fumaca, raios


def arte_baiano(v):
    """Acordou bravo e jogou a rede da bandeira da Bahia, com os postes de madeira e tudo."""
    madeira, veio, claro = "#9c6637", "#6b4124", "#cf975c"
    sombra = PELE[v["pele"]][1]
    def poste(y, giro):
        d = tubo([(-250, 0), (250, 0)], madeira, 48) + risco("M-226,14 L226,14 M-60,-2 L20,-2 M90,2 L150,2", veio, 8) + risco("M-220,-13 L-40,-13 M10,-13 L120,-13", claro, 6)
        return grupo(d + tubo([(-250, -46), (-250, 46)], madeira, 40), 0, y, giro)
    onda = lambda y: f"M-150,{y} C-90,{y - 34} -50,{y + 30} 10,{y} C70,{y - 32} 110,{y + 26} 158,{y - 6}"
    volta = lambda y: f"L158,{y - 6} C110,{y + 26} 70,{y - 32} 10,{y} C-50,{y + 30} -90,{y - 34} -150,{y}"
    pano = "".join(f'<path d="{onda(-112 + k * 56)} {volta(-56 + k * 56)} Z" fill="{"#fbfaf5" if k % 2 == 0 else "#d8303f"}"/>' for k in range(4))
    pano += f'<clipPath id="canto"><rect x="-170" y="-200" width="136" height="400"/></clipPath><g clip-path="url(#canto)"><path d="{onda(-112)} {volta(0)} Z" fill="#2b56b8"/></g>' + grupo('<path d="M0,-34 L34,24 L-34,24 Z" fill="#fff"/>', -94, -56, 0, 0.9)
    pano += risco(f"{onda(-112)} {volta(112)} Z", traco=11) + "".join(f'<path d="M{x},-104 Q{x + 22},0 {x - 6},108" fill="none" stroke="#1d1026" stroke-width="14" opacity="0.15"/>' for x in (-36, 44, 112))
    corda = "".join(risco(f"M{x},-124 Q{x + 14},0 {x},122", TINTA, 24) + risco(f"M{x},-124 Q{x + 14},0 {x},122", "#d8c7a0", 13) for x in (-150, 156))
    rede = grupo(poste(-54, 7) + poste(58, -7) + pano + corda, 792, 236, -24, 0.88)
    vento = "".join(risco(d, "#fff0bd", 13) for d in ("M560,96 L650,58", "M548,176 L612,150", "M700,470 L800,428", "M860,470 L930,440"))
    fumaca = "".join(forma("M-30,14 C-46,-6 -26,-30 -8,-22 C2,-42 34,-34 32,-12 C48,-4 40,20 20,18 Z", "#ffffff", 8, f'transform="translate({x} {y}) scale({t})"') for x, y, t in ((196, 40, .9), (150, 2, .6), (508, 44, .9), (552, 8, .6)))
    bravo = risco("M284,150 L364,186 M390,186 L448,152", v["cabelo"][0], 20) + risco("M376,170 L378,188 M368,166 L364,180", sombra, 6)
    return vento + rede + fumaca + bravo + braco(v, (648, 372)) + raios(706, 344, 46, "#ffe07a", 8)


def cena_gigante(v, cabeca_pronta):
    """O Baiano gigante e amarelo, com um punho enorme vindo para a frente."""
    luz, sombra = PELE["amarela"]
    k = v.get("skin")
    camisa, tom, estampa = (k["cor"], k["sombra"], k.get("estampa", "")) if k else (LIMAO[0], LIMAO[1], "") if v["uniforme"] == "lima" else (*BRANCO, "")
    mangas = (camisa, tom) if k or v["uniforme"] == "branco" else LIMAO
    tronco = BRANCO if not k else (camisa, tom)
    pano = lambda d: forma(d, tronco[0], 11) + (forma(d, "url(#tecido)", 11) if estampa else "")
    s = estampa + "".join(risco(d, "#fff0bd", 13) for d in ("M700,60 L800,10", "M880,520 L1010,560", "M620,30 L660,-30", "M960,90 L1060,40"))
    s += forma("M-40,640 C-30,470 60,372 190,352 L560,352 C700,372 760,470 770,640 Z", luz, 11)                                # ombros e peito
    s += '<path d="M-36,636 C-26,480 60,392 170,366 C80,440 50,540 60,636 Z" fill="%s"/>' % sombra
    s += pano("M150,352 L574,352 L640,430 L612,470 L626,520 L586,508 L574,560 L532,524 L498,584 L462,530 L420,590 L386,532 L340,588 L306,528 L258,572 L236,516 L184,536 L176,478 L116,470 Z")
    s += risco("M344,420 Q360,470 344,520 M212,440 Q340,486 470,436", tronco[1], 9) + logo(408, 424, 1.3, "#ffffff" if k else None)
    s += forma("M250,340 L430,340 L452,372 C400,420 290,420 236,372 Z", luz, 9)
    s += grupo(cabeca_pronta, 26, 24, 0, 0.9)
    # o punho, muito maior que o resto porque esta mais perto
    s += tubo([(600, 520), (806, 388)], luz, 150, 11) + risco("M640,586 L826,462", sombra, 26)
    s += forma("M470,470 L560,372 L660,420 L640,470 L676,498 L632,526 L640,580 L590,572 L560,620 L500,600 Z", mangas[0], 11)
    s += forma("M722,232 C742,168 940,160 978,226 C1010,300 996,402 926,436 C846,462 736,440 716,372 C704,330 708,276 722,232 Z", luz, 12)
    s += '<path d="M726,380 C760,436 860,452 926,430 C990,396 1004,320 984,250 C980,330 930,392 850,396 C800,398 752,396 726,380 Z" fill="%s"/>' % sombra
    s += risco("M790,186 C776,236 780,282 796,306 M858,176 C846,232 850,284 862,308 M922,186 C916,238 920,282 928,304", sombra, 11) + risco("M716,330 C780,306 880,312 936,338 C950,360 930,384 900,384", TINTA, 10)
    return s + raios(1000, 160, 50, "#ffe07a", 8)
