// Torneio da Firma: de 1 a 8 pessoas no mesmo aparelho, uma luta de cada vez, e quem perde sai.
// As vagas que sobram na chave ficam com o computador. Luta de computador contra computador sai no
// sorteio, para ninguém ficar esperando.

/** @typedef {{ nome: string, indice: number, skin: number, pc: boolean, amigo?: string }} Inscrito */
// Um torneio guardado pode ser de quando havia mais lugares.
const lugarDaLuta = ({ lugar }) => CENARIOS[lugar] ?? CENARIOS[0];

/** a, b e venceu são posições em gente; NINGUEM é quem ainda não se sabe. @typedef {{ a: number, b: number, venceu: number, lugar: number }} LutaDaChave */
/** @typedef {{ quantos: number, nomes: string[], gente: Inscrito[], fases: LutaDaChave[][] }} Torneio */

const NINGUEM = -1;
const MAIS_GENTE = 8;
const NOME_DA_FASE = { 1: 'Final', 2: 'Semifinal', 4: 'Quartas de final' };       // pelo número de lutas da fase

/** Fica guardado no navegador: fechar a página no meio não acaba com o torneio. @type {Torneio} */
let torneio = lerGuardado('firma-torneio', { quantos: 2, nomes: [], gente: [], fases: [] });
if (torneio.gente.some(({ indice, skin }) => !PERSONAGENS[indice]?.skins[skin])) torneio.fases = [];

/** Quem já escolheu o larper, enquanto a chave não é montada. @type {Inscrito[]} */
let inscritos = [];

MODOS.torneio = {
  escolheUm: true,
  titulo: () => `${nomeDaPessoa(inscritos.length)}, escolha seu larper`,
  escolheu: inscrever,
  voltar: desinscrever,
  regras: () => [],
  cena: () => [],
  rotulo: (lutador) => (controladoPeloPC(lutador) ? 'PC' : inscritoDe(lutador).nome),
  abertura: () => NOME_DA_FASE[faseDeAgora().length],
  resultado: (vencedor) => (!vencedor ? 'Empate' : faseDeAgora().length === 1 ? `${inscritoDe(vencedor).nome} venceu a final!` : `${inscritoDe(vencedor).nome} passou!`),
  acabou: anotarNaChave,
  seguir: () => { if (luta.venceu) abrirChave(); else { lutarNoTorneio(); acabarConversa(); } },
  botoes: [],
  sair: 'Sair da luta',
  aoSair: () => abrirChave(),
  deNovo: () => abrirInscricao(),
  foto: () => ({ titulo: $('resultado').textContent })          // com o nome da pessoa
};

const nomeDaPessoa = (i) => torneio.nomes[i]?.trim() || `Jogador ${i + 1}`;
const temChave = () => torneio.fases.length > 0;
const guardarTorneio = () => guardar('firma-torneio', torneio);

/* ==================== inscrição ==================== */

// No celular sem controle só cabe uma pessoa na tela; o resto da chave é o computador.
const cabeQuantos = () => (noToque() && !temControle() ? 1 : MAIS_GENTE);

function abrirTorneio() {
  if (temChave()) abrirChave();
  else abrirInscricao();
}

function abrirInscricao() {
  entrarNoModo('torneio');
  luta = null;
  calar();
  mostrarTela('inscricao');
  mostrarInscricao();
  /** @type {HTMLElement} */ ($('quantos').children[torneio.quantos - 1]).focus();
}

function mostrarInscricao() {
  const cabem = cabeQuantos();
  torneio.quantos = Math.min(torneio.quantos, cabem);
  const { quantos } = torneio;
  $('quantos').hidden = cabem === 1;
  $('quantos').replaceChildren(...Array.from({ length: cabem }, (_, i) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = String(i + 1);
    botao.setAttribute('aria-pressed', String(i + 1 === quantos));
    botao.addEventListener('click', () => {
      torneio.quantos = i + 1;
      mostrarInscricao();
      /** @type {HTMLElement} */ ($('quantos').children[i]).focus();
    });
    return botao;
  }));
  $('nomes').replaceChildren(...Array.from({ length: quantos }, (_, i) => {
    const campo = document.createElement('input');
    campo.type = 'text';
    campo.maxLength = 10;
    campo.autocomplete = 'off';
    campo.placeholder = `Jogador ${i + 1}`;
    campo.setAttribute('aria-label', `Nome do jogador ${i + 1}`);
    campo.value = torneio.nomes[i] ?? '';
    campo.addEventListener('input', () => { torneio.nomes[i] = campo.value; });
    return campo;
  }));
  const vagas = tamanhoDaChave(quantos) - quantos;
  $('inscricao-texto').textContent = cabem === 1 ? 'No celular dá para jogar com 1 pessoa. Com um controle ligado, até 8.' : 'Quantas pessoas vão jogar? Os nomes são opcionais.';
  $('inscricao-dica').textContent = `Chave de ${tamanhoDaChave(quantos)}${vagas ? `: ${vagas === 1 ? '1 vaga fica' : `${vagas} vagas ficam`} com o computador` : ''}`;
  $('inscricao-nivel').textContent = `PC: ${DIFICULDADES[dificuldade].nome}`;
  $('inscricao-nivel').hidden = vagas === 0;
}

const tamanhoDaChave = (pessoas) => (pessoas > 1 && pessoas <= 4 ? 4 : 8);

function comecarInscricao() {
  inscritos = [];
  guardarTorneio();
  abrirSelecao();
}

function inscrever() {
  const { indice } = escolhas.j1;
  inscritos.push({ nome: nomeDaPessoa(inscritos.length), indice, skin: roupas.j1[indice], pc: false, amigo: ajudantes.j1 });
  if (inscritos.length < torneio.quantos) abrirSelecao();
  else montarChave();
}

// O Esc da escolha volta para a pessoa anterior e, na primeira, para os nomes.
function desinscrever() {
  if (inscritos.pop()) abrirSelecao();
  else abrirInscricao();
}

/* ==================== chave ==================== */

// Cada computador pega uma pessoa na primeira fase, para ter o mínimo de lutas sem ninguém jogando.
function montarChave() {
  const vagas = tamanhoDaChave(inscritos.length) - inscritos.length;
  const usados = new Set(inscritos.map(({ indice }) => indice));
  const livres = [...embaralhar(PERSONAGENS.map((_, i) => i).filter((i) => !usados.has(i))), ...embaralhar([...usados])];
  const maquinas = livres.slice(0, vagas).map((indice) => ({
    nome: PERSONAGENS[indice].nome, indice, skin: sortearRoupa(PERSONAGENS[indice]), pc: true
  }));
  const gente = [...embaralhar(inscritos), ...maquinas];
  const lugares = embaralhar(CENARIOS.map((_, i) => i));
  const novaLuta = (a = NINGUEM, b = NINGUEM) => {
    lugares.push(lugares.shift());
    return { a, b, venceu: NINGUEM, lugar: lugares[0] };
  };
  const fases = [embaralhar(Array.from({ length: gente.length / 2 }, (_, i) => novaLuta(i, gente.length - 1 - i)))];
  for (let lutas = gente.length / 4; lutas >= 1; lutas /= 2) fases.push(Array.from({ length: lutas }, () => novaLuta()));
  Object.assign(torneio, { gente, fases });
  abrirChave();
}

const faseDeAgora = () => torneio.fases.find((fase) => fase.some(({ venceu }) => venceu === NINGUEM));
const lutaDeAgora = () => faseDeAgora()?.find(({ venceu }) => venceu === NINGUEM);
const vencedorDoTorneio = () => torneio.gente[torneio.fases.at(-1)[0].venceu];

// Quem vence vai para a fase seguinte.
function passarDeFase(estaLuta, venceu) {
  estaLuta.venceu = venceu;
  const fase = torneio.fases.findIndex((lutas) => lutas.includes(estaLuta));
  const posicao = torneio.fases[fase].indexOf(estaLuta);
  const seguinte = torneio.fases[fase + 1]?.[Math.floor(posicao / 2)];
  if (seguinte) seguinte[posicao % 2 ? 'b' : 'a'] = venceu;
}

function abrirChave() {
  modo = 'torneio';
  luta = null;
  calar();
  for (let vez = lutaDeAgora(); vez && torneio.gente[vez.a].pc && torneio.gente[vez.b].pc; vez = lutaDeAgora()) {
    passarDeFase(vez, Math.random() < 0.5 ? vez.a : vez.b);
  }
  guardarTorneio();
  const vez = lutaDeAgora();
  if (!vez && !vencedorDoTorneio().pc) { abrirFinalDoTorneio(); return; }
  contraComputador = !vez || duplaDe(vez)[1].pc;         // em luta de dois, cada controle é de uma pessoa
  $('chave').replaceChildren(...desenharChave(vez));
  $('chave-lutar').hidden = !vez;
  $('chave-novo').hidden = Boolean(vez);
  $('chave-lados').hidden = contraComputador;
  $('chave-titulo').textContent = vez ? NOME_DA_FASE[faseDeAgora().length] : 'Deu computador!';
  if (vez) {
    cenario = lugarDaLuta(vez);
    for (const { indice, skin } of duplaDe(vez)) carregarSkin(PERSONAGENS[indice], skin);
  }
  mostrarProximaLuta();
  mostrarDica('dica-chave');
  mostrarTela('chave');
  $(vez ? 'chave-lutar' : 'chave-novo').focus();
}

// Também é chamada quando um controle entra ou sai, porque muda onde cada um joga.
function mostrarProximaLuta() {
  const vez = lutaDeAgora();
  const [um, dois] = vez ? duplaDe(vez) : [];
  $('chave-texto').textContent = !vez ? `${vencedorDoTorneio().nome} venceu o torneio`
    : dois.pc ? `${um.nome} contra o computador, no ${DIFICULDADES[dificuldade].nome} · ${cenario.nome}`
    : `${um.nome}: ${ondeJoga('j1')} · ${dois.nome}: ${ondeJoga('j2')}`;
}

// Qual parte do aparelho é de quem, na próxima luta de dois.
function ondeJoga(quem) {
  const outro = quem === 'j1' ? 'j2' : 'j1';
  if (controles[quem] !== null) return controles[outro] !== null ? `controle ${quem === 'j1' ? 1 : 2}` : 'controle';
  if (controles[outro] !== null) return noToque() ? 'tela' : 'teclado';
  const andar = ['pular', 'esquerda', 'abaixar', 'direita'].map((comando) => escritoNaTecla(quem, comando)).join(' ');
  return `teclado, lado ${andar === '↑ ← ↓ →' ? 'das setas' : `do ${andar}`}`;
}

// A pessoa é sempre o J1 quando luta contra o computador.
/** @param {LutaDaChave} vez @returns {[Inscrito, Inscrito]} */
function duplaDe({ a, b }) {
  const [um, dois] = [torneio.gente[a], torneio.gente[b]];
  return um.pc ? [dois, um] : [um, dois];
}

// As fases da esquerda para o meio e do meio para a direita, com a final no centro.
function desenharChave(vez) {
  const colunas = torneio.fases.slice(0, -1).flatMap((fase, i) => {
    const meio = fase.length / 2;
    return [{ lutas: fase.slice(0, meio), ordem: i, lado: 'esquerda' }, { lutas: fase.slice(meio), ordem: 20 - i, lado: 'direita' }];
  });
  colunas.push({ lutas: torneio.fases.at(-1), ordem: 10, lado: 'meio' });
  return colunas.sort((x, y) => x.ordem - y.ordem).map(({ lutas, lado }) => {
    const coluna = document.createElement('div');
    coluna.className = `chave__coluna chave__coluna--${lado}`;
    coluna.append(...lutas.map((estaLuta) => {
      const caixa = document.createElement('div');
      caixa.className = `chave__luta${estaLuta === vez ? ' chave__luta--agora' : ''}`;
      caixa.append(...[estaLuta.a, estaLuta.b].map((quem) => criarVaga(quem, estaLuta.venceu)));
      return caixa;
    }));
    return coluna;
  });
}

function criarVaga(quem, venceu) {
  const vaga = document.createElement('p');
  const inscrito = torneio.gente[quem];
  vaga.className = !inscrito ? 'vaga vaga--vazia' : venceu === NINGUEM ? 'vaga' : venceu === quem ? 'vaga vaga--passou' : 'vaga vaga--caiu';
  vaga.innerHTML = '<canvas width="96" height="96"></canvas><b></b><small></small>';
  vaga.querySelector('b').textContent = inscrito?.nome ?? '?';
  vaga.style.setProperty('--letras', String(inscrito?.nome.length ?? 1));
  if (!inscrito) return vaga;
  const ficha = PERSONAGENS[inscrito.indice];
  vaga.querySelector('small').textContent = inscrito.pc ? 'computador' : ficha.nome;
  desenharRetrato(vaga.querySelector('canvas'), ficha, inscrito.skin);
  return vaga;
}

function trocarLados() {
  const vez = lutaDeAgora();
  [vez.a, vez.b] = [vez.b, vez.a];
  abrirChave();
  $('chave-lados').focus();
}

/* ==================== luta ==================== */

function lutarNoTorneio() {
  const vez = lutaDeAgora();
  const [um, dois] = duplaDe(vez);
  entrarNoModo('torneio', dois.pc);
  ajudantes = { j1: um.amigo ?? '', j2: dois.amigo ?? '' };
  escolhas.j1.indice = um.indice;
  escolhas.j2.indice = dois.indice;
  roupas.j1[um.indice] = um.skin;
  roupas.j2[dois.indice] = dois.skin;
  cenario = lugarDaLuta(vez);
  comecarLuta();
}

/** @param {Lutador} lutador */
const inscritoDe = (lutador) => duplaDe(lutaDeAgora())[lutador.time - 1];

function anotarNaChave() {
  if (!luta.venceu) return 'Desempatar';
  const vez = lutaDeAgora();
  const venceu = torneio.gente.indexOf(duplaDe(vez)[luta.venceu - 1]);
  passarDeFase(vez, venceu);
  guardarTorneio();
  return lutaDeAgora() ? 'Ver a chave' : 'Ver o final';
}

function abrirFinalDoTorneio() {
  const campea = vencedorDoTorneio();
  const { a, b } = torneio.fases.at(-1)[0];
  const vice = torneio.gente[torneio.gente[a] === campea ? b : a];
  if (!campea.pc) conquistar('campeao');
  mostrarCampeao(campea.indice, campea.skin, `${campea.nome} venceu o torneio!`, `Com ${PERSONAGENS[campea.indice].nome} · Final contra ${vice.nome}`);
  torneio.fases = [];
  guardarTorneio();
}
