// O que fica guardado no navegador e o que sai do jogo para o grupo.

/** @template T @param {string} nome @param {T} padrao o que vale quando não há nada guardado @returns {T} */
function lerGuardado(nome, padrao) {
  try {
    const guardado = JSON.parse(localStorage.getItem(nome));
    return guardado !== null && typeof guardado === typeof padrao ? guardado : padrao;
  } catch { return padrao; }
}

/** @param {string} nome */
function guardar(nome, valor) {
  try { localStorage.setItem(nome, JSON.stringify(valor)); } catch { /* sem memória no navegador */ }
}

const ENDERECO_DO_JOGO = NO_COMPUTADOR ? '' : location.origin + location.pathname;

// Abre o "compartilhar" do aparelho. Onde ele não existe, copia o texto e avisa no próprio botão.
/** @param {HTMLElement} botao @param {string} texto */
async function mandar(botao, texto) {
  texto = texto.trim();
  if (noToque() && navigator.share) {
    try { await navigator.share({ text: texto }); return; } catch (erro) { if (erro.name === 'AbortError') return; }
  }
  const nome = botao.dataset.nome ??= botao.textContent;
  try {
    await navigator.clipboard.writeText(texto);
    botao.textContent = 'Copiado! Cole no grupo';
  } catch { botao.textContent = 'Não consegui copiar'; }
  setTimeout(() => { botao.textContent = nome; }, 2500);
}
