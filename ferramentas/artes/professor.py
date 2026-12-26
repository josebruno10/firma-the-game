"""A arte do professor e a energia das duas formas dele."""
from .base import BRANCO, LIMAO, PELE, TINTA, bola, forma, grupo, risco, tubo
from .corpo import braco
from .pecas import codigo, estrela, labaredas

MATRIZ = ("#0b3d22", "#17894a", "#4fdc6e", "#c9ffb0", "#f8fff0")          # o verde do raio
GOLANG = ("#0a2f63", "#1479cf", "#35d6f2", "#b9fbff", "#f4ffff")          # o azul da Forma Suprema
CODIGOS = ((("fix()", 98, 92, 6, -12), ("{ }", 66, 232, 7, 8), ("0110", 84, 366, 6, -7), ("debug", 582, 34, 7, 8), ("</>", 556, 196, 8, -10), ("67", 176, 10, 9, -6), ("if(bug)", 816, 16, 5.4, -5), ("null", 58, 478, 5, 9), ("01", 600, 116, 7, 6)),
           (("func()", 92, 92, 5, -12), (":=", 62, 232, 9, 8), ("chan", 80, 366, 6, -7), ("defer", 584, 34, 7, 8), ("<-ch", 566, 196, 7, -10), ("67", 176, 10, 9, -6), ("package main", 886, 16, 4.6, -4), ("nil", 52, 478, 6, 9), ("[]", 610, 112, 8, 6)))


def energia_professor(v):
    """Atras dele: a aura em camadas e os codigos subindo por todos os lados."""
    c, go = GOLANG if v.get("go") else MATRIZ, bool(v.get("go"))
    s = f'<radialGradient id="noite"><stop offset="0" stop-color="{c[1]}" stop-opacity="0.95"/><stop offset="1" stop-color="{c[0]}" stop-opacity="0"/></radialGradient><ellipse cx="338" cy="300" rx="560" ry="480" fill="url(#noite)"/>'
    pares = ((c[1], 312, 352, 150), (MATRIZ[2] if go else c[2], 288, 322, 118), (c[2] if go else c[3], 262, 292, 92), (c[4], 236, 266, 66))
    s += "".join(labaredas(338, 330, rx, ry, alto, cor, 5 + k, 28 + k * 4) for k, (cor, rx, ry, alto) in enumerate(pares))
    return s + "".join(codigo(t, x, y, tam, (c[3], c[4], c[2])[n % 3], g) for n, (t, x, y, tam, g) in enumerate(CODIGOS[go]))


def joaninha(x, y, tam, giro):
    """O bug que leva o raio: de pernas para o ar e com xis nos olhos."""
    pernas = "".join(risco(f"M{lado * 34},{y0} Q{lado * 56},{y0 - 12} {lado * 68},{y0 + abre}", TINTA, 9) for lado in (-1, 1) for y0, abre in ((-14, -26), (12, 0), (36, 22)))
    s = pernas + risco("M-12,-56 C-20,-84 -34,-88 -42,-82 M12,-56 C20,-84 34,-88 42,-82", TINTA, 7) + bola(0, -44, 25, "#3a3748", 8)
    s += forma("M0,-34 C40,-34 48,4 40,34 C30,60 -30,60 -40,34 C-48,4 -40,-34 0,-34 Z", "#d8404a", 9) + risco("M0,-32 L0,52", TINTA, 7) + "".join(f'<circle cx="{a}" cy="{b}" r="8" fill="{TINTA}"/>' for a, b in ((-20, -8), (20, -8), (-22, 24), (22, 24)))
    return grupo(s + risco("M-16,-52 L-6,-42 M-6,-52 L-16,-42 M6,-52 L16,-42 M16,-52 L6,-42", "#ffffff", 5), x, y, giro, tam)


def estouro(x, y, larg, giro):
    """A faixa amarela e preta que aparece quando um componente nao cabe na tela."""
    listras = "".join(f'<path d="M{k},-20 L{k + 17},-20 L{k - 23},20 L{k - 40},20 Z" fill="{TINTA}"/>' for k in range(-larg // 2 + 4, larg // 2 + 60, 34))
    ident = f"faixa{abs(x)}"
    return grupo(f'<clipPath id="{ident}"><rect x="{-larg // 2}" y="-20" width="{larg}" height="40"/></clipPath>' + forma(f"M{-larg // 2},-20 L{larg // 2},-20 L{larg // 2},20 L{-larg // 2},20 Z", "#ffd21f", 9) + f'<g clip-path="url(#{ident})">{listras}</g>', x, y, giro)


def arte_raio(v):
    """Raio Desbugador: as duas maos empurram um raio enorme, cheio de codigo, que leva os bugs embora."""
    c, go = GOLANG if v.get("go") else MATRIZ, bool(v.get("go"))
    luz, sombra = PELE[v["pele"]]
    k = v.get("skin")
    raio = lambda a, b, cor, extra="": f'<path d="M640,{388 - a} C760,{372 - a * 1.2:.0f} 900,{330 - b} 1130,{300 - b} L1130,{372 + b} C900,{388 + b * 0.92:.0f} 760,{404 + a * 1.2:.0f} 640,{392 + a} Z" fill="{cor}" {extra}/>'
    s = raio(66, 176, c[1], 'opacity="0.8"') + raio(50, 142, MATRIZ[2] if go else c[2]) + raio(36, 104, c[3]) + raio(20, 60, c[4])
    s += "".join(codigo(t, x, y, tam, c[1], -4, False) for t, x, y, tam in ((("go func()", 946, 300, 5), ("chan<-", 972, 392, 7)) if go else (("fix()", 936, 300, 7), ("0110", 984, 398, 7))))
    s += joaninha(960, 150, 0.95, 156) + estouro(812, 140, 170, -18) + ("" if go else estouro(1010, 40, 120, 14))
    outra = (k["cor"], k["sombra"]) if k else LIMAO if v["uniforme"] != "branco" else BRANCO
    longa = k and k.get("social")
    s += tubo([(520, 420), (654, 352)], luz, 54) + (tubo([(430, 452), (600, 376)] if longa else [(430, 452), (536, 408)], outra[1], 80)) + grupo(forma("M-40,-30 C-20,-50 34,-46 44,-16 C50,16 30,44 -4,44 C-36,42 -50,0 -40,-30 Z", sombra), 664, 346)
    s += braco(v, (676, 434))
    bolha = f'<radialGradient id="bolha"><stop offset="0" stop-color="{c[4]}"/><stop offset="0.45" stop-color="{c[3]}" stop-opacity="0.95"/><stop offset="1" stop-color="{c[2]}" stop-opacity="0"/></radialGradient><circle cx="738" cy="388" r="112" fill="url(#bolha)"/>'
    return s + bolha + estrela(738, 386, 74, c[4]) + estrela(840, 214, 22, c[4]) + estrela(620, 250, 18, c[4])
