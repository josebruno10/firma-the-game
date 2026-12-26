"""Desenha a arte grande que cruza a tela no especial (img/<pasta>/arte.svg).

Sao provisorias, em traco liso. Quando a ilustracao de alguem ficar pronta, salve como
img/<pasta>/arte.png e troque o nome do arquivo na ficha, em js/lutadores/personagens.js.

O desenho de cada um fica em ferramentas/artes/, um arquivo por pessoa.

Uso:  python3 ferramentas/gerar_artes.py
"""
import listar_arquivos
from artes.baiano import cena_gigante
from artes.base import IMG, cachos, risco
from artes.cabeca import ROSTO_CHAD, cabeca, oculos, oculos_fino
from artes.corpo import corpo
from artes.turma import SKINS, TURMA, UNIFORMES
from artes.vitor import arte_medo
from artes.ze import arte_chama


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
