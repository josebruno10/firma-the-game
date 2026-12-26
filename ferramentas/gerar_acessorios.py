"""Desenha os acessorios (bone, oculos escuros, corrente e mochila) e recorta a cabeca de cada lutador.

    python3 ferramentas/gerar_acessorios.py            todos
    python3 ferramentas/gerar_acessorios.py ze carol   so essas pessoas

Cada movimento e desenhado com e sem o acessorio, e so o que mudou e guardado. Por isso ele fica no lugar certo em
todos os quadros, atras do braco quando o braco passa na frente, e serve por cima de qualquer roupa.
Cria img/<pessoa>/acessorios.png, com os recortes, e js/lutadores/encaixes.js, que diz onde cada um entra.
Rode de novo sempre que mudar um movimento ou uma cabeca em gerar_alunos.py.
"""
import json
import math
import re
import sys
import tempfile
from multiprocessing import Pool
from pathlib import Path

from PIL import Image, ImageChops

import gerar_alunos as g
import listar_arquivos

ENCAIXES = Path(__file__).resolve().parent.parent / "js" / "lutadores" / "encaixes.js"
LARGURA = 512                                                   # da folha com todos os recortes de uma pessoa

BONE = g.tons("#1f6b38", "#2f9e4f", "#63cf78")
PANO = g.tons("#c3cad9", "#f2f5fa", "#ffffff")
OURO = g.tons("#8f5a12", "#f0b429", "#ffe88a")
MOCHILA = g.tons("#7c2230", "#c93a48", "#f0757a")
LENTE, BRILHO = g.cor("#15111d"), g.cor("#9fb4d8")

# Quem tem a cabeca de outro formato: quanto o bone e os oculos saem do lugar comum.
BONE_EM = {"vitor": (0, -5), "kevyn": (0, 0), "ana": (0, 0)}
OCULOS_EM = {"kevyn": (0, -1), "ana": (-1, 1)}


def sobre(folha, borda):
    """Uma Tela que pinta por cima de um desenho pronto."""
    t = g.Tela(folha.width, folha.height, folha.height, borda)
    t.im, t.px = folha, folha.load()
    return t


def por_bone(quem):
    dx, alto = BONE_EM.get(quem, (0, 0))
    def pintar(folha, borda, v):
        dy = round(alto - (v.get("afro", 1) - 1) * 23)           # o cabelo cresceu: o bone sobe junto
        t, P = sobre(folha, borda), lambda x, y: (x + dx, y + dy)
        copa = g.capsula(P(16.5, 13.4), P(26, 12.6), 7.4, 6.6, BONE)
        copa = {q: c for q, c in copa.items() if 7 + dy <= q[1] <= 17 + dy}
        t.colar({P(x, y): BONE[0] for x in (20, 21) for y in (5, 6)})                            # botao de cima
        for x, y in copa:
            if x >= 24 + dx and y >= 8 + dy: copa[x, y] = PANO[0] if y > 15 + dy else PANO[1]      # a frente e branca, com o simbolo
        t.colar(copa)
        t.colar(g.capsula(P(25, 17.6), P(38, 18.4), 1.9, 1.3, BONE))                              # aba
        for x, y, c in ((27, 10, g.VERMELHO[1]), (28, 10, g.VERDE[1]), (29, 10, g.VERDE[1]), (27, 11, g.VERDE[1]), (28, 11, g.VERDE[1]), (27, 12, g.VERDE[1]), (28, 12, g.VERDE[1]), (29, 12, g.VERDE[1]), (27, 13, g.VERDE[1]), (28, 13, g.VERDE[1])):
            t.ponto(*P(x, y), c)
    return pintar


def por_oculos(quem):
    dx, dy = OCULOS_EM.get(quem, (0, 0))
    def pintar(folha, borda, v):
        t = sobre(folha, borda)
        for x0, x1 in ((22, 28), (30, 34)):
            for x in range(x0, x1 + 1):
                for y in range(21, 27):
                    if y == 26 and x in (x0, x1): continue                                         # cantos de baixo arredondados
                    t.ponto(x + dx, y + dy, LENTE)
        for x in range(17, 35): t.ponto(x + dx, 21 + dy, g.LINHA)
        t.ponto(29 + dx, 22 + dy, g.LINHA)
        for x, y in ((24, 24), (25, 23), (26, 22), (32, 23), (33, 22)): t.ponto(x + dx, y + dy, BRILHO)
    return pintar


def corrente(t, local):
    """Corrente de ouro que da a volta no pescoco e cai na frente do peito, com um pingente redondo."""
    elos, fio = {}, [(25.2, -3.4), (24, 1.4), (22.4, 4.6), (19.4, 6.2), (15.6, 6.4)]
    for (u0, w0), (u1, w1) in zip(fio, fio[1:]):
        for i in range(25):
            x, y = local(u0 + (u1 - u0) * i / 24, w0 + (w1 - w0) * i / 24)
            elos.setdefault((round(x), round(y)), len(elos))
    pecas = {}
    for (x, y), n in elos.items():
        pecas[x, y] = OURO[2] if n % 3 == 0 else OURO[1]
        pecas.setdefault((x + 1, y), OURO[1] if n % 3 == 0 else OURO[0])
    t.colar(pecas)
    x, y = local(12.6, 5.6)
    t.colar(g.capsula((x, y), (x, y), 2.5, 2.5, OURO))
    t.ponto(x - 1, y - 1, g.BRANCO[2])


ACESSORIOS = {"bone": lambda quem: {"na_cabeca": por_bone(quem)}, "oculos": lambda quem: {"na_cabeca": por_oculos(quem)},
              "corrente": lambda quem: {"no_peito": corrente}, "mochila": lambda quem: {"mochila": MOCHILA}}


def folhas(quem, **muda):
    """Todos os quadros de uma pessoa, sem salvar nada: {"parado": [...], "chama/parado": [...]}"""
    prontas, aluno = {}, g.ALUNOS[quem]
    with tempfile.TemporaryDirectory() as lugar:
        raiz = Path(lugar) / quem
        def guardar(quadros, destino): prontas[str(destino.relative_to(raiz).with_suffix(""))] = [q.copy() for q in quadros]
        salvar, aura = g.tira, g.com_aura
        g.tira, g.com_aura = guardar, g.desenhar                # o fogo em volta do Professor fica por conta da folha de baixo
        try: g.personagem({**aluno, **muda}, raiz)
        finally: g.tira, g.com_aura = salvar, aura
    return prontas


def diferenca(sem, com):
    """So os pixels que o acessorio mudou. Devolve (recorte, x, y), ou None se nada mudou."""
    mascara = None
    for faixa in ImageChops.difference(sem, com).split(): mascara = faixa if mascara is None else ImageChops.lighter(mascara, faixa)
    return recortar(Image.composite(com, Image.new("RGBA", com.size), mascara.point(lambda k: 255 if k else 0)))


def recortar(im):
    caixa = im.getchannel("A").getbbox()
    return caixa and (im.crop(caixa), caixa[0], caixa[1])


def empacotar(recortes):
    """Poe os recortes em prateleiras, dos altos para os baixos. Devolve a folha e onde cada um ficou."""
    lugar, x, y, linha = {}, 0, 0, 0
    for n in sorted(range(len(recortes)), key=lambda n: (-recortes[n].height, -recortes[n].width, n)):
        im = recortes[n]
        if x + im.width > LARGURA: x, y, linha = 0, y + linha, 0
        lugar[n], x, linha = (x, y), x + im.width, max(linha, im.height)
    folha = Image.new("RGBA", (LARGURA, y + linha))
    for n, q in lugar.items(): folha.paste(recortes[n], q)
    return folha, [k for n in range(len(recortes)) for k in (*lugar[n], *recortes[n].size)]


def tarefa(pedido):
    """Uma parte de uma pessoa: {o que: {folha: [recorte de cada quadro]}}. No Cabecao nada passa na frente da
    cabeca, entao o bone e os oculos dela sao outros recortes: os "Solto"."""
    quem, so_cabeca = pedido
    muda = {"so_cabeca": True} if so_cabeca else {}
    sem = folhas(quem, **muda)
    saida = {"cabeca": {nome: [recortar(q) for q in quadros] for nome, quadros in sem.items()}} if so_cabeca else {}
    for o_que in ("bone", "oculos") if so_cabeca else ACESSORIOS:
        com = folhas(quem, **muda, **ACESSORIOS[o_que](quem))
        saida[o_que + ("Solto" if so_cabeca else "")] = {nome: [diferenca(a, b) for a, b in zip(sem[nome], com[nome])] for nome in sem}
    return quem, saida


def juntar(quem, partes):
    """Salva a folha de recortes da pessoa e devolve o que vai para o js/lutadores/encaixes.js."""
    recortes, numero, dados = [], {}, {}
    for o_que, por_folha in partes.items():
        dados[o_que] = {}
        for nome, quadros in por_folha.items():
            lista = []
            for quadro in quadros:
                if not quadro: lista += [-1, 0, 0]; continue
                im, x, y = quadro
                chave = (im.size, im.tobytes())
                if chave not in numero: numero[chave] = len(recortes); recortes.append(im)
                lista += [numero[chave], x, y]
            igual = o_que.endswith("Solto") and dados[o_que.removesuffix("Solto")].get(nome) == lista       # nada na frente: o recorte comum serve
            if max(lista[::3]) >= 0 and not igual: dados[o_que][nome] = lista
    folha, onde = empacotar(recortes)
    folha.save(g.IMG / quem / "acessorios.png", optimize=True)
    print(f"{quem:10} {len(recortes)} recortes em {folha.width} x {folha.height}")
    return {"recortes": onde, **dados}


def icones():
    """Os quatro desenhos da tela Personalizar, em 36 x 28, na ordem de ACESSORIOS em js/lutadores/visual.js."""
    larg, alt, folhas_deles = 36, 28, []
    def caixa(x0, y0, x1, y1, t):                                # retangulo de cantos cortados, com luz em cima e sombra embaixo
        return {(x, y): t[2] if y < y0 + 2 else t[0] if y > y1 - 3 or x == x1 else t[1] for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)
                if (x - x0) + (y - y0) > 1 and (x1 - x) + (y - y0) > 1 and (x - x0) + (y1 - y) > 0 and (x1 - x) + (y1 - y) > 0}
    def nova():
        folhas_deles.append(g.Tela(larg, alt, alt))
        return folhas_deles[-1]

    t = nova()                                                   # mochila, vista de frente
    t.colar({(x, y): MOCHILA[0] for x in range(14, 22) for y in (1, 2, 3) if y == 1 or x in (14, 21)})
    t.colar(caixa(8, 5, 27, 26, MOCHILA))
    for x in range(10, 26): t.ponto(x, 10, MOCHILA[0])
    t.colar(caixa(11, 14, 24, 24, MOCHILA), MOCHILA[0])
    for x in range(13, 23): t.ponto(x, 17, MOCHILA[0])
    for y in (18, 19): t.ponto(21, y, g.BRANCO[1])
    for y in (11, 12): t.ponto(23, y, g.BRANCO[1])

    t, elos, pecas = nova(), {}, {}                              # corrente
    for i in range(121):
        s = i / 120
        q = round(8 + 20 * s), round(3 + 15 * math.sin(math.pi * s) ** 0.7)
        elos.setdefault(q, len(elos))
    for (x, y), n in elos.items():
        pecas[x, y] = OURO[2] if n % 3 == 0 else OURO[1]
        pecas.setdefault((x, y + 1), OURO[0])
    t.colar(pecas)
    t.colar(g.capsula((18, 21), (18, 21), 3.6, 3.6, OURO))
    t.ponto(17, 20, g.BRANCO[2])

    t = nova()                                                   # oculos, vistos de frente
    for x0 in (6, 19):
        for x in range(x0, x0 + 11):
            for y in range(10, 19):
                if y < 18 or x0 + 1 < x < x0 + 9: t.ponto(x, y, LENTE)
        for k in range(5): t.ponto(x0 + 2 + k, 16 - k, BRILHO)
        for k in range(2): t.ponto(x0 + 6 + k, 16 - k, BRILHO)
    for x in range(4, 32): t.ponto(x, 10, g.LINHA)
    for x in (17, 18): t.ponto(x, 11, g.LINHA)
    preto = {(x, y) for x in range(larg) for y in range(alt) if t.im.getpixel((x, y))[3]}
    for x, y in {(x + i, y + j) for x, y in preto for i in (-1, 0, 1) for j in (-1, 0, 1)} - preto: t.ponto(x, y, g.BRANCO[1])   # o botao e escuro

    t, cabeca = nova(), Image.new("RGBA", (48, 48))              # bone: o mesmo que vai na cabeca
    por_bone("")(cabeca, 0, {})
    bone = cabeca.crop(cabeca.getbbox())
    t.im.paste(bone, ((larg - bone.width) // 2, (alt - bone.height) // 2))

    folha = Image.new("RGBA", (larg * len(folhas_deles), alt))
    for n, t in enumerate(folhas_deles): folha.paste(t.im, (larg * n, 0))
    folha.save(g.IMG / "acessorios.png", optimize=True)


if __name__ == "__main__":
    pedidos = [n for n in g.ALUNOS if n in sys.argv[1:]] or list(g.ALUNOS)
    estranhos = set(sys.argv[1:]) - {*g.ALUNOS}
    if estranhos: sys.exit(f"Nao conheco: {', '.join(sorted(estranhos))}")
    velhos = json.loads(re.search(r"= (\{.*\});", ENCAIXES.read_text(encoding="utf-8"), re.S)[1]) if ENCAIXES.exists() else {}
    partes = {quem: {} for quem in pedidos}
    with Pool(3) as varios:
        for quem, saida in varios.imap(tarefa, [(q, so_cabeca) for q in pedidos for so_cabeca in (False, True)], chunksize=1): partes[quem].update(saida)
    for quem in pedidos: velhos[quem] = juntar(quem, partes[quem])
    icones()
    linhas = ",\n".join(f"  {json.dumps(q)}: {json.dumps(velhos[q], separators=(',', ':'))}" for q in g.ALUNOS if q in velhos)
    ENCAIXES.write_text("// Onde cada acessorio entra em cada quadro. Feito por ferramentas/gerar_acessorios.py: nao mude a mao.\n"
                        "// recortes: x, y, largura e altura de cada um em img/<pasta>/acessorios.png.\n"
                        "// O resto: para cada folha, tres numeros por quadro: qual recorte (-1 = nenhum), x e y.\n"
                        "/** @type {Record<string, Encaixes>} */\nconst ENCAIXES = {\n" + linhas + "\n};\n", encoding="utf-8")
    listar_arquivos.listar()
