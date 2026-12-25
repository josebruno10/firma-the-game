// A foto da vitória: o que entra nela, mandar, copiar e salvar.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, foto, fim } = await abrirJogo({ site: true });

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
  window.nova = (a, b, c = 0, sa, sb) => {
    entrarNoModo('livre', true);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    if (sa != null) roupas.j1[a] = sa;
    if (sb != null) roupas.j2[b] = sb;
    cenario = CENARIOS[c];
    comecarLuta();
    acabarConversa();
    luta.computadores = [];
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.tempo = 4600;
    $('aviso').textContent = '';
  };
  window.cair = (quem) => {
    const l = luta[quem];
    l.barras = 0;
    l.vida = 0;
    l.usar?.('derrota');
  };
});
const guarda = async (nome) => {
  const b = await noJogo(
    () =>
      new Promise((s) => {
        const e = () =>
          foto?.arquivo
            ? foto.arquivo.arrayBuffer().then((b) => {
                let t = '';
                for (const x of new Uint8Array(b)) t += String.fromCharCode(x);
                s(btoa(t));
              })
            : setTimeout(e, 30);
        e();
      })
  );
  return (b.length * 3) / 4;
};
const lutas = [
  ['ze', 0, 2, 0, 1],
  ['vitor', 1, 0, 1, 1],
  ['prof', 8, 3, 4, 1],
  ['gabz', 6, 7, 3, 2],
  ['baiano', 3, 5, 5, 1],
  ['carol', 2, 4, 2, 1]
];
for (const [nome, a, b, c, ganha] of lutas) {
  await noJogo(
    (a, b, c) => {
      nova(a, b, c);
    },
    a,
    b,
    c
  );
  await dormir(250);
  await noJogo(
    (ganha1j2j1) => {
      luta[ganha1j2j1].barras = 0;
      luta[ganha1j2j1].vida = 0;
      acabarLuta();
      mostrarResultado();
    },
    ganha === 1 ? 'j2' : 'j1'
  );
  await dormir(120);
  conferir(nome + ' tem botao', !(await noJogo(() => $('fotografar').hidden)));
  await noJogo(() => {
    $('fotografar').click();
  });
  await dormir(150);
  conferir(nome + ' tela', (await noJogo(() => telaAtual())) === 'foto');
  const kb = Math.round((await guarda(nome)) / 1024);
  conferir(nome + ' tamanho', kb < 900, kb + ' KB');
  if (nome === 'ze' || nome === 'gabz') await foto(`foto_${nome}`);
  await noJogo(() => {
    voltar();
  });
  conferir(nome + ' volta', (await noJogo(() => telaAtual() + document.activeElement.id)) === 'fimfotografar');
}
await testar('sem foto no empate', () => {
  nova(0, 2);
  acabarLuta();
  mostrarResultado();
  return $('fotografar').hidden;
});
// sobrevivência
await noJogo(() => {
  entrarNoModo('sobrevivencia');
  escolhas.j1.indice = 0;
  comecarFila();
});
for (let i = 0; i < 5; i++) {
  await dormir(260);
  await noJogo(() => {
    luta.fase = 'lutando';
    luta.j2.barras = 0;
    luta.j2.vida = 0;
    acabarLuta();
    noModo('terminou')();
  });
}
await dormir(200);
await noJogo(() => {
  luta.j1.barras = 0;
  luta.j1.vida = 0;
  acabarLuta();
  noModo('terminou')();
  $('fotografar').click();
});
await dormir(150);
await guarda('fila');
conferir('fila título', (await noJogo(() => foto.titulo)) === 'Zé derrubou 5!', await noJogo(() => foto.titulo));
// dupla
await noJogo(() => {
  entrarNoModo('dupla');
  duplas.j1 = [
    { indice: 0, skin: 0 },
    { indice: 1, skin: 0 }
  ];
  duplas.j2 = [
    { indice: 2, skin: 0 },
    { indice: 7, skin: 0 }
  ];
  cenario = CENARIOS[1];
  comecarLuta();
  luta.fase = 'lutando';
});
await dormir(300);
await noJogo(() => {
  for (const l of doTime(2)) {
    l.barras = 0;
    l.vida = 0;
  }
  acabarLuta();
  mostrarResultado();
  $('fotografar').click();
});
await dormir(150);
await guarda('dupla');
conferir('dupla título', (await noJogo(() => foto.titulo)) === 'Zé e Vitor venceram!', await noJogo(() => foto.titulo));
// chefão
await noJogo(() => {
  entrarNoModo('chefao', false);
  escolhas.j1.indice = 5;
  escolhas.j2.indice = 6;
  cenario = CENARIOS[4];
  comecarLuta();
  luta.fase = 'lutando';
});
await dormir(300);
await noJogo(() => {
  luta.pc.barras = 0;
  luta.pc.vida = 0;
  acabarLuta();
  mostrarResultado();
  $('fotografar').click();
});
await dormir(150);
await guarda('chefao');
conferir(
  'chefão título',
  (await noJogo(() => foto.titulo)) === 'Aninha e Gabz derrubaram o chefão!',
  await noJogo(() => foto.titulo)
);
// campeão
await noJogo(() => {
  FINAIS.ze.frase = 'Resumo: já era.';
  subida = { quem: 0, etapa: 8, derrotas: 2, passos: 9000, degraus: [] };
  entrarNoModo('arcade');
  abrirFinal();
});
await dormir(500);
await foto('foto_campeao');
conferir(
  'frase do final',
  await noJogo(
    () => !$('legenda').hidden && $('legenda').offsetHeight > 0 && $('legenda-texto').textContent === 'Resumo: já era.'
  )
);
await noJogo(() => {
  $('campeao-foto').click();
});
await dormir(300);
await guarda('campeao');
await foto('foto_campeao');
await noJogo(() => {
  voltar();
});
await dormir(60);
conferir('volta para a festa', (await noJogo(() => telaAtual())) === 'campeao');
await testar('título do fotógrafo', async () => {
  $('campeao-foto').click();
  for (let i = 0; i < 40 && !foto.arquivo; i++) await new Promise((s) => setTimeout(s, 100));
  salvarFoto();
  return Boolean(lerPerfil().ganhas.foto);
});

await fim();
