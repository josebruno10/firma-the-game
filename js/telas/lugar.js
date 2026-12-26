// A tela em que se escolhe o lugar da luta. Os botões do clima, embaixo, estão em preparo.js.

function criarLugares() {
  [...CENARIOS, { nome: 'Surpresa' }].forEach((cenario, i) => {
    const carta = document.createElement('button');
    carta.type = 'button';
    carta.className = 'lugar';
    carta.innerHTML = `<canvas width="256" height="144"></canvas><strong>${cenario.nome}</strong>`;
    const c = carta.querySelector('canvas').getContext('2d');
    if ('camadas' in cenario) {
      c.scale(0.25, 0.25);
      desenharCenario(c, cenario, 0, 0, false, TODA_A_TURMA);
    } else {
      // Surpresa: uma fatia de cada lugar, lado a lado
      const fatia = 256 / CENARIOS.length;
      CENARIOS.forEach((lugar, k) => {
        c.save();
        c.beginPath();
        c.rect(k * fatia, 0, fatia, 144);
        c.clip();
        c.translate((k + 0.5) * fatia - 128, 0);
        c.scale(0.25, 0.25);
        desenharCenario(c, lugar, 0, 0, false, TODA_A_TURMA);
        c.restore();
      });
      c.fillStyle = 'rgba(29, 16, 38, 0.6)';
      c.fillRect(0, 0, 256, 144);
      c.fillStyle = '#ffc13b';
      c.font = '110px "Jersey 25", sans-serif';
      c.textAlign = 'center';
      c.fillText('?', 128, 110);
    }
    carta.addEventListener('focus', () => marcarLugar(i));
    carta.addEventListener('click', () => { marcarLugar(i); confirmarLugar(); });
    $('lugares').append(carta);
  });
}

function mostrarDicaDoLugar() {
  if (noToque() && !temControle()) { $('dica-lugar').textContent = 'Ligue o que quiser e toque no lugar para lutar'; return; }
  $('dica-lugar').innerHTML = `${contraComputador ? '' : 'Qualquer um dos dois escolhe &nbsp; '}
    ${temControle() ? `<kbd>${nomeDoBotao(0)}</kbd> ou ` : ''}<kbd>Espaço</kbd> lutar &nbsp; ${comoVoltar()}`;
}

function abrirCenarios() {
  luta = null;
  $('aviso').textContent = '';
  tirarFoco();
  mostrarDicaDoLugar();
  mostrarPreparo();
  mostrarTela('cenario');
  marcarLugar(lugarEscolhido);
}

function marcarLugar(i) {
  lugarEscolhido = i;
  [...$('lugares').children].forEach((carta, k) => carta.classList.toggle('escolhido', k === i));
  if (CENARIOS[i]) cenario = CENARIOS[i];      // o lugar já aparece atrás da tela
}

function confirmarLugar() {
  tocar('confirmar');
  const sorteado = Math.floor(Math.random() * CENARIOS.length);
  cenario = CENARIOS[lugarEscolhido] ?? CENARIOS[sorteado];
  comecarLuta();
}

function moverNoCenario(comando) {
  if (andarNoPreparo(comando)) return;
  tocar('mover');
  marcarLugar(vizinho($('lugares'), lugarEscolhido, comando));
}
