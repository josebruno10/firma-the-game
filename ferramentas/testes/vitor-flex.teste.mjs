// Vitor: o flex, o quadrado que sai quicando e o giro.
import { abrirJogo } from './base/jogo.mjs';
import { prepararLuta } from './base/luta.mjs';

const { noJogo, testar, fim } = await abrirJogo();
await prepararLuta(noJogo);

/* ==================== flex ==================== */

await testar('primeiro aperto só liga: 10 s, sem quadrado e sem dano', () => {
  const l = nova(V, 2, 300);
  const v = l.j2.vida;
  l.j1.comandos.atacar = 5;
  passos(10);
  const f = l.j1.flex;
  passos(40);
  return (f >= 598 && f <= 600 && l.caixas.length === 0 && l.j2.vida === v) || [f, l.caixas.length];
});
await testar('flex dura 10 s', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  ate(() => l.j1.flex > 0);
  const k = ate(() => l.j1.flex === 0, 900);
  return (k >= 595 && k <= 605) || k;
});
await testar('segundo aperto solta um quadrado', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  passos(60);
  l.j1.comandos.atacar = 5;
  passos(20);
  return (l.caixas.length === 1 && l.caixas[0].dono === l.j1) || l.caixas.length;
});
await testar('um quadrado por vez', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  for (let i = 0; i < 8; i++) {
    passos(45);
    l.j1.comandos.atacar = 5;
  }
  return l.caixas.length === 1 || l.caixas.length;
});
await testar('levar um golpe antes de ligar cancela', () => {
  const l = nova(V, 2, 120);
  l.j1.comandos.atacar = 5;
  passos(3);
  l.j1.sofrer({ tipo: 'soco', golpe: l.j2.ficha.golpes.soco, ultimo: true }, -1);
  passos(60);
  return l.j1.flex === 0 || l.j1.flex;
});
await testar('quadrado fica na arena e some', () => {
  const l = nova(V, 2, 300);
  l.j1.flex = 600;
  l.j2.protecao = 9999;
  l.j1.comandos.atacar = 5;
  passos(15);
  let fora = 0;
  let pulos = 0;
  let vy = 0;
  for (let i = 0; i < 420; i++) {
    const c = l.caixas[0];
    if (c) {
      if (c.x < camera + 61 || c.x > camera + LARGURA - 61 || c.y > CHAO - 61 || c.y < 0) fora++;
      if (c.vy < 0 && vy > 0) pulos++;
      vy = c.vy;
    }
    passo();
  }
  return (fora === 0 && pulos >= 5 && l.caixas.length === 0) || [fora, pulos, l.caixas.length];
});
await testar('quadrado some quando o flex acaba', () => {
  const l = nova(V, 2, 300);
  l.j2.protecao = 9999;
  l.j1.flex = 40;
  l.j1.comandos.atacar = 5;
  passos(15);
  const a = l.caixas.length;
  passos(60);
  return (a === 1 && l.caixas.length === 0) || [a, l.caixas.length];
});
await testar('quadrado acerta só o inimigo', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j1.x);
  passos(3);
  const a = l.j1.vida === v1;
  poe(l.j2.x);
  passos(2);
  return (a && v2 - l.j2.vida === l.j1.ficha.golpes.atacar.versoes[1].dano) || [a, v2 - l.j2.vida];
});
await testar('quadrado: defesa segura', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.defender = true;
  passos(3);
  poe(l.j2.x);
  passos(4);
  return (l.j2.vida === v2 && l.j2.contra > 0) || [v2 - l.j2.vida, l.j2.contra];
});
await testar('quadrado: esquiva passa', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.esquivar = 5;
  passos(2);
  poe(l.j2.x);
  passos(6);
  return l.j2.vida === v2;
});
await testar('quadrado no chão: pulo passa', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.pular = 5;
  passos(18);
  poe(l.j2.x);
  l.caixas[0].vx = 0;
  passos(1);
  return (l.j2.vida === v2 && l.j2.y < CHAO - 124) || [l.j2.y];
});
await testar('quadrado empurra para o lado em que vai', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j2.x, CHAO - CAIXA.lado / 2 - 30);
  l.caixas[0].vx = -5;
  passos(1);
  const e = l.j2.vx;
  return e < 0 || e;
});
await testar('quadrado não mexe no golpe do vitor', () => {
  const { l, v1, v2, poe } = solta();
  l.j1.comandos.chute = 5;
  passos(3);
  poe(l.j2.x);
  passos(2);
  return (
    (v2 - l.j2.vida === l.j1.ficha.golpes.atacar.versoes[1].dano &&
      !l.j1.jaAcertou &&
      !l.j1.podeEmendar &&
      l.j1.acertos === 0) || [v2 - l.j2.vida, l.j1.jaAcertou, l.j1.podeEmendar, l.j1.acertos]
  );
});
await testar('quadrado enche a barra dos dois', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j2.x);
  passos(2);
  return (l.j1.energia > 5 && l.j2.energia >= 7) || [l.j1.energia, l.j2.energia];
});
await testar('quadrado não acerta quem está caído ou protegido', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.protecao = 30;
  poe(l.j2.x);
  passos(5);
  return l.j2.vida === v2;
});
await testar('quadrado não bate depois do fim', () => {
  const { l, v1, v2, poe } = solta();
  l.fase = 'acabou';
  l.fim = l.passos;
  poe(l.j2.x);
  passos(5);
  return l.j2.vida === v2;
});
await testar('nocaute pelo quadrado', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.vida = 3;
  poe(l.j2.x);
  passos(30);
  return (!l.j2.vivo && l.fase === 'acabou' && l.j1.venceu) || [l.j2.vida, l.fase];
});
await testar('defender o quadrado e responder não trava nada', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.defender = true;
  passos(3);
  poe(l.j2.x);
  passos(3);
  l.j2.comandos.defender = false;
  l.j2.comandos.soco = 8;
  passos(60);
  return l.j2.livre && l.j2.noChao;
});
await testar('contra-ataque com o próprio liga na hora', () => {
  const l = nova(V, 2, 120);
  l.j1.comandos.defender = true;
  passos(3);
  l.j2.comandos.soco = 5;
  ate(() => l.j1.contra > 0, 60);
  l.j1.comandos.defender = false;
  const x = l.j1.x;
  l.j1.comandos.atacar = 8;
  passos(12);
  return l.j1.flex > 0 || [l.j1.flex, l.j1.acao];
});

/* ==================== giro ==================== */

await testar('giro acerta e joga longe', () => {
  const l = nova(V, 2, 130);
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  ate(() => l.j2.vida < v, 60);
  const vx = l.j2.vx;
  return (
    (v - l.j2.vida === 18 && vx === 19 && $('golpe1').textContent === 'Spinning back kick') || [
      v - l.j2.vida,
      vx,
      $('golpe1').textContent
    ]
  );
});
await testar('giro quebra a defesa', () => {
  const l = nova(V, 2, 130);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  return ate(() => l.j2.tonto, 60) > 0;
});

await fim();
