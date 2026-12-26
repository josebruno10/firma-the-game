// Conversas entre dois lutadores, no estilo Injustice: antes da luta a câmera fecha em quem
// fala, e no fim cada um tem uma frase para aquele adversário.
//
// Todas as duplas estão aqui embaixo, na ordem da tela de seleção. Para achar uma, procure
// pelos nomes, como "Carol x Gabz" (Ctrl + F). Troque só os ??? pelas falas de vocês.
//
//   entre     = as pastas dos dois (a ordem não importa, nem quem é J1 ou J2)
//   entradas  = uma ou mais conversas; com mais de uma, o jogo sorteia
//               cada fala é [quem fala, 'o que diz'], e pode ter quantas quiser
//   vitoria   = o que cada um diz quando vence o outro
//   derrota   = o que cada um diz quando perde para o outro
//
// Se a frase tiver aspa simples, use aspas duplas em volta: "copo d'água".
// Apagar o bloco de uma dupla faz a luta dela começar direto, sem conversa.
//
// Vozes (opcional): grave em gravacoes/<pasta>/ com o nome do adversário no arquivo:
//   entrada-baiano, vitoria-baiano, derrota-baiano. Se a pessoa fala mais de uma vez nas
//   entradas, numere na ordem em que aparece aqui: entrada-baiano, entrada-baiano2...
/** @type {Confronto[]} */
const CONFRONTOS = [
  // ---------- Zé x Vitor
  {
    entre: ['ze', 'vitor'],
    entradas: [
      [
        ['ze', '???'],
        ['vitor', '???']
      ]
    ],
    vitoria: { ze: '???', vitor: 'Moggado' },
    derrota: { ze: '???', vitor: 'Uhhhhh, eu sou o Zé' }
  },
  // ---------- Zé x Carol
  {
    entre: ['ze', 'carol'],
    entradas: [
      [
        ['ze', '???'],
        ['carol', '???']
      ]
    ],
    vitoria: { ze: '???', carol: '???' },
    derrota: { ze: '???', carol: '???' }
  },
  // ---------- Zé x Baiano
  {
    entre: ['ze', 'baiano'],
    entradas: [
      [
        ['ze', '???'],
        ['baiano', '???']
      ]
    ],
    vitoria: { ze: '???', baiano: '???' },
    derrota: { ze: '???', baiano: '???' }
  },
  // ---------- Zé x Lucas
  {
    entre: ['ze', 'lucas'],
    entradas: [
      [
        ['ze', '???'],
        ['lucas', '???']
      ]
    ],
    vitoria: { ze: '???', lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy' },
    derrota: { ze: '???', lucas: 'huuuu huuuuu, awygabury, sparquiiii' }
  },
  // ---------- Zé x Ana
  {
    entre: ['ze', 'ana'],
    entradas: [
      [
        ['ze', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { ze: '???', ana: '???' },
    derrota: { ze: '???', ana: '???' }
  },
  // ---------- Zé x Gabz
  {
    entre: ['ze', 'gabz'],
    entradas: [
      [
        ['ze', '???'],
        ['gabz', 'Enxadrista... Hoje o checkmate é meu!']
      ]
    ],
    vitoria: { ze: '???', gabz: 'Falei que sabia mexer minhas peças melhor!' },
    derrota: { ze: '???', gabz: 'Eu vou escrever isso no meu caderno de poemas.' }
  },
  // ---------- Zé x Kevyn
  {
    entre: ['ze', 'kevyn'],
    entradas: [
      [
        ['ze', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { ze: '???', kevyn: '???' },
    derrota: { ze: '???', kevyn: '???' }
  },
  // ---------- Zé x Professor
  {
    entre: ['ze', 'professor'],
    entradas: [
      [
        ['ze', '???'],
        ['professor', 'SIX SEVEN? SIX SEVEN?! Você não está preparado para a verdadeira farmação de aura!']
      ]
    ],
    vitoria: { ze: '???', professor: 'SIIIIIX SEEEEEEVEN! A AURA FOI FARMADA!' },
    derrota: { ze: '???', professor: 'Six… seven… não… perdi minha aura…' }
  },
  // ---------- Vitor x Carol
  {
    entre: ['vitor', 'carol'],
    entradas: [
      [
        ['vitor', '???'],
        ['carol', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', carol: '???' },
    derrota: { vitor: 'Uhhhhh, eu sou a Carol', carol: '???' }
  },
  // ---------- Vitor x Baiano
  {
    entre: ['vitor', 'baiano'],
    entradas: [
      [
        ['vitor', '???'],
        ['baiano', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', baiano: '???' },
    derrota: { vitor: 'Uhhhhh, eu sou o Baiano', baiano: '???' }
  },
  // ---------- Vitor x Lucas
  {
    entre: ['vitor', 'lucas'],
    entradas: [
      [
        ['vitor', '???'],
        ['lucas', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy' },
    derrota: { vitor: 'Uhhhhh, eu sou o Lucas', lucas: 'huuuu huuuuu, awygabury, sparquiiii' }
  },
  // ---------- Vitor x Ana
  {
    entre: ['vitor', 'ana'],
    entradas: [
      [
        ['vitor', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', ana: '???' },
    derrota: { vitor: 'Uhhhhh, eu sou a Aninha', ana: '???' }
  },
  // ---------- Vitor x Gabz
  {
    entre: ['vitor', 'gabz'],
    entradas: [
      [
        ['vitor', '???'],
        ['gabz', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', gabz: 'Tipo, é... tipo, óbvio que eu ia vencer.' },
    derrota: { vitor: 'Uhhhhh, eu sou o Gabz', gabz: 'Ei, espera aí! Você não era meu casca de bala?' }
  },
  // ---------- Vitor x Kevyn
  {
    entre: ['vitor', 'kevyn'],
    entradas: [
      [
        ['vitor', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', kevyn: '???' },
    derrota: { vitor: 'Uhhhhh, eu sou o Kevyn', kevyn: '???' }
  },
  // ---------- Vitor x Professor
  {
    entre: ['vitor', 'professor'],
    entradas: [
      [
        ['vitor', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { vitor: 'Uhhhhh, eu sou o Professor', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Carol x Baiano
  {
    entre: ['carol', 'baiano'],
    entradas: [
      [
        ['carol', '???'],
        ['baiano', '???']
      ]
    ],
    vitoria: { carol: '???', baiano: '???' },
    derrota: { carol: '???', baiano: '???' }
  },
  // ---------- Carol x Lucas
  {
    entre: ['carol', 'lucas'],
    entradas: [
      [
        ['carol', '???'],
        ['lucas', '???']
      ]
    ],
    vitoria: { carol: '???', lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy' },
    derrota: { carol: '???', lucas: 'huuuu huuuuu, awygabury, sparquiiii' }
  },
  // ---------- Carol x Ana
  {
    entre: ['carol', 'ana'],
    entradas: [
      [
        ['carol', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { carol: '???', ana: '???' },
    derrota: { carol: '???', ana: '???' }
  },
  // ---------- Carol x Gabz
  {
    entre: ['carol', 'gabz'],
    entradas: [
      [
        ['carol', '???'],
        ['gabz', 'Carol, eu gosto muito de você, mas hoje não tem misericórdia.']
      ]
    ],
    vitoria: { carol: '???', gabz: 'Oh, que peninha! Mas já que de nota você entende, você foi nota dó!' },
    derrota: { carol: '???', gabz: 'Ai, pelo menos foi na porrada e não no mata-leão.' }
  },
  // ---------- Carol x Kevyn
  {
    entre: ['carol', 'kevyn'],
    entradas: [
      [
        ['carol', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { carol: '???', kevyn: '???' },
    derrota: { carol: '???', kevyn: '???' }
  },
  // ---------- Carol x Professor
  {
    entre: ['carol', 'professor'],
    entradas: [
      [
        ['carol', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { carol: '???', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { carol: '???', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Baiano x Lucas
  {
    entre: ['baiano', 'lucas'],
    entradas: [
      [
        ['baiano', '???'],
        ['lucas', '???']
      ]
    ],
    vitoria: { baiano: '???', lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy' },
    derrota: { baiano: '???', lucas: 'huuuu huuuuu, awygabury, sparquiiii' }
  },
  // ---------- Baiano x Ana
  {
    entre: ['baiano', 'ana'],
    entradas: [
      [
        ['baiano', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { baiano: '???', ana: '???' },
    derrota: { baiano: '???', ana: '???' }
  },
  // ---------- Baiano x Gabz
  {
    entre: ['baiano', 'gabz'],
    entradas: [
      [
        ['baiano', '???'],
        ['gabz', 'Tá, você veio lutar? Tá, eu vou te encher de porrada. Vamos logo, eu tô com preguiça. Preguiça é coisa de baiano.']
      ]
    ],
    vitoria: { baiano: '???', gabz: 'Itabuna? Tá mais pra... eita, minha bunda!' },
    derrota: { baiano: '???', gabz: 'Tá bom, tá bom. Talvez eu esteja, assim, cansado de lutar. Cadê a rede?' }
  },
  // ---------- Baiano x Kevyn
  {
    entre: ['baiano', 'kevyn'],
    entradas: [
      [
        ['baiano', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { baiano: '???', kevyn: '???' },
    derrota: { baiano: '???', kevyn: '???' }
  },
  // ---------- Baiano x Professor
  {
    entre: ['baiano', 'professor'],
    entradas: [
      [
        ['baiano', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { baiano: '???', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { baiano: '???', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Lucas x Ana
  {
    entre: ['lucas', 'ana'],
    entradas: [
      [
        ['lucas', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy', ana: '???' },
    derrota: { lucas: 'huuuu huuuuu, awygabury, sparquiiii', ana: '???' }
  },
  // ---------- Lucas x Gabz
  {
    entre: ['lucas', 'gabz'],
    entradas: [
      [
        ['lucas', '???'],
        ['gabz', 'Hoje o sítio vai pro show!']
      ]
    ],
    vitoria: { lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy', gabz: 'Pião todo esbofeteado, passou vergonha no campo de batalha.' },
    derrota: { lucas: 'huuuu huuuuu, awygabury, sparquiiii', gabz: 'Gabz descendo na 4x4... Welcome to the show!' }
  },
  // ---------- Lucas x Kevyn
  {
    entre: ['lucas', 'kevyn'],
    entradas: [
      [
        ['lucas', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy', kevyn: '???' },
    derrota: { lucas: 'huuuu huuuuu, awygabury, sparquiiii', kevyn: '???' }
  },
  // ---------- Lucas x Professor
  {
    entre: ['lucas', 'professor'],
    entradas: [
      [
        ['lucas', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { lucas: 'huuuu huuuuu, awygabury, sparquiiii', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Ana x Gabz
  {
    entre: ['ana', 'gabz'],
    entradas: [
      [
        ['ana', '???'],
        ['gabz', '???']
      ]
    ],
    vitoria: { ana: '???', gabz: 'Ai, foi mal, Ana. Foi uma grande competição, por mais que você não seja uma grande competidora.' },
    derrota: { ana: '???', gabz: 'Ai, eu acho que eu preferia os beijinhos.' }
  },
  // ---------- Ana x Kevyn
  {
    entre: ['ana', 'kevyn'],
    entradas: [
      [
        ['ana', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { ana: '???', kevyn: '???' },
    derrota: { ana: '???', kevyn: '???' }
  },
  // ---------- Ana x Professor
  {
    entre: ['ana', 'professor'],
    entradas: [
      [
        ['ana', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { ana: '???', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { ana: '???', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Gabz x Kevyn
  {
    entre: ['gabz', 'kevyn'],
    entradas: [
      [
        ['gabz', 'Eu poderia esperar sua intolerância à lactose te matar. Não, na porrada é mais rápido!'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { gabz: 'Yes! Um bolo bem chocolatudo, ao leite, depois dessa batalha.', kevyn: '???' },
    derrota: { gabz: 'Ai, meu estômago! Então é assim que você se sente?', kevyn: '???' }
  },
  // ---------- Gabz x Professor
  {
    entre: ['gabz', 'professor'],
    entradas: [
      [
        ['gabz', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { gabz: '???', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { gabz: '???', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },
  // ---------- Kevyn x Professor
  {
    entre: ['kevyn', 'professor'],
    entradas: [
      [
        ['kevyn', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { kevyn: '???', professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { kevyn: '???', professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  },

  // ==================== os dois com o mesmo lutador: um fala, depois o outro
  // ---------- Zé x Zé
  {
    entre: ['ze', 'ze'],
    entradas: [
      [
        ['ze', '???'],
        ['ze', '???']
      ]
    ],
    vitoria: { ze: '???' },
    derrota: { ze: '???' }
  },
  // ---------- Vitor x Vitor
  {
    entre: ['vitor', 'vitor'],
    entradas: [
      [
        ['vitor', '???'],
        ['vitor', '???']
      ]
    ],
    vitoria: { vitor: 'Moggado' },
    derrota: { vitor: 'Uhhhhh, eu sou o Vitor' }
  },
  // ---------- Carol x Carol
  {
    entre: ['carol', 'carol'],
    entradas: [
      [
        ['carol', '???'],
        ['carol', '???']
      ]
    ],
    vitoria: { carol: '???' },
    derrota: { carol: '???' }
  },
  // ---------- Baiano x Baiano
  {
    entre: ['baiano', 'baiano'],
    entradas: [
      [
        ['baiano', '???'],
        ['baiano', '???']
      ]
    ],
    vitoria: { baiano: '???' },
    derrota: { baiano: '???' }
  },
  // ---------- Lucas x Lucas
  {
    entre: ['lucas', 'lucas'],
    entradas: [
      [
        ['lucas', '???'],
        ['lucas', '???']
      ]
    ],
    vitoria: { lucas: 'mogadinho 67 42 Sigma farmando aura no passinho do saboor cowboy' },
    derrota: { lucas: 'huuuu huuuuu, awygabury, sparquiiii' }
  },
  // ---------- Ana x Ana
  {
    entre: ['ana', 'ana'],
    entradas: [
      [
        ['ana', '???'],
        ['ana', '???']
      ]
    ],
    vitoria: { ana: '???' },
    derrota: { ana: '???' }
  },
  // ---------- Gabz x Gabz
  {
    entre: ['gabz', 'gabz'],
    entradas: [
      [
        ['gabz', 'Tá, tem dois da gente. Vamos ver quem é o mais poeteiro daqui!'],
        ['gabz', '???']
      ]
    ],
    vitoria: { gabz: 'Seu filho da puta inútil! Eu venci! Eu sou o mais poeteiro!' },
    derrota: { gabz: 'Ai, alguns escritos não saem mesmo como o esperado.' }
  },
  // ---------- Kevyn x Kevyn
  {
    entre: ['kevyn', 'kevyn'],
    entradas: [
      [
        ['kevyn', '???'],
        ['kevyn', '???']
      ]
    ],
    vitoria: { kevyn: '???' },
    derrota: { kevyn: '???' }
  },
  // ---------- Professor x Professor
  {
    entre: ['professor', 'professor'],
    entradas: [
      [
        ['professor', '???'],
        ['professor', '???']
      ]
    ],
    vitoria: { professor: 'Pessoal, eu sou o coração mais mole do Instituto Federal…' },
    derrota: { professor: 'FlutterFlow mais atrapalha do que ajuda.' }
  }
];

// O final do arcade: a festa de quem zerou a Firma, com a frase da pessoa embaixo.
//   frase = troque os ??? pelo que a pessoa quer dizer. Com voz, grave em gravacoes/<pasta>/final
//   lugar = (opcional) onde é a festa: a pasta do cenário em img/cenarios/. Sem ele, é no letreiro
/** @type {Record<string, { frase: string, lugar?: string }>} */
const FINAIS = {
  ze: { frase: '???' },
  vitor: { frase: '???' },
  carol: { frase: '???' },
  baiano: { frase: '???' },
  lucas: { frase: '???' },
  ana: { frase: '???' },
  gabz: { frase: '???' },
  kevyn: { frase: '???' },
  professor: { frase: '???' }
};

/**
 * @param {Ficha} a
 * @param {Ficha} b
 */
const confrontoDe = (a, b) => CONFRONTOS.find(({ entre: [um, outro] }) =>
  (um === a.pasta && outro === b.pasta) || (um === b.pasta && outro === a.pasta));

// Sorteia uma conversa e diz qual gravação é a de cada fala.
/** @returns {{ pasta: string, texto: string, arquivo: string }[]} */
function sortearConversa(a, b) {
  const entradas = confrontoDe(a, b)?.entradas ?? [];
  if (entradas.length === 0) return [];
  const contagem = {};
  const conversas = entradas.map((falas) => falas.map(([pasta, texto]) => {
    contagem[pasta] = (contagem[pasta] ?? 0) + 1;
    const rival = pasta === a.pasta ? b.pasta : a.pasta;
    return { pasta, texto, arquivo: `entrada-${rival}${contagem[pasta] > 1 ? contagem[pasta] : ''}` };
  }));
  return conversas[Math.floor(Math.random() * conversas.length)];
}
