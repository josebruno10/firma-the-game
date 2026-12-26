"""O rosto, os oculos, a barba e os cabelos."""
import math

from .base import BRANCO, PELE, TINTA, bola, cachos, forma, risco
from .corpo import logo
from .pecas import gota

ROSTO = "M246,160 C244,215 250,262 285,300 C315,328 345,344 374,341 C404,332 430,294 441,250 C447,215 447,180 440,150 C430,90 380,60 335,62 C280,64 246,105 246,160 Z"
ROSTO_CHAD = "M246,160 C243,205 246,250 262,300 C270,326 290,348 322,366 L396,372 C426,370 444,352 448,322 C452,290 450,262 449,240 C452,215 449,180 440,150 C430,90 380,60 335,62 C280,64 246,105 246,160 Z"
ROSTO_CHEIO = "M246,160 C242,218 244,276 282,314 C312,342 346,353 380,349 C416,340 442,306 448,256 C452,218 449,182 441,150 C430,90 380,60 335,62 C280,64 246,105 246,160 Z"


def cabeca(v):
    luz, sombra = PELE[v["pele"]]
    s = forma("M282,270 L276,392 C310,436 372,430 398,386 L392,320 Z", luz) + f'<path d="M282,296 C310,344 350,360 392,345 L394,372 C350,384 300,362 280,330 Z" fill="{sombra}"/>'
    s += forma("M262,186 C236,168 218,190 228,222 C236,248 256,254 268,242 Z", luz, 8) + risco("M242,204 Q252,208 252,226", sombra, 6)
    rosto = v.get("rosto", ROSTO)
    s += forma(rosto, luz)
    s += f'<clipPath id="r"><path d="{rosto}"/></clipPath><g clip-path="url(#r)"><path d="M230,40 L460,40 L460,158 C390,132 320,140 288,196 C276,250 300,300 350,350 L230,350 Z" fill="{sombra}" opacity="0.55"/></g>'
    if v.get("medo"): return s + susto(v)
    if v.get("chad"):                                        # gigachad: olhar apertado, macas do rosto fundas, queixo de pedra e um sorriso de canto
        c = v["cabelo"][0]
        s += f'<g clip-path="url(#r)"><path d="M250,232 C280,262 306,280 326,320 C312,330 300,332 290,340 L246,330 Z" fill="{sombra}" opacity="0.8"/><path d="M372,332 L378,352 M398,232 C414,252 420,264 436,268" fill="none" stroke="{sombra}" stroke-width="7" stroke-linecap="round"/></g>'
        for d, x in (("M300,212 L360,206 Q354,226 330,226 Q310,224 300,212 Z", 336), ("M392,207 L438,204 Q432,224 416,225 Q398,222 392,207 Z", 418)): s += f'<path d="{d}" fill="#fff"/><circle cx="{x}" cy="214" r="9" fill="#3a2118"/>' + risco(d.split(" Q")[0], traco=11)
        s += forma("M288,196 L362,190 L364,172 C338,166 308,170 288,184 Z M388,190 L446,184 L446,170 C426,164 404,166 388,174 Z", c, 3)
        return s + risco("M386,222 Q404,250 390,260 Q378,264 368,256", sombra, 8) + risco("M330,302 Q374,310 414,284", traco=9) + risco("M408,276 Q422,278 422,290", traco=6) + risco("M344,326 Q372,332 396,322", sombra, 7)
    if v.get("dorme"):                                       # palpebras fechadas, sobrancelha solta e boca aberta
        s += risco("M298,214 Q330,240 362,214 M390,214 Q414,236 440,210", traco=11) + risco("M306,226 L298,236 M330,234 L328,246 M354,226 L362,236", traco=6)
        s += risco("M298,176 Q328,158 360,168 M392,180 Q416,168 440,178", v["cabelo"][0], 14) + risco("M386,226 Q402,248 388,257 Q378,260 371,255", sombra, 7)
        return s + forma("M352,284 C366,274 392,276 398,290 C400,308 376,316 360,308 C350,302 346,292 352,284 Z", "#7a1f2c", 8)
    # olhos
    if v.get("pisca"):                                       # o olho da frente fechado, piscando
        s += risco("M388,216 Q414,236 440,212", traco=10) + risco("M432,222 L446,230", traco=7)
    for d, iris in (("M302,206 Q330,184 360,209 Q352,236 328,235 Q308,232 302,206 Z", (337, 214)), ("M392,209 Q412,186 436,202 Q434,230 416,233 Q396,232 392,209 Z", (418, 213)))[:1 if v.get("pisca") else 2]:
        s += f'<path d="{d}" fill="#fff"/><ellipse cx="{iris[0]}" cy="{iris[1]}" rx="12" ry="16" fill="{v.get("iris", "#3a2118")}"/><circle cx="{iris[0] + 4}" cy="{iris[1] - 6}" r="5" fill="#fff"/>'
    if v.get("barba_rala"): s += risco("M303,205 Q331,186 359,209 M393,208 Q414,189 435,202", traco=6)
    else: s += risco("M298,207 Q330,181 363,211", traco=10) + ("" if v.get("pisca") else risco("M389,211 Q412,183 440,201", traco=10))
    if v.get("sobrancelha"):                                 # rosto do Professor: sobrancelha grossa e reta, nariz largo e a boca firme de quem ja sabe a resposta
        c = v["cabelo"][0]
        s += forma("M286,176 C302,150 338,146 368,166 L365,183 C340,170 314,172 293,188 Z M386,178 C404,158 430,152 448,162 L445,177 C426,172 406,176 391,189 Z", c, 3)
        s += risco("M384,222 Q408,246 394,258 Q381,265 366,256", sombra, 8) + risco("M378,262 Q388,266 398,259", TINTA, 5)
        s += risco("M330,291 Q352,300 374,297 Q396,296 414,280", traco=9) + risco("M410,272 Q421,275 420,285", traco=6) + risco("M350,315 Q372,322 392,313", sombra, 7)
        return s
    leve = v["boca"] == "beijo"                              # sobrancelhas relaxadas
    if v.get("barba_rala"):                                  # rosto do Ze: sobrancelha grossa, sorriso fechado, bigode e barba rala
        c = v["cabelo"][0]
        s += forma("M290,176 C304,152 336,144 366,160 L364,175 C340,164 314,168 295,185 Z M388,172 C404,154 430,151 446,165 L443,177 C426,169 406,171 392,183 Z", c, 3)
        s += risco("M352,250 Q356,262 368,258 Q380,268 392,257 Q402,260 404,248", sombra, 7)
        s += '<path d="M342,294 C356,298 392,297 404,289 C398,304 386,309 372,309 C358,309 348,304 342,294 Z" fill="#c67a63"/>' + risco("M322,281 C340,300 396,299 419,271", "#6e3527", 7)
        s += barba(c)                                        # barba fechada e fina: a pele aparece por baixo
        return s + risco("M246,214 C250,260 262,280 285,300 C315,328 345,344 374,341 C404,332 430,294 441,250", traco=9)
    s += risco("M298,176 Q328,156 360,166" if leve else "M296,170 L360,184", v["cabelo"][0], 14) + risco("M392,182 Q416,170 440,180" if leve else "M392,184 L440,164", v["cabelo"][0], 14)
    s += risco("M386,226 Q402,248 388,257 Q378,260 371,255", sombra, 7)
    if v["boca"] == "grito":
        s += forma("M322,281 Q364,290 410,272 Q408,322 366,325 Q332,320 322,281 Z", "#7a1f2c", 8) + '<path d="M330,286 Q366,292 404,279 L401,293 Q366,303 334,298 Z" fill="#fff"/><path d="M342,316 Q366,300 392,312 Q380,322 366,322 Q352,322 342,316 Z" fill="#e2606a"/>'
    elif v["boca"] == "furia":                                # dentes cerrados, cantos para baixo
        s += forma("M320,304 C324,276 398,264 412,286 C416,302 410,316 402,318 C376,302 350,306 328,322 C320,318 318,312 320,304 Z", "#ffffff", 9) + risco("M322,304 Q366,284 412,296 M344,288 L346,310 M366,282 L367,304 M388,280 L390,304", traco=6)
    elif v["boca"] == "beijo":
        s += forma("M384,270 C402,262 416,274 406,286 C418,294 408,312 388,308 C374,302 372,276 384,270 Z", "#d2556a", 7) + risco("M386,288 L404,287", "#8e2a40", 5)
    elif v["boca"] == "riso":
        s += forma("M318,276 Q364,294 412,268 Q402,310 364,312 Q330,310 318,276 Z", "#fff", 8) + risco("M326,292 Q364,304 404,286", "#cfd3e2", 4)
    else:
        s += risco("M328,290 Q366,304 408,276", traco=9) + risco("M404,268 Q416,272 416,282", traco=6)
    return s


def susto(v):
    """Rosto de medo: olhos arregalados espiando para tras, boca tremendo e suor. Entra no Mr. Css, do Vitor."""
    luz, sombra = PELE[v["pele"]]
    c = v["cabelo"][0]
    s = f'<clipPath id="testa"><path d="{ROSTO}"/></clipPath><g clip-path="url(#testa)"><path d="M230,30 L470,30 L470,206 C400,182 300,184 230,220 Z" fill="#4b2fb0" opacity="0.3"/>'
    s += "".join(risco(f"M{x},100 L{x},{y}", "#2f1b78", 6, 'opacity="0.55"') for x, y in ((292, 152), (314, 166), (336, 158), (398, 158), (418, 164), (438, 150))) + "</g>"
    for x, y, rx, ry in ((330, 212, 35, 40), (416, 210, 28, 39)):
        s += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#fff" stroke="{TINTA}" stroke-width="8"/><circle cx="{x - rx * 0.45:.0f}" cy="{y + 2}" r="9" fill="#2a1a16"/><circle cx="{x - rx * 0.45 + 3:.0f}" cy="{y - 1}" r="3" fill="#fff"/>'
    s += risco("M288,164 Q322,136 360,142 M390,140 Q420,136 446,158", c, 14) + risco("M384,240 Q398,256 386,263 Q377,265 371,261", sombra, 7)
    if v.get("barba_rala"): s += barba(c)
    s += forma("M318,304 Q328,276 346,288 Q362,272 378,286 Q394,272 412,290 Q418,314 402,322 Q388,310 372,324 Q354,310 338,326 Q320,322 318,304 Z", "#7a1f2c", 8)
    s += '<path d="M328,296 Q336,284 347,295 Q362,280 378,293 Q393,280 406,295 L404,301 Q392,292 378,302 Q362,290 347,303 Q337,296 329,304 Z" fill="#fff"/>'
    return s + gota(268, 122, 0.9, 14) + gota(462, 236, 0.8, -10)


def barba(c):
    """Bigode e barba do Ze: fechada e fina, a pele aparece por baixo."""
    s = f'<path d="M321,283 C332,273 352,270 374,275 C394,267 410,265 420,271 C414,279 406,281 398,282 C390,280 382,280 375,284 C356,281 342,284 332,288 Z" fill="{c}" opacity="0.74"/>'
    s += f'<clipPath id="queixo"><path d="{ROSTO}"/></clipPath><g clip-path="url(#queixo)" fill="#43210f">'
    s += '<path d="M240,208 L262,208 C268,246 288,272 319,280 C324,299 334,311 352,315 C368,319 387,316 399,307 C410,298 416,288 420,273 L434,258 L460,258 L460,360 L240,360 Z" opacity="0.4"/>'
    return s + '<path d="M240,240 L258,240 C270,276 298,300 330,318 C350,321 374,326 392,319 C408,310 420,294 430,276 L460,282 L460,360 L240,360 Z" opacity="0.42"/></g>'


def oculos_fino():
    """Armacao redonda, fina e preta, com lente amarela."""
    s = '<circle cx="330" cy="214" r="43" fill="#f9c31c" fill-opacity="0.5"/><ellipse cx="418" cy="212" rx="32" ry="42" fill="#f9c31c" fill-opacity="0.5"/>'
    linhas = "M287,214 A43,43 0 1 1 373,214 A43,43 0 1 1 287,214 M386,212 A32,42 0 1 1 450,212 A32,42 0 1 1 386,212 M372,206 Q380,198 387,206 M288,206 L250,199"
    return s + risco(linhas, TINTA, 9) + risco(linhas, "#3d3846", 3) + risco("M302,194 Q308,184 318,180 M398,190 Q403,182 410,179", "#ffffff", 5, 'opacity="0.85"')


def oculos(redondo):
    a = 'fill="#dff4ff" fill-opacity="0.32" stroke="%s" stroke-width="%d"' % (TINTA, 7 if redondo else 11)
    s = (f'<circle cx="330" cy="212" r="42" {a}/><ellipse cx="416" cy="210" rx="32" ry="41" {a}/>' if redondo else
         f'<rect x="288" y="178" width="84" height="66" rx="14" {a}/><rect x="386" y="177" width="64" height="65" rx="13" {a}/>')
    return s + risco("M372,206 Q380,200 386,206", traco=9) + risco("M288,206 L250,198", traco=9) + risco("M304,226 L322,190 M396,226 L408,196", "#fff", 7, 'opacity="0.85"')


# ---------------------------------------------------------------- cabelos: (atras da cabeca, na frente)
def curto(c):
    return "", forma("M240,206 C212,96 276,28 352,28 C436,30 474,96 450,172 L438,142 L416,160 L398,128 L368,154 L342,124 L310,158 L286,138 L272,200 L258,186 Z", c[0]) + risco("M286,84 Q322,56 366,62 M300,112 Q320,92 350,92", c[1], 9)


def mullet(c, pele="#c88655"):
    """O cabelo do Lucas: cachos em cima, degrade do lado e o mullet curto, so na nuca."""
    tras = [(238, 150, 30), (222, 190, 28), (214, 232, 29), (216, 276, 29), (208, 316, 25), (240, 322, 24), (222, 346, 18)]
    fade = f'<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="216"><stop offset="0" stop-color="{c[0]}"/><stop offset="0.3" stop-color="{c[0]}" stop-opacity="0.8"/><stop offset="1" stop-color="{c[0]}" stop-opacity="0"/></linearGradient>'
    lado = f'<clipPath id="lado"><path d="{ROSTO}"/></clipPath><path clip-path="url(#lado)" d="M246,90 L316,90 C312,130 302,150 296,166 C292,182 287,198 282,216 L246,216 Z" fill="url(#fade)"/>'
    return cachos(tras, c, 3), fade + lado + cachos([(252, 118, 32), (284, 76, 38), (332, 52, 42), (386, 56, 40), (430, 90, 34), (448, 126, 20), (298, 114, 32), (344, 98, 34), (392, 104, 30), (254, 158, 22)], c, 5)


def cachinhos(c, pele="#c88655"):
    """O cabelo do Ze: cachos com volume em cima e degrade do lado, do cabelo ate a pele (pele = a cor dela na sombra)."""
    fade = f'<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="156" x2="0" y2="212"><stop offset="0" stop-color="{c[0]}"/><stop offset="0.35" stop-color="{c[0]}" stop-opacity="0.72"/><stop offset="1" stop-color="{c[0]}" stop-opacity="0"/></linearGradient>'
    nuca = "M262,96 C224,120 212,170 222,214 C226,240 238,256 256,268 L284,268 L284,96 Z"
    atras = fade + forma(nuca, pele) + f'<path d="{nuca}" fill="url(#fade)"/>'
    lado = f'<clipPath id="lado"><path d="{ROSTO}"/></clipPath><path clip-path="url(#lado)" d="M236,90 L316,90 C312,130 302,148 296,164 C292,180 287,196 282,212 L236,212 Z" fill="url(#fade)"/>'
    emenda = "M239,120 L253,120 L252,173 L240,173 Z"          # tira o contorno do rosto do meio do degrade
    lado += f'<g shape-rendering="crispEdges"><path d="{emenda}" fill="{pele}"/><path d="{emenda}" fill="url(#fade)"/></g>'
    soltos = "M302,44 C294,28 306,18 318,26 M408,38 C410,22 426,20 432,32 M232,96 C218,94 214,82 222,74 M462,104 C476,98 484,108 478,120 M356,32 C356,18 368,14 376,20"
    massa = ("M234,160 C216,154 216,136 227,129 C212,119 217,99 232,95 C226,77 243,62 259,65 C262,46 287,35 301,43 C312,25 341,20 355,32 C370,18 399,22 408,38 C428,32 448,47 449,64 "
             "C466,69 474,90 463,104 C476,114 472,134 458,138 C458,150 444,154 437,145 C428,156 413,152 409,141 C398,151 382,145 378,134 C367,146 350,143 345,132 C333,146 316,144 309,135 C304,149 288,154 281,145 C274,162 249,168 234,160 Z")
    fios = ("M247,92 C258,78 276,84 270,98 C266,109 277,115 287,106 M291,66 C304,51 322,58 314,74 C309,85 321,92 332,83 M341,53 C355,41 372,48 366,62 C361,73 373,79 384,70 M396,60 C409,51 425,59 419,73 C414,84 426,90 437,82 "
            "M239,132 C248,118 264,122 260,136 M296,118 C305,105 322,108 318,122 M341,108 C352,96 369,101 363,116 M386,110 C397,99 413,104 408,119 M430,114 C440,104 454,110 450,124")
    return atras, lado + risco(soltos, TINTA, 6) + forma(massa, c[0]) + risco(fios, c[1], 6)


def topete(c, pele=PELE["trigo"][1]):
    """O cabelo do Professor: ondulado e alto em cima, degrade social do lado e uma mecha caindo na testa."""
    fade = f'<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="222"><stop offset="0" stop-color="{c[0]}"/><stop offset="0.3" stop-color="{c[0]}" stop-opacity="0.8"/><stop offset="1" stop-color="{c[0]}" stop-opacity="0"/></linearGradient>'
    nuca = "M262,96 C228,118 214,168 222,214 C226,242 238,258 256,270 L284,270 L284,96 Z"
    atras = fade + forma(nuca, pele) + f'<path d="{nuca}" fill="url(#fade)"/>'
    lado = f'<clipPath id="lado"><path d="{ROSTO_CHEIO}"/></clipPath><path clip-path="url(#lado)" d="M236,90 L312,90 C310,130 302,150 296,168 C292,186 286,204 280,222 L236,222 Z" fill="url(#fade)"/>'
    emenda = "M239,120 L253,120 L252,176 L240,176 Z"          # tira o contorno do rosto do meio do degrade
    lado += f'<g shape-rendering="crispEdges"><path d="{emenda}" fill="{pele}"/><path d="{emenda}" fill="url(#fade)"/></g>'
    massa = ("M238,152 C220,150 210,126 222,104 C214,78 234,50 266,46 C276,22 308,8 338,18 C362,-2 408,2 426,24 C456,28 478,56 470,86 C482,108 472,134 450,140 "
             "C446,152 440,160 432,170 C424,182 408,184 400,176 C414,170 418,156 408,144 C396,150 378,146 366,136 C348,150 322,150 306,138 C292,152 262,162 238,152 Z")
    ondas = ("M240,122 C254,96 282,92 304,106 C326,120 350,116 366,98 M246,88 C264,62 296,58 322,72 C348,86 376,80 392,60 M284,46 C306,30 334,32 356,44 C378,56 404,52 420,36 "
             "M384,116 C404,102 430,104 452,92 M404,82 C424,72 444,72 460,60 M424,150 C428,140 424,130 414,124")
    return atras, lado + forma(massa, c[0]) + risco(ondas, c[1], 7)


def cacheado(c):
    return cachos([(236, 150, 34), (232, 196, 26)], c, 2), cachos([(248, 116, 38), (282, 74, 42), (330, 48, 44), (384, 52, 42), (430, 88, 38), (450, 130, 26), (292, 122, 36), (340, 104, 36), (388, 110, 34), (424, 132, 24), (256, 160, 24)], c, 5)


def juba(c):
    """O cabelo do Baiano acordado: cachos soltos, bem cheios."""
    tras, frente = cacheado(c)
    return cachos([(212, 92, 56), (186, 168, 54), (196, 246, 48), (232, 306, 36), (258, 38, 52), (330, 10, 50), (402, 22, 46), (452, 62, 36)], c, 6) + tras, frente


def longo(c):
    tras = [(214, 130, 52), (186, 190, 52), (180, 252, 52), (190, 312, 50), (228, 344, 42), (452, 150, 40), (466, 210, 36), (462, 268, 34)]
    return cachos(tras, c, 3), cachos([(244, 118, 42), (276, 74, 44), (326, 46, 46), (382, 48, 44), (430, 82, 40), (454, 126, 30), (296, 114, 34), (344, 96, 32), (252, 168, 28), (244, 214, 26)], c, 6)


def rabo(c):
    return (forma("M262,120 C170,60 70,120 44,250 C78,226 104,240 92,300 C88,340 70,372 44,392 C130,398 214,330 262,220 Z", c[0]) + risco("M210,134 C140,150 110,200 116,262 M226,190 C196,250 160,300 116,334", c[1], 9),
            forma("M240,214 C210,104 270,34 348,34 C430,36 470,92 450,176 C436,128 404,106 372,104 C356,134 312,162 272,166 C262,180 256,200 256,216 Z", c[0]) + risco("M276,96 Q316,60 370,64", c[1], 9) + forma("M250,108 Q232,130 240,158", "none", 16) + risco("M250,108 Q232,130 240,158", "#4fa6ea", 9))


def chanel(c):
    """O cabelo da Aninha: curto, reto na nuca e com franja."""
    tras = forma("M196,300 C186,330 190,350 204,366 C236,380 276,372 300,352 L300,280 Z", c[0])
    frente = forma("M296,156 C288,190 298,250 286,304 C258,338 210,344 166,326 C184,298 186,262 182,226 C174,112 220,18 334,14 C442,12 474,84 452,160 C430,168 400,164 372,158 C346,166 318,164 296,156 Z", c[0])
    return tras, frente + risco("M214,150 Q232,72 300,50 M330,150 Q336,112 360,88 M394,152 Q402,120 398,92 M252,140 Q236,190 246,240 M212,200 Q216,262 200,306 M258,276 Q250,300 230,316", c[1], 9) + bola(280, 262, 7, "#fdf6e4", 5)


def black(c):
    """Black Power: uma nuvem redonda bem maior que a cabeca. E o cabelo do Vitor."""
    volta = [(338 + math.cos(g) * 146, 104 + math.sin(g) * 118, 50) for g in [math.radians(a) for a in range(140, 392, 19)]]
    dentro = [(270 + k * 46, y, 34) for y in (20, 62) for k in range(4)]
    return cachos([(338, 96, 138)] + volta, c, 7), cachos([(250, 128, 34), (290, 104, 38), (340, 96, 40), (390, 102, 38), (430, 126, 30)] + dentro, c, 8, 0)


def bone(c):
    return "", forma("M236,196 C226,176 236,150 250,140 L292,134 L284,190 L270,180 L262,214 Z", c[0]) + forma("M232,164 C222,66 292,20 360,28 C424,36 460,88 454,142 C380,120 300,128 232,164 Z", BRANCO[0]) + '<path d="M240,150 C240,90 280,50 320,40 C290,80 280,110 282,140 Z" fill="#cfd3e2"/>' + risco("M344,30 C330,60 326,92 330,130", "#cfd3e2", 6) + forma("M322,134 C400,104 520,112 590,152 C540,182 430,178 352,166 C318,160 306,146 322,134 Z", BRANCO[0]) + '<path d="M352,152 C430,158 520,160 566,152 C520,172 430,170 352,160 Z" fill="#cfd3e2"/>' + logo(376, 66, 0.8)
