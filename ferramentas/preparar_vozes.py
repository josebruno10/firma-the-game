"""Prepara as gravacoes da turma para o jogo. Precisa do ffmpeg.

1. Coloque os audios em gravacoes/<pasta da pessoa>/ com o nome da fala:
   escolha, golpe, proprio, forte, provocar, especial, apanhar, vitoria, derrota ou final (qualquer formato).
   proprio, forte, provocar e final sao opcionais: a voz so do golpe proprio, a so do golpe forte, a da pose
   e a da festa de quem zera o arcade.
   Para variar, numere: golpe.ogg, golpe2.ogg, golpe3.ogg.
   Para um adversário específico, junte a pasta dele: vitoria-ze, derrota-ze. As conversas de
   js/lutadores/falas.js usam entrada-ze, entrada-ze2... na ordem em que a pessoa fala.
   O narrador e a pasta gravacoes/narrador/, com preparar, lutem, counter, nocaute, tempo, empate e chefao.
   Tudo opcional: o que faltar fica so com o som do jogo.
2. Rode:  python3 ferramentas/preparar_vozes.py

Corta o silencio, deixa todos no mesmo volume, salva em som/voz/ e atualiza js/som/vozes.js.
"""
import array
import json
import math
import re
import subprocess
import unicodedata
from multiprocessing import Pool
from pathlib import Path

import listar_arquivos

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA, SAIDA = RAIZ / "gravacoes", RAIZ / "som" / "voz"
FALAS = {"escolha": 3.5, "golpe": 1.5, "proprio": 2.5, "forte": 2.5, "provocar": 3.5, "especial": 4.5, "apanhar": 1.5, "vitoria": 7, "derrota": 7, "entrada": 7, "final": 9}     # segundos no maximo
NARRADOR = {"preparar": 2.5, "lutem": 2, "counter": 1.5, "nocaute": 2.5, "tempo": 2, "empate": 2, "chefao": 3}
OPCIONAIS = ("entrada", "proprio", "forte", "provocar", "final")
COM_RIVAL = ("entrada", "vitoria", "derrota")
FORMATOS = {".ogg", ".opus", ".oga", ".m4a", ".mp3", ".wav", ".aac", ".mp4", ".webm", ".amr", ".3gp", ".flac"}
TAXA = 44100
VOLUME = 0.13                    # volume medio desejado, de 0 a 1
CORTE = "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03"


def simples(texto):
    return unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode().lower().strip()


def separar(nome, pasta):
    """'Vitória ze 2' -> ('vitoria', 'ze', 'vitoria-ze2'). Sem fala conhecida, devolve None."""
    limpo = re.sub(r"[\s_-]+", "-", simples(nome))
    m = re.fullmatch(r"([a-z]+?)(?:-([a-z]+))?-?(\d*)", limpo)
    if pasta == "narrador": return (m[1], None, m[1] + m[3]) if m and m[1] in NARRADOR and not m[2] else None
    if not m or m[1] not in FALAS or (m[1] == "entrada") > bool(m[2]) or (m[2] and m[1] not in COM_RIVAL): return None
    return m[1], m[2], m[1] + (f"-{m[2]}" if m[2] else "") + m[3]


def rodar(argumentos, entrada=None):
    return subprocess.run(["ffmpeg", "-v", "error", "-nostdin" if entrada is None else "-y", *argumentos], input=entrada, capture_output=True)


def preparar(tarefa):
    """Devolve (pasta, nome, aviso). Sem nome quando o audio nao serve."""
    origem, pasta, nome = tarefa
    limite = (NARRADOR if pasta == "narrador" else FALAS)[separar(nome, pasta)[0]]
    # corta o silencio do comeco, inverte, corta o do fim e desinverte
    r = rodar(["-i", str(origem), "-vn", "-ac", "1", "-ar", str(TAXA), "-af", f"{CORTE},areverse,{CORTE},areverse", "-f", "s16le", "-"])
    som = array.array("h", r.stdout[:len(r.stdout) // 2 * 2])
    if r.returncode or len(som) < TAXA * 0.08:
        return pasta, None, f"{origem.name}: não consegui ler ou só tem silêncio"
    segundos = len(som) / TAXA
    som = som[:int(limite * TAXA)]
    duracao = len(som) / TAXA
    medio = math.sqrt(sum(a * a for a in som) / len(som)) / 32768
    ganho = min(12, VOLUME / max(medio, 0.0001))
    destino = SAIDA / pasta / f"{nome}.mp3"
    destino.parent.mkdir(parents=True, exist_ok=True)
    r = rodar(["-f", "s16le", "-ar", str(TAXA), "-ac", "1", "-i", "-", "-af",
               f"volume={ganho:.3f},alimiter=limit=0.89:level=false,afade=t=out:st={max(0, duracao - 0.06):.3f}:d=0.06",
               "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "96k", str(destino)], som.tobytes())
    if r.returncode:
        return pasta, None, f"{origem.name}: erro ao salvar ({r.stderr.decode()[:120]})"
    return pasta, nome, f"{origem.name}: tinha {segundos:.1f} s, cortei em {limite} s" if segundos > limite else None


if __name__ == "__main__":
    tarefas, avisos = [], []
    for pasta in sorted(p for p in ENTRADA.iterdir() if p.is_dir()):
        if pasta.name != "narrador" and not (RAIZ / "img" / pasta.name).is_dir():
            avisos.append(f"{pasta.name}: não existe personagem com essa pasta em img/")
            continue
        vistos = set()
        for arquivo in sorted(a for a in pasta.iterdir() if a.suffix.lower() in FORMATOS):
            partes = separar(arquivo.stem, pasta.name)
            nome = partes and partes[2]
            if not partes:
                avisos.append(f"{pasta.name}/{arquivo.name}: nome não reconhecido. Use {', '.join(NARRADOR if pasta.name == 'narrador' else FALAS)}" + (" (entrada precisa do adversário: entrada-ze)" if pasta.name != "narrador" else ""))
            elif partes[1] and not (RAIZ / "img" / partes[1]).is_dir():
                avisos.append(f"{pasta.name}/{arquivo.name}: não existe personagem {partes[1]}")
            elif nome in vistos:
                avisos.append(f"{pasta.name}/{arquivo.name}: já existe outro áudio para {nome}")
            else:
                vistos.add(nome)
                tarefas.append((arquivo, pasta.name, nome))
    with Pool(4) as varios:
        prontos = varios.map(preparar, tarefas)
    vozes = {}
    for pasta, nome, aviso in prontos:
        if nome: vozes.setdefault(pasta, []).append(nome)
        if aviso: avisos.append(f"{pasta}/{aviso}")
    (RAIZ / "js" / "som" / "vozes.js").write_text(
        "// Feito por ferramentas/preparar_vozes.py. Não precisa editar à mão.\n"
        "/** @type {Record<string, string[]>} */\n"
        f"const VOZES = {json.dumps(vozes, ensure_ascii=False, indent=2)};\n", encoding="utf-8")
    listar_arquivos.listar()
    for pasta in sorted(p.name for p in ENTRADA.iterdir() if p.is_dir()):
        tem = {re.sub(r"\d+$", "", n) for n in vozes.get(pasta, [])}
        falta = [f for f in (NARRADOR if pasta == "narrador" else FALAS) if f not in tem and f not in OPCIONAIS]
        print(f"{pasta:10} {len(vozes.get(pasta, []))} áudio(s)" + (f", falta: {', '.join(falta)}" if falta else ", completo"))
    for aviso in avisos: print("AVISO ", aviso)
