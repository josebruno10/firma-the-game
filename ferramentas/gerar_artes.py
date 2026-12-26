"""Desenha a arte grande que cruza a tela no especial (img/<pasta>/arte.svg).

Sao provisorias, em traco liso. Quando a ilustracao de alguem ficar pronta, salve como
img/<pasta>/arte.png e troque o nome do arquivo na ficha, em js/personagens.js.

Uso:  python3 ferramentas/gerar_artes.py
"""
import math
import random
from pathlib import Path

import listar_arquivos

IMG = Path(__file__).resolve().parent.parent / "img"
TINTA = "#1d1026"
PELE = {"palida": ("#f6e2d3", "#deb9a7"), "branca": ("#fbdcc4", "#e5b394"), "clara": ("#f6cba6", "#dfa27c"), "parda": ("#dca67c", "#b97f58"), "trigo": ("#e9b48c", "#c68c64"), "dourada": ("#dc9c68", "#b87446"), "morena": ("#c08457", "#955f3c"), "negra": ("#8a5636", "#653a24"), "bronze": ("#be7b50", "#935739"), "raiva": ("#e0492f", "#a32a20"), "amarela": ("#f2c42e", "#c48f1c")}
CAFE = ("#35211a", "#6b4833")
PRETO, CASTANHO = ("#2c2438", "#4a3f5e"), ("#6a3f26", "#93603a")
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


def gota(x, y, tam=1.0, giro=0):
    return grupo(forma("M0,-26 C15,-4 20,6 20,14 A20,20 0 0 1 -20,14 C-20,6 -15,-4 0,-26 Z", "#8fd8ff", 7) + risco("M-8,12 A9,9 0 0 0 0,21", "#ffffff", 4), x, y, giro, tam)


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


def camisa_social(k):
    """Camisa de botao com colarinho aberto. As mangas vao ate o pulso."""
    s = forma("M48,610 C62,480 122,420 228,392 L280,372 C312,428 372,426 398,372 L474,394 C556,420 574,498 580,610 Z", k["cor"])
    s += f'<path d="M54,606 C70,496 114,444 168,424 C130,480 118,540 120,606 Z M246,610 C228,540 234,470 260,424 C288,470 298,540 298,610 Z" fill="{k["sombra"]}" opacity="0.75"/>'
    s += risco("M194,610 C192,536 202,462 228,398 M490,610 C488,526 470,448 436,390", traco=8) + risco("M352,430 C358,490 358,550 354,610", k["sombra"], 7)
    s += "".join(bola(372, y, 7, "#fbfaf5", 4) for y in (470, 526, 582))
    s += forma("M276,370 L300,452 L352,418 C322,408 296,390 284,366 Z M400,366 L396,448 L356,418 C376,408 392,390 396,364 Z", k["gola"], 8)
    return s + risco("M292,392 L306,430 M398,388 L392,424", "#ffffff", 4, 'opacity="0.35"')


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


# ---------------------------------------------------------------- objetos
def petala(x, y, giro, cor="#d8404a", tam=1):
    return grupo(forma("M0,-20 C22,-14 20,16 0,24 C-20,16 -22,-14 0,-20 Z", cor, 6), x, y, giro, tam)


def raios(x, y, r, cor="#fff0bd", n=9):
    pontos = [(x + math.cos(math.pi * k / n) * (r if k % 2 else r * .5), y + math.sin(math.pi * k / n) * (r if k % 2 else r * .5)) for k in range(2 * n)]
    return forma("M" + " L".join(f"{a:.0f},{b:.0f}" for a, b in pontos) + " Z", cor, 8)


def livro(x, y, giro, cor, tam=1):
    return grupo(forma("M-62,-84 L62,-84 L62,84 L-62,84 Z", cor) + '<path d="M50,-76 L50,76" stroke="#fff" stroke-width="12"/>' + risco("M-42,-84 L-42,84", TINTA, 5) + '<rect x="-24" y="-56" width="56" height="34" fill="#fff" opacity="0.85"/>', x, y, giro, tam)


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


def estrela(x, y, r, cor="#fff6cf"):
    k = r * 0.16
    return forma(f"M{x},{y - r} Q{x + k},{y - k} {x + r},{y} Q{x + k},{y + k} {x},{y + r} Q{x - k},{y + k} {x - r},{y} Q{x - k},{y - k} {x},{y - r} Z", cor, 6)


def arte_carol(v):
    """Puxa a corda de um arco dourado com a flecha acesa na altura do rosto."""
    luz, sombra = PELE[v["pele"]]
    k = v.get("skin")
    manga = k["cor"] if k else LIMAO[0] if v["uniforme"] != "branco" else BRANCO[0]
    punho = k["gola"] if k else VERDE[0]
    x, y, giro = 520, 392, -10                                # mao que puxa e inclinacao da flecha
    na_mira = lambda s: grupo(s, x, y, giro)
    frente = (x + math.cos(math.radians(giro)) * 262, y + math.sin(math.radians(giro)) * 262)
    curva = "M176,-318 C250,-226 214,-92 262,0 C214,92 250,226 176,318"
    arco = risco(curva, TINTA, 46) + risco(curva, "#e0a02a", 28) + risco(curva, "#fff0a8", 8) + risco("M176,-318 L0,0 L176,318", TINTA, 12) + risco("M176,-318 L0,0 L176,318", "#fff6cf", 6)
    feixe = '<path d="M-20,-9 L470,-46 L470,46 L-20,9 Z" fill="#ffe07a" opacity="0.45"/>'
    haste = risco("M-34,0 L440,0", TINTA, 28) + risco("M-34,0 L440,0", "#f2b93b", 13) + risco("M0,-3 L430,-3", "#fffbe6", 4)
    ponta = forma("M430,-40 L528,0 L430,40 L450,0 Z", "#fff0a8", 9)
    pena = forma("M-30,-4 L-78,-32 L-46,-32 L4,-5 Z", "#fff0a8", 7) + forma("M-30,4 L-78,32 L-46,32 L4,5 Z", "#f2b93b", 7)
    puxa = tubo([(196, 566), (x - 26, y + 14)], luz, 60) + risco(f"M236,566 L{x - 44},{y + 40}", sombra, 13) + tubo([(120, 610), (286, 522)], manga, 92) + risco("M282,470 L322,554", punho, 14)
    mao = grupo(forma("M-44,-26 C-34,-50 26,-50 42,-26 C52,2 44,36 12,42 C-24,46 -48,20 -44,-26 Z", luz) + risco("M4,-22 L42,-18 M2,0 L46,3 M0,20 L36,24", sombra, 7), x, y)
    return na_mira(arco) + braco(v, (round(frente[0]), round(frente[1]))) + puxa + na_mira(feixe + haste + pena + ponta) + mao + estrela(950, 190, 38) + estrela(820, 110, 26) + estrela(640, 190, 20)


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


def arte_garrafa(v):
    jato = forma("M760,268 C820,220 930,222 1120,110 L1120,470 C940,360 850,370 776,330 Z", "#4fa6ea") + '<path d="M786,284 C850,260 960,262 1120,190 L1120,372 C960,320 850,320 790,312 Z" fill="#c4e9ff"/>'
    garrafa = grupo(forma("M-110,-52 L70,-52 C96,-52 98,-34 116,-34 L116,34 C98,34 96,52 70,52 L-110,52 C-124,40 -124,-40 -110,-52 Z", "#aab5c6") + '<path d="M-100,18 L74,18 L70,44 L-102,44 Z" fill="#6f7a8e"/><path d="M-90,-36 L60,-36" stroke="#fff" stroke-width="13" stroke-linecap="round"/>' + forma("M112,-40 L142,-40 L142,40 L112,40 Z", "#2c2438"), 678, 344, -22)
    gota = lambda x, y, t: grupo(forma("M0,-30 C16,-6 22,6 22,16 A22,22 0 0 1 -22,16 C-22,6 -16,-6 0,-30 Z", "#4fa6ea", 7), x, y, 60, t)
    return jato + braco(v, (640, 400), "", "", False) + garrafa + grupo(forma("M-30,-34 C0,-52 40,-40 44,-10 C46,22 24,44 -8,42 C-36,38 -46,-10 -30,-34 Z", PELE[v["pele"]][0]) + risco("M-6,-14 L40,-8 M-6,8 L38,14", PELE[v["pele"]][1], 7), 646, 372) + gota(840, 140, 1) + gota(900, 440, .9) + gota(800, 420, .7)


def coracao(x, y, tam=1.0, cor="#e03a5a", giro=0, brilho=True):
    s = forma("M0,46 C-76,-2 -58,-60 -22,-56 C-8,-54 0,-42 0,-32 C0,-42 8,-54 22,-56 C58,-60 76,-2 0,46 Z", cor, 8)
    if brilho: s += '<path d="M-40,-26 C-38,-42 -26,-46 -18,-44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/>'
    return grupo(s, x, y, giro, tam)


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


def fumaca(x, y, tam, cor="#0b0a11", contorno="#5d5a6e"):
    return f'<path d="M-46,22 C-74,4 -50,-34 -18,-26 C-10,-58 40,-54 40,-22 C74,-20 72,24 40,26 C24,42 -24,40 -46,22 Z" fill="{cor}" stroke="{contorno}" stroke-width="{5 / tam:.1f}" transform="translate({x} {y}) scale({tam})"/>'


def cena_kevyn(v, _):
    """Apagao Absoluto: do peito para cima, todo preto, com fumaca nos ombros e so os dois olhos acesos."""
    rnd = random.Random(67)
    s = '<rect x="-60" y="-80" width="1240" height="760" fill="#050408"/>'
    for k in range(46):                                                       # riscos finos de luz nas bordas
        g = rnd.uniform(0, 2 * math.pi)
        a, b = rnd.uniform(0.86, 1.02), rnd.uniform(1.12, 1.5)
        s += f'<path d="M{536 + math.cos(g) * 560 * a:.0f},{262 + math.sin(g) * 330 * a:.0f} L{536 + math.cos(g) * 560 * b:.0f},{262 + math.sin(g) * 330 * b:.0f}" stroke="#fff" stroke-width="{rnd.uniform(1.5, 5):.1f}" stroke-linecap="round" opacity="{rnd.uniform(0.45, 1):.2f}"/>'
    corpo = "M214,640 C214,520 262,452 372,424 L446,396 L452,352 C404,322 380,270 384,214 L372,210 C352,196 356,164 376,158 C350,120 372,66 416,62 C430,28 486,14 520,32 C560,10 620,30 630,66 C668,82 674,134 650,164 C660,196 656,222 662,236 L678,262 C680,274 668,278 658,278 C656,316 640,344 610,352 L612,392 L690,420 C800,450 846,520 850,640 Z"
    brilho = "".join(f'<path d="{corpo}" fill="none" stroke="#a7a5ba" stroke-width="{l}" opacity="{o}"/>' for l, o in ((34, 0.07), (20, 0.12), (9, 0.55)))
    for x, y, t in ((250, 470, 1.5), (182, 400, 1.1), (300, 404, 1.0), (140, 300, .8), (232, 312, .66), (806, 462, 1.5), (880, 392, 1.15), (762, 396, 1.0), (926, 292, .8), (836, 306, .62), (180, 210, .5), (902, 200, .5)): s += fumaca(x, y, t)
    s += brilho + f'<path d="{corpo}" fill="#0a0910"/>'
    for x, y, t in ((286, 520, 1.3), (190, 566, 1.5), (780, 524, 1.3), (880, 572, 1.5), (420, 560, 1.0), (650, 566, 1.0)): s += fumaca(x, y, t, contorno="#3a3748")
    for d in ("M470,196 L548,218 C542,246 484,240 470,196 Z", "M582,220 L642,200 C638,240 592,246 582,220 Z"):      # os olhos
        s += "".join(f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{l}" opacity="{o}" stroke-linejoin="round"/>' for l, o in ((44, 0.07), (26, 0.14), (12, 0.35))) + f'<path d="{d}" fill="#fff"/>'
    return s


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


# Letras de 5 x 7 pixels, uma coluna por numero. Desenhadas como quadradinhos, porque imagem nao carrega a fonte do jogo.
LETRAS = {c: [int(x, 16) for x in h.split()] for c, h in {
    "!": "0 0 5f 0 0", "&": "36 49 56 20 50", "(": "0 1c 22 41 0", ")": "0 41 22 1c 0", "-": "8 8 8 8 8", ".": "0 0 60 60 0", "/": "20 10 8 4 2", "0": "3e 51 49 45 3e", "1": "0 42 7f 40 0", "6": "3c 4a 49 49 31",
    "7": "41 21 11 9 7", ":": "0 0 14 0 0", ";": "0 40 34 0 0", "<": "0 8 14 22 41", "=": "14 14 14 14 14", ">": "0 41 22 14 8", "[": "0 7f 41 41 41", "]": "0 41 41 41 7f", "{": "0 8 36 41 0", "}": "0 41 36 8 0",
    "a": "20 54 54 78 40", "b": "7f 28 44 44 38", "c": "38 44 44 44 28", "d": "38 44 44 28 7f", "e": "38 54 54 54 18", "f": "0 8 7e 9 2", "g": "18 a4 a4 9c 78", "h": "7f 8 4 4 78", "i": "0 44 7d 40 0", "k": "7f 10 28 44 0",
    "l": "0 41 7f 40 0", "m": "7c 4 78 4 78", "n": "7c 8 4 4 78", "o": "38 44 44 44 38", "p": "fc 18 24 24 18", "r": "7c 8 4 4 8", "s": "48 54 54 54 24", "t": "4 4 3f 44 24", "u": "3c 40 40 20 7c", "x": "44 28 10 28 44", "y": "4c 90 90 90 7c"}.items()}


def codigo(texto, x, y, tam, cor, giro=0, contorno=True):
    """Um pedaco de codigo em letras de pixel, com o meio em (x, y)."""
    d = "".join(f"M{n * 6 + i},{j}h1v1h-1z" for n, c in enumerate(texto) if c != " " for i, coluna in enumerate(LETRAS[c]) for j in range(8) if coluna >> j & 1)
    borda = f' stroke="{TINTA}" stroke-width="{16 / tam:.1f}" stroke-linejoin="round" paint-order="stroke"' if contorno else ""
    return f'<g transform="translate({x} {y}) rotate({giro})"><g class="codigo"><path d="{d}" fill="{cor}"{borda} transform="scale({tam}) translate({-len(texto) * 3 + 0.5} -4)"/></g></g>'


def labaredas(cx, cy, rx, ry, alto, cor, semente, n=30):
    """Fogo de energia em volta de quem esta em (cx, cy): as pontas de cima sao as maiores."""
    rnd, volta = random.Random(semente), 2 * math.pi / n
    lugar = lambda g, k: (round(cx + math.cos(g) * rx * k), round(cy + math.sin(g) * ry * k))
    d = "M%d,%d" % lugar(0, 1)
    for i in range(n):
        g = i * volta
        h = alto * rnd.uniform(0.55, 1) * (1.25 - 0.75 * math.sin(g)) / ry
        a, ponta, b, fim = lugar(g + volta * 0.2, 1 + h * 0.45), lugar(g + volta * 0.42, 1 + h), lugar(g + volta * 0.6, 1 + h * 0.3), lugar(g + volta, 1)
        d += " Q%d,%d %d,%d Q%d,%d %d,%d" % (*a, ponta[0], ponta[1] - round(h * 50), *b, *fim)
    return f'<path d="{d} Z" fill="{cor}"/>'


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


TURMA = {
    "ze": dict(pele="dourada", cabelo=CAFE, estilo=cachinhos, oculos="fino", barba_rala=True, boca="canto", uniforme="lima", arte=arte_ze),
    "vitor": dict(pele="parda", cabelo=PRETO, estilo=black, oculos=None, boca="riso", uniforme="cheio", arte=arte_vitor),
    "carol": dict(pele="clara", cabelo=CASTANHO, estilo=longo, oculos="redondo", boca="canto", uniforme="lima", arte=arte_carol),
    "baiano": dict(pele="raiva", cabelo=PRETO, estilo=juba, oculos=None, boca="furia", uniforme="branco", arte=arte_baiano, calmo="morena"),
    "lucas": dict(pele="morena", cabelo=PRETO, estilo=mullet, oculos="quadrado", boca="riso", uniforme="branco", arte=arte_lucas, roupa=dict(cor="#302f37", sombra="#1c1b21", gola="#1c1b21", careca=True), moletom=True),
    "ana": dict(pele="palida", cabelo=VERDE_ESCURO, estilo=chanel, oculos=None, boca="canto", uniforme="branco", arte=arte_garrafa, roupa=dict(cor="#302f37", sombra="#1c1b21", gola="#1c1b21"), moletom=True),
    "gabz": dict(pele="branca", cabelo=PRETO, estilo=cacheado, nuca=("#bd2a3c", "#ea5a62"), oculos=None, boca="beijo", pisca=True, uniforme="branco", arte=arte_gabz, roupa=dict(cor="#3a3748", sombra="#211f2c", gola="#211f2c")),
    "kevyn": dict(pele="bronze", cabelo=PRETO, estilo=lambda c: cachinhos(c, PELE["bronze"][1]), oculos=None, boca="canto", uniforme="cheio", cena=cena_kevyn),
    "professor": dict(pele="trigo", cabelo=PRETO, estilo=topete, rosto=ROSTO_CHEIO, sobrancelha=True, oculos=None, boca="canto", uniforme="branco", fundo=energia_professor, arte=arte_raio,
                      roupa=dict(cor="#1f8a4f", sombra="#125233", gola="#43b56c", social=True), padrao="social"),
}

# As mesmas roupas de gerar_alunos.py.
TECIDO = '<defs><pattern id="tecido" width="%d" height="%d" patternUnits="userSpaceOnUse">%s</pattern></defs>'
UNIFORMES = {"branca": "branco", "mangaverde": "lima", "barraverde": "cheio"}
SKINS = {
    "preta": dict(cor="#3a3748", sombra="#211f2c", gola="#211f2c"),
    "azul": dict(cor="#282a78", sombra="#15164a", gola="#15164a"),
    "turquesa": dict(cor="#1fb0ad", sombra="#0e7378", gola="#3557a5"),
    "vinho": dict(cor="#7d2340", sombra="#4b1025", gola="#4b1025"),
    "salmao": dict(cor="#f06a64", sombra="#c0423f", gola="#c0423f"),
    "livre": dict(cor="#e2662d", sombra="#a53f1f", gola="#a53f1f"),      # o jogo troca pela cor escolhida
    "interclasse": dict(cor="#6a45c8", sombra="#35206e", gola="#211f2c", estampa=TECIDO % (150, 130, '<path d="M10,20 C40,0 70,16 62,44 C50,66 14,60 10,20 Z M92,74 C124,60 150,84 138,112 C116,130 84,112 92,74 Z" fill="#2a2160"/><path d="M92,10 C118,2 134,22 122,40 C104,48 84,34 92,10 Z M20,86 C44,74 62,94 50,116 C32,126 12,112 20,86 Z" fill="#a892f0"/>')),
}


def salvar(desenho, arquivo):
    # Quem olha para a esquerda aparece espelhado. Aberto com #virada no fim do endereco, o desenho desvira os codigos.
    vira = ' id="virada"><style>#virada:target .codigo{transform:scaleX(-1)}</style>' if 'class="codigo"' in desenho else ">"
    arquivo.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="576" viewBox="0 0 1024 576"{vira}<g transform="translate(14 42) scale(0.93)">{desenho}</g></svg>\n', encoding="utf-8")


if __name__ == "__main__":
    for pasta, skin in [(pasta, skin) for pasta in TURMA for skin in ("", *UNIFORMES, *SKINS)]:
        roupa = TURMA[pasta].get("roupa")                        # quem tem roupa propria usa ela no lugar do uniforme
        if skin == TURMA[pasta].get("padrao", "preta") if roupa else UNIFORMES.get(skin) == TURMA[pasta]["uniforme"]: continue      # e a roupa padrao
        v = {**TURMA[pasta], "skin": SKINS.get(skin) if skin else roupa}
        if skin: v["moletom"] = False                            # o moletom e so da roupa dela
        if skin in UNIFORMES: v["uniforme"] = UNIFORMES[skin]
        tras, frente = v["estilo"](v["cabelo"])
        if v.get("nuca"): tras = cachos([(238, 226, 28), (252, 262, 26), (228, 264, 20)], v["nuca"], 4) + tras        # parte de baixo colorida
        rosto = cabeca(v) + (oculos_fino() if v["oculos"] == "fino" else oculos(v["oculos"] == "redondo") if v["oculos"] else "") + frente
        fundo = v.get("fundo", lambda v: "")                     # o que fica atras da pessoa
        desenho = v["cena"](v, tras + rosto) if v.get("cena") else fundo(v) + tras + corpo(v) + rosto + v["arte"](v)      # cena = desenho inteiro proprio
        (IMG / pasta / skin).mkdir(parents=True, exist_ok=True)
        salvar(desenho, IMG / pasta / skin / "arte.svg")
        salvar(arte_medo({**v, "pele": v.get("calmo", v["pele"])}), IMG / pasta / skin / "arte-medo.svg")      # quando o Vitor aparece atras
        if pasta == "ze":                                        # com a espada acesa
            salvar(tras + corpo(v) + rosto + arte_chama(v), IMG / pasta / skin / "arte-acordado.svg")
        if pasta == "baiano":                                    # acordado, o especial dele e outro
            g = {**v, "pele": "amarela"}
            salvar(cena_gigante(g, tras + cabeca(g) + frente + risco("M284,150 L364,186 M390,186 L448,152", v["cabelo"][0], 20)), IMG / pasta / skin / "arte-acordado.svg")
        if pasta == "lucas":                                     # sem oculos, com o rosto gigachad
            g = {**v, "chad": True, "rosto": ROSTO_CHAD}
            salvar(tras + corpo(g) + cabeca(g) + frente + v["arte"](g), IMG / pasta / skin / "arte-acordado.svg")
        if pasta == "professor":                                 # na Forma Suprema a energia fica azul e o codigo vira Go
            g = {**v, "go": True, "iris": "#12b9f2"}
            salvar(fundo(g) + tras + corpo(g) + cabeca(g) + frente + v["arte"](g), IMG / pasta / skin / "arte-acordado.svg")
    print("Artes geradas em", IMG)
    listar_arquivos.listar()
