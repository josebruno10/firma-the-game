// O que a pessoa liga na tela do lugar, antes de lutar: o clima (dá para combinar), os perigos e a melhor
// de três. Tudo começa desligado, e o que ela ligar fica guardado para as próximas lutas.
// Só vale nos modos em que ela escolhe o lugar: os outros dizem "cena: () => []" (modos.js).

/** @type {{ id: NomeDaCena, nome: string, dica: string }[]} */
const CENA = [
  { id: 'noite', nome: 'Noite', dica: 'Lua, estrelas e as luzes acesas. Combina com qualquer outro.' },
  { id: 'chuva', nome: 'Chuva', dica: 'Chove no lugar. Dentro das salas, só na janela e na goteira.' },
  { id: 'raios', nome: 'Raios', dica: 'Clarões e trovões de vez em quando.' },
  { id: 'neblina', nome: 'Neblina', dica: 'Uma névoa baixa passando devagar.' },
  { id: 'vento', nome: 'Vento', dica: 'Folhas e papéis voando. Com chuva, ela cai de lado.' },
  { id: 'perigos', nome: 'Perigos', dica: 'Cada lugar tem o seu, e ele pega os dois: pule, abaixe ou defenda.' },
  { id: 'tres', nome: 'Melhor de 3', dica: 'Ganha a luta quem vencer dois rounds.' }
];

/** O que está ligado agora. @type {Set<NomeDaCena>} */
const preparo = new Set(lerGuardado('firma-cena', /** @type {NomeDaCena[]} */ ([])).filter((id) => CENA.some((opcao) => opcao.id === id)));

function criarPreparo() {
  $('preparo').replaceChildren(...CENA.map(({ id, nome, dica }) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.dataset.cena = id;
    botao.textContent = nome;
    botao.title = dica;
    for (const gesto of ['focus', 'pointerenter']) botao.addEventListener(gesto, () => { $('dica-lugar').textContent = dica; });
    botao.addEventListener('click', (evento) => {
      if (!preparo.delete(id)) preparo.add(id);
      guardar('firma-cena', [...preparo]);
      tocar(preparo.has(id) ? 'confirmar' : 'mover');
      mostrarPreparo();
      $('dica-lugar').textContent = dica;
      if (evento.detail > 0) tirarFoco();       // foi o mouse ou o dedo: Espaço continua sendo "lutar"
    });
    return botao;
  }));
  $('preparo').addEventListener('pointerleave', mostrarDicaDoLugar);
}

function mostrarPreparo() {
  for (const botao of $('preparo').children) botao.setAttribute('aria-pressed', String(preparo.has(/** @type {any} */ (botao).dataset.cena)));
  const ligados = CENA.filter(({ id }) => preparo.has(id)).map(({ nome }) => nome);
  $('ligados').innerHTML = ligados.length ? `<b>Ligado:</b> ${ligados.join(' + ')}` : '<b>Nada ligado:</b> dia limpo, sem perigos, um round só';
}

// Os botões do preparo ficam embaixo das cartas: desce para chegar neles e sobe para voltar.
// Devolve true se o comando era para eles.
/** @param {string} comando */
function andarNoPreparo(comando) {
  const botoes = /** @type {HTMLElement[]} */ ([...$('preparo').children]);
  const i = botoes.indexOf(/** @type {HTMLElement} */ (document.activeElement));
  if (i < 0) {
    if (comando !== 'baixo' || vizinho($('lugares'), lugarEscolhido, 'baixo') !== lugarEscolhido) return false;
    tocar('mover');
    botoes[0].focus();
    return true;
  }
  if (comando === 'confirmar') botoes[i].click();
  else if (comando === 'cima') { tocar('mover'); tirarFoco(); mostrarDicaDoLugar(); }
  else if (comando !== 'baixo') { tocar('mover'); botoes[(i + (comando === 'direita' ? 1 : -1) + botoes.length) % botoes.length].focus(); }
  return true;
}
