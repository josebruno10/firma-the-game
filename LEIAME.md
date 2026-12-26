# FIRMA, THE GAME

Jogo de luta em HTML, CSS e JavaScript puro, sem bibliotecas.
Abra o `index.html` no navegador ou use o Live Server.

| | Jogador 1 | Jogador 2 | Controle (Xbox) |
|---|---|---|---|
| Andar | A / D | ← / → | analógico ou direcional |
| Pular / abaixar | W / S | ↑ / ↓ | para cima / para baixo |
| Soco | F | K | X |
| Chute (abaixado: rasteira; no ar: voadora) | G | L | A |
| Golpe próprio | H | Ç | Y |
| Golpe forte | R | I | B |
| Especial | T | O | RT |
| Defender (segurar) | Espaço | Enter | RB |
| Esquivar | Y | P | LT |
| Agarrar | V | J | LB |
| Provocar | B | U | Back |
| Chamar o amigo (em dupla, trocar) | C | , | apertar o analógico |
| Pausar | Esc | Esc | Start |

Nos menus: direções para escolher, Espaço, Enter ou A para confirmar, Esc ou B para voltar.
O botão **Início**, no canto dos menus e na pausa, vai direto para a tela inicial (atalho: Home, ou Back no controle).
Na escolha do lutador, a tecla do soco (F, K ou X no controle) troca a skin.
As teclas da tabela são as de fábrica. Cada pessoa muda as dela em **Opções**, **Trocar as teclas**:
vale para o teclado e para o controle. Nos menus, as de fábrica continuam funcionando.

- O soco passa por cima de quem está abaixado. O pulo escapa da rasteira.
- Cada lutador tem duas barras de vida no mesmo round. O golpe que acaba com a primeira para
  ali, e quem perdeu a barra fica protegido por um instante.
- A defesa segura tudo, menos o golpe forte, que quebra ela e deixa tonto. Do especial passa um pouco.
- Contra-ataque: logo depois de defender, soco, chute ou golpe próprio saem na hora e ganham
  de quem continuar batendo.
- A esquiva só desvia no começo, então precisa ser na hora do golpe. Quem acerta o tempo pode
  dar um counter, que bate 1,5 vez mais forte. Esquivar à toa deixa a pessoa aberta.
- Voadora: soco ou chute no ar. Vale até os pés tocarem o chão, uma por pulo, e quem acerta caindo
  pode emendar um combo.
- Agarrão: passa pela defesa, mas só pega de bem perto e no chão. Pular, esquivar ou bater primeiro
  ganha dele, e quem erra fica parado. Quem foi agarrado escapa se apertar agarrar logo em seguida.
  Segurando para trás, quem agarrou joga o outro para as costas.
- Provocar: a pose dura quase um segundo. Se ninguém interromper, a barra verde enche um pouco.
- Amigo: uma vez por luta. Depois dos lutadores, a pessoa escolhe quem vem, ou deixa na Surpresa. Se
  o escolhido for o adversário, vem outro. No desafio do dia, o amigo é o mesmo para todo mundo.
  Ele cai perto do outro, dá o golpe forte dele e vai embora. Ninguém acerta o amigo, mas dá para
  fugir dele. O rosto embaixo da vida mostra quem pode vir; no celular, é só tocar nele.
- A barra verde enche ao bater, apanhar e defender. Cheia, libera o especial.
- Combo: quando um golpe acerta, dá para emendar o próximo sem esperar. A ordem é até
  3 entre soco, chute e golpe próprio, depois o forte, depois o especial. Cada golpe
  seguido tira menos vida.
- Controle: ligue e aperte um botão. Com um controle e um teclado em 2 jogadores, o
  teclado inteiro fica com o outro jogador. Contra o computador, tudo controla o J1.
- Celular: jogue deitado. O direcional e os botões aparecem na tela quando alguém toca nela
  e somem quando alguém usa um teclado ou controle. Soco, chute, próprio e forte ficam nos mesmos
  lugares do controle, e vale o botão mais perto do dedo. O do especial enche junto com a barra, e
  o do golpe próprio muda de desenho com o lutador.
  Na escolha, o primeiro toque marca o lutador e o segundo confirma. Para 2 jogadores no
  celular, ligue um controle. Em **Opções**, **Botões da tela**, dá para arrastar cada botão para
  outro lugar e mudar o tamanho de todos.
- Contra o computador, você escolhe o seu lutador e depois o adversário. O cursor já começa
  em alguém sorteado: é só confirmar ou trocar.
- Contra o computador há quatro dificuldades: Fácil, Normal, Difícil e Insano. A vida e o
  dano são iguais em todas, muda só o jeito de lutar. No fim da luta dá para trocar.
  Do Normal para cima, o computador percebe quem só repete o mesmo golpe.

- Finalização: depois do nocaute aparece **Finalize!**. Quem ganhou aperta um golpe e escolhe o fim do outro:
  soco (vira estrela no céu), chute (sai quicando como bola), golpe próprio (carimbo de reprovado), forte (enche
  como balão) ou especial (vira galinha). É só brincadeira: não muda o resultado.
- Replay: o golpe final passa de novo, de perto e em câmera lenta. Um golpe pula, e o botão **Rever o replay**, no resultado, mostra outra vez. Dá para desligar em **Opções**.

## Escolher como vai ser a luta

Na tela do lugar, embaixo dos cenários, ficam sete botões. Todos começam desligados, dá para juntar quantos
quiser, e a escolha fica guardada.

- **Noite, Chuva, Raios, Neblina e Vento** mudam só o visual e o som. Em lugar coberto, a chuva cai lá fora.
- **Perigos**: cada lugar tem o seu, como a bola na Quadra, o cachorro no Pátio e o livro que cai na Biblioteca.
  Um aviso aparece um segundo antes. Pega os dois, dá para defender ou escapar, e nunca nocauteia.
- **Melhor de três**: ganha quem vencer dois rounds. Empate repete o round.

Valem na luta contra o computador, em 2 jogadores, na luta em dupla, nos modos malucos e, menos a melhor de
três, no treino livre. Os modos com
recorde ou regra própria (arcade, sobrevivência, desafio do dia, torneio e chefão) não usam.

**Luta rápida**, na tela inicial, repete a última luta comum: os mesmos larpers, roupas, amigos e lugar. Sem
nenhuma guardada, ela sorteia.

## Modos

Ficam no botão **Modos**, na tela inicial.

- **Arcade**: oito lutas, uma contra cada um dos outros, em ordem e lugares sorteados. A última é
  contra o chefão: o Professor, na sala de aula e já na Forma Suprema. Quem joga com ele
  enfrenta o Zé de espada acesa. Começa no Fácil e termina no Insano. Quem perde tenta a mesma luta
  de novo, e pode trocar de amigo antes. No fim aparecem o tempo de luta e as derrotas.
- **Sobrevivência**: uma vida só e uma fila de larpers, cada um com uma barra. A vida que sobrou vai
  para a luta seguinte, com um pouco de volta a cada vitória. A cada dois, o computador sobe um nível.
- **Desafio do dia**: a data decide o lutador, o adversário, o lugar, a regra e até a sorte do
  computador, então é igual para todo mundo. Ganha quem vencer mais rápido, e um botão manda o tempo
  no grupo.
- **Torneio**: de 1 a 8 pessoas no mesmo aparelho, com nome (opcional) e chave de 4 ou 8. As vagas que
  sobram ficam com o computador. Fechar a página no meio não acaba com ele. No celular sem controle
  só dá para uma pessoa.
- **Luta em dupla**: cada lado leva dois larpers, com uma barra de vida cada, e troca no meio da luta com
  o comando do amigo. Quem descansa recupera um pouco. Quando um cai, o outro entra.
- **Dois contra o chefão**: duas pessoas, ou uma com o computador de parceiro, contra o Professor na Forma
  Suprema, com três barras. Se ele for escolhido, o chefão é o Zé de espada acesa.
- **Modos malucos**: gravidade de lua, dobro de velocidade, só especial, um golpe e acabou, cabeção. Dá para
  ligar vários juntos.

Os recordes ficam guardados no navegador de cada um.

## Treino

- **Tutorial**: pede para escolher um lutador e ensina contra um boneco. Na primeira vez vêm os comandos
  básicos. Depois, só os golpes e o segundo modo de quem foi escolhido.
- **Missões de combo**: oito sequências para cada lutador, da mais fácil para a mais longa. O que já foi feito
  continua marcado.
- **Treino livre**: sem tempo e sem nocaute, com o dano e o combo na tela. No menu de pausa dá para
  escolher o que o boneco faz (parado, defendendo, esquivando, atacando, lutando...), deixar a barra
  sempre cheia e ver a área que cada golpe acerta.

## Perfil

- **Personalizar**: monta o visual de cada larper, com uma das roupas prontas ou com qualquer cor de camisa e
  de calça, mais boné, óculos escuros, corrente e mochila. Ele vira a skin **Sua**, que já vem escolhida e fica
  guardada no aparelho. As cores livres só existem no site, não na pasta aberta direto no navegador. A arte
  grande do especial acompanha as cores, mas não os acessórios.
- **Títulos**: ganhos por conquistas, como vencer sem apanhar ou derrubar alguém com a rasteira. O título
  escolhido aparece embaixo do nome, na luta. Só contam as lutas contra o computador, porque com duas
  pessoas não dá para saber de quem é cada uma.
- **Seus números**: quem você mais usa, quem mais ganha de você, o golpe preferido e o tempo de luta.

## Coisas da Firma

- **Lugares**: oito cenários, desenhados a partir de fotos do campus e da cidade. No laboratório, os
  computadores travam quando alguém apanha. No ponto, o abrigo e o ônibus são os de Três Lagoas, e de
  tempos em tempos o ônibus passa atrás da luta.
- **Torcida**: quem não está lutando assiste no fundo do cenário e comemora a cada golpe. Na chuva, onde não
  tem telhado, cada pessoa abre o guarda-chuva dela, e com vento ele vira do avesso de vez em quando.
- **Foto da vitória**: no fim da luta e na festa do campeão, o botão **Foto** monta a imagem com quem
  ganhou, quem perdeu e a frase do vencedor. No celular ela vai direto para o grupo; no computador, dá
  para copiar ou salvar. Só existe no site, não na pasta aberta direto no navegador.
- **Música**: de 8 bits, uma para o menu, uma para cada lugar e uma para o chefão. Acelera nos últimos 20
  segundos e abaixa quando alguém fala. As notas estão em `js/som/musica.js`, e ela desliga em **Opções**.
- **Volume**: música, efeitos e vozes, cada um com o seu, em **Opções** ou na pausa.
- **Dicas**: aparecem no resultado, na escada do arcade e na chave do torneio. Quem perdeu pode receber uma sobre quem ganhou.
- **Toque de entrada**: cada pessoa tem uma musiquinha de 8 bits, que toca ao ser escolhida e antes da
  luta. As notas estão em `js/som/toques.js`. Quem gravou a voz entra com ela.
- **Final do arcade**: quem zera aparece de coroa com a turma e a frase dele, escrita em `FINAIS`, no fim
  de `js/lutadores/falas.js`. Lá também dá para escolher o lugar da festa.
- **Narrador**: a voz de um de vocês dizendo "Lutem!", "Counter!" e "Nocaute!". Veja em
  [Colocar as vozes](#colocar-as-vozes).
- **Segredo**: tem um escondido na tela inicial.

## Instalar no celular ou no computador

No site, o botão **Instalar o jogo**, na tela inicial, coloca o ícone na tela do aparelho. O jogo
abre em tela cheia e deitado, sem a barra do navegador. Quando o navegador não oferece a
instalação sozinho, como no iPhone, o botão mostra o caminho pelo menu dele.

- Na primeira vez que abre pelo ícone, o jogo guarda tudo no aparelho. A tela inicial mostra a
  porcentagem e depois **Pronto**. Daí em diante ele abre sem internet. Se a internet cair no
  meio, ele continua de onde parou.
- Quem instalou se atualiza sozinho. Publicou na `main`? Ao abrir com internet, ou ao voltar para a
  tela inicial, o jogo baixa só o que mudou e troca para a versão nova. No meio da luta ele espera.
- O código (`.js` e `.css`) é sempre conferido. As imagens e os sons são comparados pela lista
  `arquivos.json`, que os geradores e o `preparar_vozes.py` já atualizam. Trocou, criou ou apagou
  uma imagem ou um som sem passar por eles? Rode `python3 ferramentas/listar_arquivos.py`. Sem
  isso, quem instalou continua vendo a imagem antiga.
- Só funciona pelo site. Abrindo o `index.html` direto da pasta, o botão não aparece.

## Como o código é organizado

O jogo é feito de arquivos pequenos, cada um com um assunto, em pastas:

| Pasta | O que tem |
|---|---|
| `js/luta/` | as regras da luta, o computador e o desenho dela |
| `js/lutadores/` | as fichas, os golpes, as falas e o que é só de alguém |
| `js/cenario/` | lugares, clima, perigos e torcida |
| `js/som/` | efeitos, vozes e músicas |
| `js/controles/` | teclado, controle de videogame e celular |
| `js/modos/` | um arquivo para cada modo de jogo |
| `js/telas/` | um arquivo para cada tela dos menus |
| `js/base/` | o começo de tudo: a página, o que fica guardado e a instalação |
| `css/` | as cores e o tamanho das coisas, na mesma divisão das telas |
| `img/`, `som/`, `fontes/` | desenhos, gravações e a letra do jogo |
| `ferramentas/` | os programas em Python que desenham as imagens, e os testes |

### Por onde começar a estudar

Leia nesta ordem. O começo de cada arquivo diz para que ele serve.

1. `index.html`: as telas e a lista dos arquivos.
2. `js/base/pagina.js` e `js/base/abrir.js`: o jogo abre e começa a andar.
3. `js/luta/passo.js`: tudo o que acontece em 1/60 de segundo. Cada função que ele chama leva a outro arquivo.
4. `js/luta/lutador-estado.js` e `js/luta/lutador.js`: o que é um lutador e como ele se mexe.
5. `js/luta/acerto.js`: o que acontece quando um golpe encosta.
6. `js/lutadores/personagens.js` e `js/lutadores/habilidades.js`: as fichas e os números. Mude um e veja no jogo.
7. `js/luta/desenho.js`: como tudo isso aparece na tela.

Os arquivos não usam `import`: todos enxergam as funções uns dos outros, e por isso dois não podem
criar o mesmo nome. É assim para o jogo abrir também com dois cliques, sem servidor. Para achar onde uma
função foi criada, no VS Code, segure Ctrl e clique no nome dela.

## Onde mexer

**A luta** (`js/luta/`)

| Arquivo | O que tem |
|---|---|
| `medidas.js` | os números da vida, da defesa, da esquiva, do counter e do combo |
| `lutador-estado.js` | o que cada lutador guarda: vida, posição, tempos |
| `lutador-combate.js` | a área dos golpes, quando encostam e o que muda em quem apanha |
| `lutador.js` | andar, pular, esquivar, atacar, emendar e animar |
| `lutador-desenho.js` | desenho do lutador e dos efeitos por cima dele |
| `turma.js` | quem está na luta, de que time é e quem é o rival de quem |
| `computador.js` | decisões do computador e os números de cada dificuldade |
| `agarrao.js` | agarrão: quem pega, como escapa e para onde joga |
| `amigo.js` | o amigo que ajuda: quem vem, como chega e como sai, e o rosto no placar |
| `comecar.js` | monta uma luta nova e explica tudo o que ela guarda |
| `conversa.js` | a conversa antes da luta |
| `passo.js` | **comece por aqui**: um passo da luta, na ordem em que tudo acontece |
| `posicao.js` | ninguém atravessa ninguém, e a câmera acompanha |
| `momentos.js` | o que acontece quando um golpe começa, sai ou segura o outro |
| `acerto.js` | o golpe encostou: dano, pausa, tremor, avisos e sons |
| `efeitos.js` | faíscas, fumaça, sangue e tela escura |
| `entrada.js` | a arte grande do especial |
| `placar.js` | barras, relógio e avisos |
| `desenho.js` | desenha a luta inteira, de trás para a frente |
| `desenho-golpes.js` | projéteis, flecha, sono e tontura |
| `fim.js` | quem ganhou e o que vem depois |
| `serie.js` | melhor de três: os rounds e os quadradinhos do placar |
| `finalizacao.js` | as finalizações cômicas |
| `replay.js` | o replay do golpe final |

**Os lutadores** (`js/lutadores/`)

| Arquivo | O que tem |
|---|---|
| `habilidades.js` | cardápio de golpes e talentos, com os números de cada um |
| `personagens.js` | ficha de cada lutador: golpes escolhidos, talento, quadros e skins |
| `imagens.js` | carrega as imagens de cada lutador e de cada roupa |
| `falas.js` | as conversas de cada dupla e as frases do fim |
| `encaixes.js` | onde cada acessório e cada cabeça ficam em cada quadro; feito por `ferramentas/gerar_acessorios.py`, não mexa à mão |
| `visual.js` | a skin "Sua": as cores prontas, a troca de cores e os acessórios por cima do desenho |
| `petalas.js` | pétalas que caem no chão e o que elas fazem quando ele enche |
| `janelas.js` | janelas de terminal que abrem em cima de um lutador |
| `vitor-caixas.js` | o flex e os quadrados do Vitor |
| `vitor-css.js` | o Mr. Css e a div centralizada |
| `vitor-setas.js` | as setas da comemoração do Vitor |
| `professor.js` | ondas, raio e SIX SEVEN do Professor |
| `professor-bugs.js` | a tela cheia de bugs |
| `professor-forma.js` | a Forma Suprema e os corações |
| `lucas.js` | os 666, o sumiço, a doença do césio e o modo gigachad do Lucas |

**O lugar** (`js/cenario/`)

| Arquivo | O que tem |
|---|---|
| `cenarios.js` | lista de lugares da luta |
| `clima.js` | noite, chuva, raios, neblina e vento por cima do cenário |
| `perigos.js` | o perigo de cada lugar: desenho, caminho e quanto machuca |
| `torcida.js` | a turma que não está lutando, assistindo no fundo; o lugar de cada um fica em `turma`, em `js/cenario/cenarios.js`, e as imagens vêm de `ferramentas/gerar_torcida.py` |

**O som** (`js/som/`)

| Arquivo | O que tem |
|---|---|
| `vozes.js` | quais gravações existem; feito por `ferramentas/preparar_vozes.py`, não mexa à mão |
| `som.js` | efeitos sonoros, vozes e narrador |
| `toques.js` | a musiquinha de entrada de cada pessoa |
| `musica.js` | as músicas de 8 bits, escritas em notas |

**Teclado, controle e celular** (`js/controles/`)

| Arquivo | O que tem |
|---|---|
| `controle.js` | controles de videogame: botões, menus e vibração |
| `teclas.js` | teclas de cada jogador, tabela de comandos e a troca de teclas |
| `teclado.js` | o que cada tecla faz em cada tela |
| `ajuste.js` | celular: arrastar os botões da tela e mudar o tamanho deles |
| `toque.js` | celular: direcional, botões na tela, tela cheia e aviso para deitar |

**Os modos de jogo** (`js/modos/`)

| Arquivo | O que tem |
|---|---|
| `modos.js` | lista dos modos de jogo e o que cada um pode mudar |
| `regras.js` | as regras malucas e o que cada uma muda |
| `tutorial-passos.js` | os passos do tutorial de cada lutador |
| `tutorial.js` | conduz o tutorial e o painel dele |
| `treino.js` | treino livre: o que o boneco faz, dano e combo na tela |
| `missoes.js` | missões de combo: as sequências de cada lutador |
| `arcade.js` | modo arcade: ordem das lutas, chefão, recorde e tela final |
| `sobrevivencia.js` | modo sobrevivência: a fila, a vida que sobra e o recorde |
| `desafio.js` | desafio do dia: o que a data sorteia, o tempo e o texto para o grupo |
| `torneio.js` | torneio: inscrição, chave e quem passa de fase |
| `dupla.js` | luta em dupla: escolha dos dois, troca e quem descansa |
| `chefao.js` | dois contra o chefão |
| `rapida.js` | a luta rápida e a última luta guardada |
| `cabecao.js` | o modo Cabeção |

**As telas** (`js/telas/`)

| Arquivo | O que tem |
|---|---|
| `navegacao.js` | qual tela aparece, voltar, Início e pausa |
| `dificuldade.js` | a escolha da dificuldade |
| `selecao.js` | a escolha do larper e da roupa |
| `lugar.js` | a escolha do lugar |
| `preparo.js` | os botões da tela do lugar: clima, perigos e melhor de três |
| `resultado.js` | a tela do fim da luta |
| `ajuda.js` | a tela de comandos |
| `menus.js` | telas que são uma lista de opções: Modos, Treino, Perfil e Opções |
| `retratos.js` | rosto de um lutador em um quadradinho |
| `perfil.js` | títulos, conquistas e os números de cada pessoa |
| `personalizar.js` | a tela Personalizar |
| `foto.js` | a foto da vitória: o que aparece nela, e mandar, copiar ou salvar |
| `dicas.js` | as dicas entre uma luta e outra |
| `segredos.js` | o segredo da tela inicial |
| `volume.js` | a tela Volume |
| `botoes.js` | o que cada botão da página faz |

**A base** (`js/base/`)

| Arquivo | O que tem |
|---|---|
| `pagina.js` | os elementos da página e a luta de agora |
| `guardar.js` | recordes guardados no navegador e o "Mandar no grupo" |
| `sorteio.js` | o acaso da luta, que pode se repetir igual (desafio do dia) |
| `abrir.js` | abre o jogo e faz ele andar 60 vezes por segundo |
| `instalar.js` | botão de instalar, cópia no aparelho e atualização de quem instalou |

**O visual das telas** (`css/`)

| Arquivo | O que tem |
|---|---|
| `base.css` | cores, botões e o que vale para todas as telas |
| `menus.css` | instalar, dificuldade, volume, perfil, foto e torneio |
| `selecao.css` | escolha do larper, do lugar e do amigo |
| `arcade.css` | o arcade |
| `luta.css` | placar, falas e a arte do especial |
| `treino.css` | tutorial, treino livre e comandos |
| `celular.css` | botões na tela e o que muda no celular |

**O resto**

| Arquivo | O que tem |
|---|---|
| `index.html` | telas do jogo e a lista dos arquivos que ele abre |
| `sw.js` | entrega a cópia guardada, para o jogo abrir sem internet |
| `manifest.webmanifest` | nome, ícone e jeito de abrir do jogo instalado |
| `arquivos.json` | lista das imagens e dos sons que o jogo instalado guarda |
| `js/tipos.d.ts` e `jsconfig.json` | checagem de tipos no VS Code |
| `ferramentas/gerar_alunos.py` | desenha os personagens |
| `ferramentas/alunos/` | o desenho deles: `turma.py` diz quem é quem, e cada pessoa tem um arquivo com os golpes dela |
| `ferramentas/gerar_artes.py` | desenha as artes provisórias do especial |
| `ferramentas/artes/` | o desenho delas, também com um arquivo por pessoa |
| `ferramentas/gerar_acessorios.py` | desenha os acessórios e recorta as cabeças, quadro por quadro |
| `ferramentas/gerar_cenarios.py` | desenha os cenários em camadas |
| `ferramentas/cenarios/` | o desenho deles, um arquivo por lugar |
| `ferramentas/gerar_kit.py` | gera o kit de base para quem vai desenhar |
| `ferramentas/preparar_vozes.py` | trata as gravações e coloca no jogo |
| `ferramentas/listar_arquivos.py` | atualiza o `arquivos.json` |
| `ferramentas/gerar_icone.py` | desenha o ícone do jogo instalado |
| `ferramentas/gerar_botoes.py` | desenha os botões da tela do celular, em `img/toque/` |
| `ferramentas/testes/` | os testes do jogo; veja em [Testar](#testar) |

Criou um `.js`? Coloque o nome dele em `ARQUIVOS`, no começo do `index.html`. É essa lista que
abre o jogo, em ordem. No site, um arquivo que falha é pedido de novo até cinco vezes, e se
ainda assim ele não vier aparece o botão **Tentar de novo**. Criou, trocou ou apagou uma imagem ou
um som à mão? Rode `python3 ferramentas/listar_arquivos.py`.

## Criar um modo de jogo

Cada modo tem o arquivo dele e se apresenta com `MODOS.nome = { ... }`. Lá só entra o que ele faz
de diferente da luta comum: quem escolhe o lutador, o que aparece antes do "Lutem!", o que muda
na luta que começou e o que vem depois dela. A lista do que dá para mudar está em `js/modos/modos.js`,
e o `js/modos/arcade.js` serve de exemplo.

## Criar um lutador

1. Crie `img/<nome>/` com `parado.png`, `correr.png`, `pular.png`, `cair.png`,
   `abaixar.png`, `soco.png`, `chute.png`, `rasteira.png`, `voadora.png`, `agarrar.png`, `provocar.png`,
   `atacar.png`, `forte.png`, `especial.png`, `defender.png`, `dano.png` e `derrota.png`. Os quadros têm 256 x 160 e ficam lado a lado.
   O meio do corpo fica em x = 100 e o chão em y = 150.
2. Copie uma ficha em `js/lutadores/personagens.js` e ajuste a pasta, o talento e os três golpes.
   Os tipos estão em `js/lutadores/habilidades.js`, por exemplo `{ ...FORTES.gancho, nome: 'Gancho' }`.
   Se alguma imagem de golpe ou de defesa ainda não existir, tire a ação de `acoes`:
   o jogo usa outra no lugar.
3. Escreva os passos dele no tutorial, em `TREINOS`, no arquivo `js/modos/tutorial.js`. Quem não está
   na lista usa os textos de `TREINO_COMUM`. Os combos dele vão em `MISSOES`, em `js/modos/missoes.js`:
   `node ferramentas/testes/combos.mjs <pasta>` mostra quais sequências entram mesmo.
4. Opcional: a arte grande do especial. Salve um PNG de 1024 x 576, fundo transparente e
   olhando para a direita, em `img/<nome>/arte.png`, e coloque `arte: 'arte.png'` na ficha.
   `cor` é a cor da faixa. Sem arte, o jogo amplia o boneco em pixel.
5. Para ele entrar no resto do jogo: o toque de entrada em `TOQUES` (`js/som/toques.js`), as falas (`js/lutadores/falas.js`),
   a dica em `DICAS_CONTRA` (`js/telas/dicas.js`) e mais um lugar em `turma`, em cada cenário (`js/cenario/cenarios.js`). `node ferramentas/testes/rodar.mjs` avisa se algum deles faltar.

Sprites em outro tamanho também funcionam: mude `quadro`, `escala`, `centroX` e `peY` na ficha.

Para guardar o lugar de alguém que ainda vai entrar, aumente `VAGAS` em `js/lutadores/personagens.js`:
aparece uma carta "Vaga", que não pode ser escolhida.

## Opções de cada lutador

- `icone`, na ficha, é o desenho do golpe próprio no botão do celular. A lista está em `js/controles/toque.js`,
  e os desenhos em `ferramentas/gerar_botoes.py`.
- `vitoria.png` é opcional: com ele, e com `vitoria` em `acoes` na ficha, o lutador comemora.
- Em `js/lutadores/habilidades.js`, `vezes` faz o golpe acertar várias vezes seguidas, `sangra` deixa o
  outro perdendo vida por alguns segundos, `paralisa` deixa ele sem se mexer e `voa` faz o
  golpe atravessar a tela, como a flecha da Carol. `salto` faz pular por cima do outro e
  bater pelas costas, como o Ricochete, e `joga` aumenta o empurrão do último acerto.
- Se o golpe tiver mais desenhos que os de sempre, informe com `quadros`.
- `espaco`, na ficha, é a distância em que o outro para. O Baiano usa por causa da rede.
- `projetil` troca o feixe de luz do golpe que `voa` por um desenho da lista `PROJETEIS`, como o
  acarajé. `dorme` faz o outro dormir em vez de travar, e `pegaEsquiva` acerta quem esquiva.
- `acordado`, na ficha, é um segundo modo do lutador: velocidade, força, golpes e imagens (na
  pasta `subpasta`). Ele começa depois de um golpe com `acorda: true` e vai até o fim da luta.
  O Baiano usa: dorme na rede até o especial, depois luta de pé, vermelho de raiva. O modo
  acordado tem golpes, especial e arte dele (`arte-acordado.svg`).
- `apaga: true` faz o contrário de `acorda`: o lutador volta para o primeiro modo. O Zé usa os
  dois: "Claude, resuma!" acende a espada e "Declaração" gasta a chama.
- O soco pode virar outro golpe: ponha `soco` nos `golpes` da ficha, como o `CORTE_RAPIDO` do Zé.
- `alterna` muda o golpe a cada vez que ele sai (bem me quer, mal me quer), `cura` devolve vida a
  quem bate, `troca` inverte a esquerda e a direita do outro, `corta` atravessa a tela e
  `silencio` para tudo por um instante antes de o corte abrir.
- `textao` enche a tela de texto antes do golpe e resume tudo no projétil. As frases do Zé estão em
  `TEXTAO`, em `js/lutadores/janelas.js`: é só trocar. `floresce` explode o projétil em pétalas que voltam.
- `petalas`, na ficha, é quantas pétalas caem a cada golpe que acerta. Com o chão cheio, o outro
  anda mais devagar e a barra do especial do dono enche mais rápido. `colhe` gasta todas em um golpe.
- `janela` e `resposta`, no golpe, e `despedida`, na ficha, abrem uma janela da lista `JANELAS`.
  Os textos delas são desenhados em `janelas_do_ze`, em `ferramentas/alunos/projeteis.py`.
- `numeros`, na ficha, faz subir um texto a cada soco, um por vez: o 6 e o 7 do Kevyn.
- `suspende` deixa o outro parado no ar e depois derruba, `escurece` apaga a tela e `atravessa`
  faz o que voa seguir depois de acertar, como o Apagão Absoluto. `agarra` pega o outro pelos
  pés e bate no chão, como o gigante do Baiano, e `aCada` diz de quantos em quantos quadros.
  `fura` passa pela defesa, mas só pega em quem está no chão.
- `numero`, no golpe, sobe um texto a cada acerto, como os 666 do Lucas. `sobe` faz pular reto para
  cima antes de sumir (com `surge`), e `contamina` deixa o outro verde enquanto ele `sangra`.
- `desperta`, na ficha, muda o lutador sozinho para o segundo modo quando a vida chega nesta parte,
  uma vez por luta, com os desenhos de `transformar.png`. `dura`, no segundo modo, diz em quantos
  passos ele volta. É o gigachad do Lucas.
- `fraqueza`, na ficha, multiplica o dano dos chutes que a pessoa leva, e `resiste`, o de todo o
  resto. Os golpes que são chute têm `chute: true`. `vagar`, na derrota, muda a velocidade dos
  quadros que se repetem.
- `liga` faz o primeiro aperto do golpe ligar um modo por alguns segundos, e os próximos saem
  diferentes, na ordem de `alterna`. É o `display: flex` do Vitor: `quica` solta um quadrado que
  sai quicando sozinho e `centraliza` puxa o outro até a div do meio da tela.
- `certeiro` pega de qualquer lugar, sem defesa nem pulo: só escapa quem esquiva na hora.
  `constrange` deixa o outro lento, `surge` faz o lutador reaparecer nas costas dele e `formas`
  enche a tela com as classes de CSS. Os nomes delas estão em `js/lutadores/vitor-caixas.js`: é só trocar.
- `arte`, no golpe, mostra na tela a arte do adversário. Todos têm `arte-medo.svg`, usada no Mr. Css.
- `arremate` deixa mais forte o último acerto de um golpe que bate várias vezes, e só depois dele
  dá para emendar outro. `letreiro` escreve palavras gigantes nessa hora, como o SIX SEVEN.
- `onda` solta algo que segue andando depois do golpe e pega quem está longe: uma onda no chão ou,
  com `codigo`, um texto voando. `tonteia` deixa tonto até quem não está defendendo.
- `bugs` quebra a tela inteira enquanto o golpe se prepara, `raio` troca o feixe por um raio
  gigante e `lanca` joga o outro para longe pelo ar.
- `bom` e `ruim`, na ficha, são o ponto forte e o fraco que aparecem embaixo das cartas na escolha.
- `nomeCompleto`, na ficha, é opcional: aparece na escolha, na conversa antes da luta e no arcade.
  Nos lugares apertados, como a barra de vida, continua o `nome`.
- `trava`, na ficha, é uma espera a mais depois de cada golpe. `forma`, no segundo modo, dá o nome
  que aparece quando ele começa, os códigos em volta do corpo e o rastro digital.
- `falas`, na ficha, é o que a pessoa diz ao ser escolhida, ao apanhar e no golpe próprio. Aparece
  escrito até existir a gravação. Na comemoração, `setas` faz subir setas de jogo de ritmo e
  `coracoes` joga corações para todos. Na derrota, `repete` diz quantos quadros do fim ficam se
  repetindo.
- O nome do golpe próprio e do forte aparece na tela quando eles acertam. Com `SEM_NOME`, não
  aparece nada, e a carta do lutador mostra `???`.
- `skins: skinsCom('branca')` diz com qual skin a pessoa começa. A ordem é igual para todos.
  Quem tem `roupa` em `alunos/turma.py` e `artes/turma.py` veste preto por padrão.

## Criar uma skin

1. Crie `img/<lutador>/<skin>/` com as mesmas imagens da pasta do lutador e os mesmos nomes.
   Pode ter `arte.svg` ou `arte.png` também, igual ao nome que está na ficha. O que faltar
   aparece com a roupa padrão.
2. Acrescente a skin em `SKINS`, em `js/lutadores/personagens.js`, se ela for para todos. Se for só de
   uma pessoa, troque o `skins` da ficha dela por `[...skinsCom('branca'), { nome: 'Praia', pasta: 'praia' }]`.

As skins de agora são desenhadas por `gerar_alunos.py` e `gerar_artes.py`, na parte `SKINS` de `alunos/turma.py` e de `artes/turma.py`.
As cabeças da Aninha (pasta `ana`) e do Kevyn são os desenhos que eles mandaram, em
`ferramentas/aninha-cabeca.png` e `ferramentas/kevyn-cabeca.png`: 48 x 48 pixels, olhando para a
direita. Trocou a imagem, rode o gerador de novo.

Para não esperar todos, diga o que desenhar: `python3 ferramentas/gerar_alunos.py ana vinho`.

Mudou uma cabeça ou um movimento em `ferramentas/alunos/`? Rode também `python3 ferramentas/gerar_acessorios.py`,
ou só com a pasta da pessoa, para o boné, os óculos, a corrente, a mochila e o Cabeção acompanharem. A pasta
`livre` de cada um é a roupa que troca de cor: ela usa tons que não aparecem em mais nada.

A foto da turma no cartaz do ponto de ônibus vem da torcida. Mudou alguém? Depois de `gerar_torcida.py`, rode
`python3 ferramentas/gerar_cenarios.py ponto`.

## Falas para uma dupla

Antes da luta, dois lutadores podem se provocar, com a câmera fechando em quem fala, e no fim
cada um tem uma frase para aquele adversário. Todas as duplas já estão em `js/lutadores/falas.js`, com
`???` no lugar das frases: é só trocar. Funciona só com o texto. As gravações, opcionais, se
chamam `entrada-ze`, `entrada-ze2`... na pasta de quem fala. No fim do arquivo estão as falas
de quando os dois escolhem o mesmo lutador.

## Colocar as vozes

1. Salve os áudios em `gravacoes/<pasta da pessoa>/` com o nome da fala: `escolha`, `golpe`,
   `especial`, `apanhar`, `vitoria` ou `derrota`. Serve o áudio do WhatsApp do jeito que vier.
   Para variar a mesma fala, numere: `golpe`, `golpe2`, `golpe3`. Para um adversário
   específico, junte a pasta dele: `vitoria-ze`, `derrota-ze`. O golpe próprio e o forte podem
   ter voz só deles, com os nomes `proprio` e `forte`. Sem ela, usam a de `golpe`. A pose de
   provocar usa `provocar` ou, sem ela, a de `escolha`. A frase da festa do arcade é `final`.
   O narrador é a pasta `gravacoes/narrador/`, com `preparar`, `lutem`, `counter`, `nocaute`,
   `tempo`, `empate` e `chefao`. O que faltar fica só com o som do jogo.
2. Rode `python3 ferramentas/preparar_vozes.py`. Ele corta o silêncio, iguala o volume e
   mostra o que falta. Precisa do `ffmpeg`.

Quem ainda não gravou fica só com os efeitos. A tecla `M` liga e desliga o som. O navegador
só libera o som depois de um clique ou de uma tecla: o botão do controle não conta.

## Criar um cenário

1. Crie `img/cenarios/<nome>/` com as camadas em PNG de 640 x 288. Os pés ficam em y = 260.
2. Acrescente o cenário em `js/cenario/cenarios.js`, da camada mais distante para a mais próxima.
3. Para animar uma camada, salve os quadros lado a lado na mesma imagem e informe
   `quadros` e `ritmo`. Para algo que cruza a tela de vez em quando, como o ônibus, use `passa`.
   As opções estão explicadas no começo de `js/cenario/cenarios.js`.
4. Em `tempo`, diga onde ficam as luzes e as janelas, quanto a noite escurece (`escuro`), se são refletores que acendem um por um (`acendem`) e até que camada a chuva cai (explicado em `js/cenario/clima.js`).
   Crie também o perigo dele em `PERIGOS` (`js/cenario/perigos.js`) e a música em `MUSICAS` (`js/som/musica.js`).

## Testar

Os testes abrem o jogo em um navegador sem janela, jogam sozinhos e conferem o resultado: golpes, lutadores,
modos, menus, celular e todas as duplas. Precisam do [Node](https://nodejs.org) 22 ou mais novo e de um Chrome,
Edge, Brave ou Chromium. Não é preciso instalar mais nada.

| Para | Comando |
|---|---|
| Rodar todos (alguns minutos) | `node ferramentas/testes/rodar.mjs` |
| Rodar só alguns, por uma parte do nome | `node ferramentas/testes/rodar.mjs celular torneio` |
| Guardar também fotos das telas, em `ferramentas/testes/fotos/` | `node ferramentas/testes/rodar.mjs --fotos` |
| Ver quanto cada lutador vence, computador contra computador | `node ferramentas/testes/equilibrio.mjs` |
| Descobrir quais sequências emendam, para escolher as missões de alguém | `node ferramentas/testes/combos.mjs carol` |

- No fim aparece **Tudo certo** ou o nome do que falhou, com a verificação que não passou.
- Não mude os arquivos do jogo enquanto eles rodam.
- `lutas-ao-acaso` e `computador-ate-o-fim` jogam lutas novas a cada vez, e por isso acham defeitos raros. Se um
  deles falhar, ele escreve a semente da luta. Para repetir a mesma:
  `SEMENTE=123 node ferramentas/testes/computador-ate-o-fim.teste.mjs`.
- Cada arquivo terminado em `.teste.mjs` é um teste. Para criar outro, comece copiando um pequeno, como o
  `cabecao.teste.mjs`. O que todos usam está em `base/jogo.mjs` e, para os do celular, em `base/celular.mjs`.
- O navegador é achado sozinho. Para escolher outro, ponha `NAVEGADOR=/caminho/do/navegador` antes do comando.

O GitHub também roda tudo isso a cada envio (`.github/workflows/testes.yml`). O resultado aparece na aba **Actions**
do repositório e ao lado de cada commit: certo verde ou X vermelho. Se falhar, as fotos das telas ficam lá para baixar.

## Checagem de tipos

O VS Code sublinha em vermelho nomes errados e valores do tipo errado, como `alcanse`
no lugar de `alcance`. Quem liga isso é o `jsconfig.json`, e o formato dos dados está em
`js/tipos.d.ts`. O jogo não usa esses dois arquivos: continua sem precisar instalar nada.

## Créditos

- Personagens: desenhados por código para cada integrante da Firma. São a primeira versão,
  até os sprites definitivos ficarem prontos.
- Cenários: desenhados por código, com base em fotos da turma e do site do IFMS.
- Capa: montagem em vídeo feita pela Firma. Mostra o rosto de pessoas reais.
- Fonte Jersey 25: licença OFL, em `fontes/OFL.txt`.
