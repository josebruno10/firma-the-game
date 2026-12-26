// Barras de vida e de especial, o relógio e os avisos embaixo delas (nome do golpe e combo).

function atualizarPlacar() {
  for (const lutador of luta.todos) {
    if (lutador.visita) continue;
    const { vida, barras, vidaPorBarra, lugar } = lutador;
    const escala = `scaleX(${barras === 0 ? 0 : (vida - (barras - 1) * vidaPorBarra) / vidaPorBarra})`;
    $(`vida${lugar}`).parentElement.dataset.barras = String(barras);
    $(`vida${lugar}`).style.transform = escala;
    $(`perda${lugar}`).style.transform = escala;
    $(`energia${lugar}`).style.transform = `scaleX(${lutador.energia / ENERGIA_CHEIA})`;
    $(`energia${lugar}`).parentElement.classList.toggle('cheia', lutador.especialPronto);
    if (quemE(lutador) === donoDoToque()) {
      $('toque').classList.toggle('cheia', lutador.especialPronto);
      $('toque').style.setProperty('--energia', `${lutador.energia / ENERGIA_CHEIA * 100}%`);
    }
  }
  $('tempo').textContent = String(Math.ceil(luta.tempo / 60));
}

// O nome do golpe próprio e do forte aparece quando eles acertam. O do especial já vem com a arte.
function mostrarNome(lutador, golpe) {
  if ((lutador.acao === 'atacar' || lutador.acao === 'forte') && golpe.nome !== SEM_NOME) escrever(lutador, golpe.nome);
}

// Aviso curto embaixo da vida de quem fez.
/** @param {Lutador} lutador */
function escrever(lutador, frase) {
  const i = lutador.time - 1;
  const texto = $(`golpe${i + 1}`);
  texto.textContent = frase;
  luta.nomes[i] = 75;
  if (!menosMovimento.matches) texto.animate([{ scale: 1.5 }, { scale: 1 }], { duration: 140, easing: 'ease-out' });
}

function apagarNomes() {
  luta.nomes.forEach((passos, i) => {
    if (passos > 0 && --luta.nomes[i] === 0) $(`golpe${i + 1}`).textContent = '';
  });
}

// "3 golpes!" embaixo da vida de quem está emendando.
function contarCombos() {
  luta.combos.forEach((combo, i) => {
    const alvo = doTime(2 - i).reduce((a, b) => (b.apanhou > a.apanhou ? b : a));      // quem mais apanhou no outro time
    if (alvo.apanhou >= 2 && alvo.apanhou !== combo.golpes) {
      combo.golpes = alvo.apanhou;
      combo.passos = 75;
      if (i === 0 && luta.conta) luta.conta.maiorCombo = Math.max(luta.conta.maiorCombo, combo.golpes);
      $(`combo${i + 1}`).textContent = `${combo.golpes} golpes!`;
    } else if (combo.passos > 0 && --combo.passos === 0) {
      combo.golpes = 0;
      $(`combo${i + 1}`).textContent = '';
    }
    if (alvo.apanhou === 0) combo.golpes = 0;
  });
}
