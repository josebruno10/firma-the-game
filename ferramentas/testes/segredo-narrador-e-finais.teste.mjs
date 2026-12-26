// A roupa dourada, os toques de entrada, o narrador e os finais do arcade.
import { abrirJogo, dormir } from './base/jogo.mjs';

// Gravações de mentira, para o teste não depender de quem já gravou: aqui só o Gabz e o narrador têm voz, e o Zé tem a do final.
const VOZES = {
  gabz: ['escolha', 'entrada', 'entrada-ze'],
  ze: ['final'],
  narrador: ['preparar', 'lutem', 'lutem2', 'counter', 'nocaute', 'tempo', 'empate', 'chefao']
};

function apito(segundos = 0.6, hertz = 440, ritmo = 8000) {
  const som = Buffer.from(
    Array.from({ length: segundos * ritmo }, (_, i) => 128 + 90 * Math.sin((2 * Math.PI * hertz * i) / ritmo))
  );
  const cabecalho = Buffer.alloc(44);
  cabecalho.write('RIFF', 0);
  cabecalho.writeUInt32LE(36 + som.length, 4);
  cabecalho.write('WAVEfmt ', 8);
  cabecalho.writeUInt32LE(16, 16);
  cabecalho.writeUInt16LE(1, 20);
  cabecalho.writeUInt16LE(1, 22);
  cabecalho.writeUInt32LE(ritmo, 24);
  cabecalho.writeUInt32LE(ritmo, 28);
  cabecalho.writeUInt16LE(1, 32);
  cabecalho.writeUInt16LE(8, 34);
  cabecalho.write('data', 36);
  cabecalho.writeUInt32LE(som.length, 40);
  return Buffer.concat([cabecalho, som]);
}

const trocar = (caminho) => {
  if (caminho === 'js/som/vozes.js') return { tipo: 'text/javascript', dados: `const VOZES = ${JSON.stringify(VOZES)};` };
  if (caminho.startsWith('som/voz/')) return { tipo: 'audio/wav', dados: apito() };
  return undefined;
};

const { noJogo, testar, esperar, conferir, tecla, foto, recarregar, fim } = await abrirJogo({ trocar });

await noJogo(() => {
  localStorage.clear();
});
await testar('um toque para cada', () => PERSONAGENS.every((f) => TOQUES[f.pasta]));
await testar('duração e baixo iguais', () => {
  const r = Object.entries(TOQUES).map(([p, x]) => {
    const s = (n) => lerNotas(n).reduce((a, [, b]) => a + b, 0);
    return [p, s(x.notas), s(x.baixo), duracaoDoToque(p)];
  });
  return r.every(([, a, b, d]) => a === b && d > 0.85 && d <= 1.2) || r.filter(([, a, b, d]) => a !== b || d > 1.2 || d < 0.85);
});
await testar(
  'notas certas',
  () => Math.abs(emHertz('a4') - 440) < 0.01 && Math.abs(emHertz('c5') - 523.25) < 0.1 && Math.abs(emHertz('d#2') - 77.78) < 0.1
);
// volume de cada toque, desenhado fora do tempo
const vol = await noJogo(async () => {
  const antes = som.contexto;
  musica.ligada = false;              // senão ela tentaria tocar no som de mentira daqui
  pararMusica();
  const sb = window.somBloqueado;
  const o = {};
  const mede = async (f) => {
    const c = new OfflineAudioContext(1, 44100 * 1.6, 44100);
    som.contexto = c;
    f();
    const b = (await c.startRendering()).getChannelData(0);
    let p = 0;
    let s = 0;
    for (const x of b) {
      p = Math.max(p, Math.abs(x));
      s += x * x;
    }
    return [+p.toFixed(3), +Math.sqrt(s / b.length).toFixed(4)];
  };
  const pr = prepararSom;
  window.prepararSom = () => true;
  for (const p in TOQUES) o[p] = await mede(() => tocarEntrada(p));
  o.confirmar = await mede(() => EFEITOS.confirmar());
  o.lutem = await mede(() => EFEITOS.lutem());
  o.nocaute = await mede(() => EFEITOS.nocaute());
  window.prepararSom = pr;
  som.contexto = antes;
  musica.ligada = true;
  toqueNoAr = null;
  return o;
});
// estoura a partir de 1; o chiado do nocaute é sorteado e, em 150 medidas, foi de 0,46 a 0,71
conferir(
  'toques sem estourar',
  Object.values(vol).every(([pico]) => pico < 0.9),
  vol
);
// segredo pelo teclado
conferir('começa sem ouro', await noJogo(() => PERSONAGENS.every((f) => !f.skins.includes(DOURADA))));
for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft']) await tecla(k);
conferir('falta uma', await noJogo(() => !PERSONAGENS[0].skins.includes(DOURADA)));
await tecla('ArrowRight');
await testar(
  'achou',
  () =>
    PERSONAGENS.every((f) => f.skins.at(-1) === DOURADA) &&
    !$('medalha').hidden &&
    $('medalha-selo').textContent === 'Segredo!' &&
    Boolean(lerPerfil().ganhas.segredo)
);
await dormir(500);
await foto('segredo');
await testar(
  'acordado também',
  () =>
    PERSONAGENS.filter((f) => f.acordado).every((f) => f.acordado.skins.includes(DOURADA)) &&
    PERSONAGENS.every((f) => f.skins.filter((s) => s === DOURADA).length === 1)
);
await noJogo(() => {
  entrarNoModo('livre', true);
  abrirSelecao();
  PERSONAGENS.forEach((f, i) => {
    roupas.j1[i] = f.skins.length - 1;
    carregarSkin(f, f.skins.length - 1);
  });
  atualizarCartas();
});
await dormir(1500);
await foto('selecao');
await noJogo(() => {
  window.L = (a, b, c) => {
    entrarNoModo('livre', true);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    roupas.j1[a] = PERSONAGENS[a].skins.length - 1;
    cenario = CENARIOS[c];
    comecarLuta();
    acabarConversa();
  };
  L(0, 5, 3);
});
await dormir(1600);
await foto('luta');
await noJogo(() => {
  luta.j1.trocarDeModo();
});
await dormir(300);
await foto('chama');
// guarda depois de recarregar
await recarregar();
conferir('continua depois de recarregar', await noJogo(() => PERSONAGENS[0].skins.includes(DOURADA)));
await noJogo(() => {
  localStorage.removeItem('firma-segredo');
  localStorage.removeItem('firma-perfil');
});
await recarregar();
conferir('sem guardar, some', await noJogo(() => !PERSONAGENS[0].skins.includes(DOURADA)));
for (let i = 0; i < 7; i++) {
  await noJogo(() => {
    $('nome-do-jogo').click();
  });
  await dormir(60);
}
conferir('sete toques no nome', await noJogo(() => PERSONAGENS[0].skins.includes(DOURADA)));
// toque na escolha e na conversa
await noJogo(() => {
  window.ditos = [];
  window.tocados = [];
  {
    const a = tocarEntrada;
    window.tocarEntrada = (p, q) => {
      tocados.push(p);
      a(p, q);
    };
    const b = tocarVoz;
    window.tocarVoz = (q, fi, fa, o) => {
      if (o.length) ditos.push(fa + ':' + o[0]);
      b(q, fi, fa, o);
    };
  }
});
await noJogo(() => {
  entrarNoModo('livre', false);
  abrirSelecao();
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 6;
  confirmar('j1');
});
conferir('toque ao escolher', (await noJogo(() => tocados.join())) === 'ze', await noJogo(() => tocados.join()));
await noJogo(() => {
  confirmar('j2');
});
conferir(
  'gabz fala',
  (await noJogo(() => tocados.join() + '|' + ditos.join())) === 'ze|escolha:escolha',
  await noJogo(() => tocados.join() + '|' + ditos.join())
);
await noJogo(() => {
  tocados.length = ditos.length = 0;
  cenario = CENARIOS[0];
  comecarLuta();
});
await esperar(() => luta.fase !== 'conversa', 15000);
conferir(
  'na conversa só quem não gravou',
  (await noJogo(() => tocados.join() + '|' + ditos.filter((x) => x.startsWith('entrada')).join())) === 'ze|entrada:entrada-ze',
  await noJogo(() => tocados.join() + '|' + ditos.join())
);
// narrador
await esperar(() => luta.fase === 'lutando', 6000);
conferir(
  'narrador começa',
  (await noJogo(() => ditos.filter((x) => x.startsWith('narrador')).join())) === 'narrador:preparar,narrador:lutem2' ||
    (await noJogo(() => ditos.filter((x) => x.startsWith('narrador')).join())) === 'narrador:preparar,narrador:lutem',
  await noJogo(() => ditos.join())
);
await noJogo(() => {
  ditos.length = 0;
  luta.j2.barras = 0;
  luta.j2.vida = 0;
  acabarLuta();
});
conferir('nocaute', await noJogo(() => ditos.includes('narrador:nocaute')), await noJogo(() => ditos.join()));
await noJogo(() => {
  ditos.length = 0;
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  luta.j1.levarDano?.(0);
  luta.j2.vida -= 20;
  luta.tempo = 0;
  acabarLuta();
});
conferir('tempo', await noJogo(() => ditos.includes('narrador:tempo')), await noJogo(() => ditos.join()));
await noJogo(() => {
  ditos.length = 0;
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  acabarLuta();
});
conferir('empate', await noJogo(() => ditos.includes('narrador:empate')), await noJogo(() => ditos.join()));
await noJogo(() => {
  ditos.length = 0;
  entrarNoModo('chefao', false);
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 1;
  cenario = CENARIOS[4];
  comecarLuta();
  acabarConversa();
});
await dormir(300);
conferir('chefão', await noJogo(() => ditos.includes('narrador:chefao')), await noJogo(() => ditos.join()));
await noJogo(() => {
  ditos.length = 0;
  entrarNoModo('arcade');
  subida = { quem: 0, etapa: 8, derrotas: 2, passos: 9000, degraus: [] };
  abrirFinal();
});
conferir('voz do final', await noJogo(() => ditos.includes('final:final')), await noJogo(() => ditos.join()));
await noJogo(() => {
  irAoInicio();
  abrirMenu('perfil');
  abrirTitulos();
});
await dormir(300);
await foto('titulos');
conferir(
  'títulos cabem',
  await noJogo(() => {
    const p = palco.getBoundingClientRect();
    return [...document.querySelectorAll('.tela--titulos button')].every((b) => {
      const r = b.getBoundingClientRect();
      return r.top >= p.top && r.bottom <= p.bottom + 0.5 && b.scrollWidth <= b.clientWidth + 1;
    });
  })
);

await fim();
