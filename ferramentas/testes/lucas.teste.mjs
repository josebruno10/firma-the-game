// Lucas: Rajada de binlada (666), Te peguei!!, Seringa césio 137, a fúria, o ponto fraco e os 20 segundos de gigachad.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, foto, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.L = 4;
  window.nova = (a = L, b = 2, d = 110) => {
    contraComputador = false;
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    Object.assign(luta, { computadores: [], fase: 'lutando', passos: 200 });
    $('aviso').textContent = '';
    luta.j1.x = 300;
    luta.j2.x = 300 + d;
    luta.j1.desfaz = luta.j2.desfaz = 0;
    return luta;
  };
  window.passos = (k, aCada = () => {}) => { for (let i = 0; i < k; i++) { passo(); aCada(); } };
  window.ate = (f, m = 600) => { for (let i = 0; i < m; i++) { if (f()) return i; passo(); } return -1; };
  window.usar = (l, comando) => { if (comando === 'especial') l.energia = 100; l.comandos[comando] = 5; };
  window.ver = () => { desenharLuta(performance.now()); return true; };
  // Quanto um golpe do outro tira do Lucas.
  window.levar = (comando, prepara = () => {}) => {
    const l = nova(2, L, 100);
    prepara(l.j2);
    const antes = l.j2.vida;
    usar(l.j1, comando);
    ate(() => l.j2.vida < antes, 80);
    return antes - l.j2.vida;
  };
  window.chad = (lutador) => { lutador.despertou = true; lutador.trocarDeModo(); };
});

// ---- golpe próprio
await testar('a rajada acerta 8 vezes e sobe um 666 em cada', () => {
  const l = nova();
  const vistos = new Set();
  let acertos = 0;
  usar(l.j1, 'atacar');
  passos(150, () => { l.numeros.forEach((n) => { if (n.texto === '666') vistos.add(n); }); acertos = Math.max(acertos, l.j1.acertos); });
  return (vistos.size === 8 && acertos === 8) || `${vistos.size} números, ${acertos} acertos`;
});
await testar('os 666 aparecem mesmo sem acertar ninguém', () => {
  const l = nova(L, 2, 600);
  usar(l.j1, 'atacar');
  ate(() => l.j1.quadro === 9, 80);
  return l.numeros.filter((n) => n.texto === '666').length === 8;
});
await testar('desenha a rajada', () => {
  const l = nova();
  usar(l.j1, 'atacar');
  ate(() => l.j1.quadro === 7, 200);
  return ver();
});
await foto('lucas-rajada');

// ---- forte
await testar('some, a tela pisca e ele aparece nas costas do outro', () => {
  const l = nova(L, 2, 400);
  usar(l.j1, 'forte');
  let alto = 0;
  let piscou = 0;
  let intocavel = false;
  passos(80, () => { alto = Math.max(alto, CHAO - l.j1.y); piscou = Math.max(piscou, l.clarao); if (l.j1.sumiu) intocavel = l.j1.intocavel; });
  return (alto > 100 && piscou > 0 && intocavel && l.j1.x > l.j2.x && l.j2.vida < l.j2.vidaCheia) || JSON.stringify([alto, piscou, intocavel, l.j1.x, l.j2.x, l.j2.vida]);
});
await testar('quebra a defesa', () => {
  const l = nova(L, 2, 300);
  l.j2.comandos.defender = true;
  usar(l.j1, 'forte');
  return ate(() => l.j2.tonto, 90) >= 0;
});
await testar('quem esquiva na hora escapa', () => {
  const l = nova(L, 2, 300);
  usar(l.j1, 'forte');
  ate(() => l.j1.quadro === 5 && l.j1.contador === 3, 90);
  l.j2.comandos.esquivar = 3;
  passos(50);
  return l.j2.vida === l.j2.vidaCheia || l.j2.vida;
});
await testar('quem pula assim que ele some escapa', () => {
  const l = nova(L, 2, 300);
  usar(l.j1, 'forte');
  ate(() => l.j1.quadro === 3, 90);
  l.j2.comandos.pular = 3;
  passos(60);
  return l.j2.vida === l.j2.vidaCheia || l.j2.vida;
});
await testar('a arte do especial não cruza a tela no golpe forte', () => {
  const l = nova(L, 2, 300);
  usar(l.j1, 'forte');
  let cruzou = false;
  passos(80, () => { cruzou ||= $('corte1').classList.contains('ativo'); });
  return !cruzou;
});
await testar('emenda depois de dois golpes', () => {
  const l = nova();
  usar(l.j1, 'soco');
  ate(() => l.j1.podeEmendar, 40);
  usar(l.j1, 'chute');
  ate(() => l.j1.acao === 'chute' && l.j1.podeEmendar, 60);
  usar(l.j1, 'forte');
  ate(() => l.j1.acao === 'forte' && l.j1.jaAcertou, 90);
  return l.j2.apanhou === 3 || l.j2.apanhou;
});
await testar('desenha o soco nas costas', () => {
  const l = nova(L, 2, 260);
  usar(l.j1, 'forte');
  ate(() => l.j1.jaAcertou, 90);
  return ver();
});
await foto('lucas-te-peguei');

// ---- especial
await testar('a seringa deixa o outro verde, com a mensagem e a explicação', () => {
  const l = nova();
  usar(l.j1, 'especial');
  ate(() => l.j2.radioativo, 200);
  passos(12);
  ver();
  return (l.j2.radioativo && l.j2.sangrando > 0 && l.letreiro?.palavras.join(' ') === 'SE FODEU' && l.numeros.some((n) => n.texto.includes('verde'))) || JSON.stringify([l.j2.radioativo, l.j2.sangrando, l.letreiro]);
});
await foto('lucas-seringa');
await testar('contaminado, perde 1 de vida a cada meio segundo por 5 segundos, sem ser nocauteado', () => {
  const l = nova();
  usar(l.j1, 'especial');
  ate(() => l.j2.sangrando > 0, 200);
  const antes = l.j2.vida;
  passos(420);
  return (antes - l.j2.vida === 10 && l.j2.sangrando === 0) || antes - l.j2.vida;
});
await testar('a tela escurece e a arte diz "Já era!"', () => {
  const l = nova();
  usar(l.j1, 'especial');
  let escuro = 0;
  ate(() => l.j1.acao === 'especial', 5);
  const texto = $('corte1').querySelector('strong').textContent;
  passos(150, () => { escuro = Math.max(escuro, l.escuro); });
  return (escuro === 1 && texto === 'Já era!') || `${escuro} ${texto}`;
});
await testar('a defesa segura a seringa: ninguém fica verde', () => {
  const l = nova();
  l.j2.comandos.defender = true;
  usar(l.j1, 'especial');
  passos(160);
  return !l.j2.radioativo && l.j2.sangrando === 0;
});
await testar('a mordida do Gabz continua vermelha', () => {
  const l = nova(6, L);
  l.j2.radioativo = true;
  usar(l.j1, 'especial');
  ate(() => l.j2.sangrando > 0, 200);
  return !l.j2.radioativo;
});

// ---- talento e ponto fraco
await testar('o dano sobe 50% a cada 30% de vida perdida', () => {
  const { j1 } = nova();
  const forcas = [1, 0.71, 0.7, 0.41, 0.4, 0.1].map((parte) => { j1.vida = j1.vidaCheia * parte; return j1.raiva; });
  return forcas.join() === '1,1,1.5,1.5,2,2.5' || forcas.join();
});
await testar('os outros não têm fúria', () => { const { j2 } = nova(); j2.vida = 5; return j2.raiva === 1; });
await testar('chute dói 50% a mais nele, soco não', () => {
  const chute = levar('chute');
  const soco = levar('soco');
  const forca = PERSONAGENS[2].forca;
  return (chute === Math.round(COMUNS.chute.dano * forca * 1.5) && soco === Math.round(COMUNS.soco.dano * forca)) || `${chute} ${soco}`;
});
await testar('quem chuta lê "Ponto fraco!"', () => { levar('chute'); return $('golpe1').textContent === 'Ponto fraco!' || $('golpe1').textContent; });

// ---- gigachad
await testar('com 25% da vida tira os óculos e vira gigachad', () => {
  const { j1 } = nova(L, 2, 500);
  j1.vida = j1.vidaCheia * 0.25;
  passos(2);
  const tirando = j1.acao === 'transformar' && j1.intocavel;
  const levou = ate(() => j1.ficha !== j1.fichaDoComeco, 120);
  return (tirando && levou > 0 && j1.ficha.subpasta === 'chad' && j1.modo > 1190) || JSON.stringify([tirando, levou, j1.modo]);
});
await testar('desenha o gigachad', () => { passos(20); return ver(); });
await foto('lucas-gigachad');
await testar('com 26% ainda não muda', () => {
  const { j1 } = nova(L, 2, 500);
  j1.vida = j1.vidaCheia * 0.26;
  passos(60);
  return j1.ficha === j1.fichaDoComeco;
});
await testar('gigachad absorve soco, golpe forte e especial, mas o chute ainda machuca', () => {
  const danos = ['soco', 'forte', 'especial', 'chute'].map((c) => levar(c, chad));
  return (danos[0] === 1 && danos[1] === 1 && danos[2] <= 2 && danos[3] >= 5) || danos.join();
});
await testar('dura 20 segundos, volta com os óculos e não se repete', () => {
  const { j1 } = nova(L, 2, 700);
  j1.vida = j1.vidaCheia * 0.2;
  ate(() => j1.ficha !== j1.fichaDoComeco, 120);
  const durou = ate(() => j1.ficha === j1.fichaDoComeco, 1400);
  passos(200);
  return (Math.abs(durou - 1200) <= 2 && j1.ficha === j1.fichaDoComeco) || durou;
});
await testar('no meio de um golpe, espera o golpe acabar para voltar', () => {
  const { j1 } = nova(L, 2, 700);
  chad(j1);
  j1.modo = 3;
  usar(j1, 'atacar');
  passos(10);
  const ainda = j1.ficha !== j1.fichaDoComeco && j1.modo === 0;
  passos(60);
  return ainda && j1.ficha === j1.fichaDoComeco;
});
await testar('na luta seguinte pode virar de novo', () => !nova().j1.despertou);

// ---- fim da luta
await testar('perdendo, cai, levanta e dança triste sem parar', () => {
  const l = nova(2, L, 90);
  l.j2.vida = 1;
  l.j2.despertou = true;
  usar(l.j1, 'chute');
  ate(() => !l.j2.vivo, 60);
  const quadros = new Set();
  ate(() => l.j2.quadro >= 9, 400);
  for (let i = 0; i < 160; i++) { l.j2.atualizar(l.j1); quadros.add(l.j2.quadro); }
  return ([...quadros].sort((a, b) => a - b).join() === '9,10,11,12,13,14,15,16') || [...quadros].join();
});
await testar('ganhando, rebola', () => {
  const l = nova(L, 2, 90);
  l.j2.vida = 1;
  usar(l.j1, 'soco');
  return ate(() => l.j1.acao === 'vitoria', 400) >= 0;
});

// ---- o resto do jogo
await testar('as falas dele aparecem contra todo mundo', () => PERSONAGENS.every((f) => {
  const { vitoria, derrota } = confrontoDe(PERSONAGENS[L], f);
  return vitoria.lucas.startsWith('mogadinho 67 42') && derrota.lucas.startsWith('huuuu');
}));
await testar('todas as roupas têm as imagens dos dois modos', async () => {
  const faltam = [];
  for (const [i, skin] of PERSONAGENS[L].skins.entries()) {
    if (!skin.pasta) continue;
    await carregarSkin(PERSONAGENS[L], i);
    for (let espera = 0; espera < 200 && [PERSONAGENS[L], PERSONAGENS[L].acordado].some((f) => !f.imagensDaSkin[i]); espera++) await new Promise((p) => setTimeout(p, 50));      // o segundo modo carrega por trás
    for (const ficha of [PERSONAGENS[L], PERSONAGENS[L].acordado]) for (const acao in ficha.acoes) if (!ficha.imagensDaSkin[i]?.[ficha.acoes[acao].arquivo ?? acao]) faltam.push(`${skin.pasta}/${acao}`);
  }
  return faltam.length === 0 || faltam.slice(0, 5).join();
});
await testar('o computador quase só chuta quando ele está de gigachad', () => {
  const usados = { chute: 0, outros: 0 };
  const l = nova(L, 2, 110);
  chad(l.j1);
  const pc = new Computador(l.j2, DIFICULDADES[3]);
  for (let i = 0; i < 900; i++) {
    l.j1.modo = 900;
    l.j1.vida = l.j1.vidaCheia;
    l.j1.protecao = 5;
    l.j2.energia = 100;
    pc.pensar(l.j1);
    for (const c of ['soco', 'chute', 'atacar', 'forte', 'especial', 'agarrar']) if (l.j2.comandos[c] === 5 || l.j2.comandos[c] === MEMORIA_TECLA) usados[c === 'chute' ? 'chute' : 'outros']++;
    passo();
  }
  return (usados.chute > 5 && usados.chute > usados.outros * 4) || JSON.stringify(usados);
});

await testar('no tutorial, o boneco nunca é ele: sumir é difícil demais para quem está aprendendo', () => {
  const quem = PERSONAGENS.map((_, i) => { escolhas.j1.indice = i; chamarBoneco(); return luta.j2.ficha.pasta; });
  return !quem.includes('lucas') || quem.join();
});

await fim();
