# Como criar uma fase

Este guia é para quem vai escrever o roteiro das fases (o dono do projeto e futuros agentes). Para criar uma fase nova **só se escreve dados**, em arquivos dentro de `src/config/`. Não é preciso mexer em `controllers/`, `screens/` ou `objects/`.

Analogia com o back-end: uma fase é como um arquivo de configuração/seed (um JSON gigante). Os controllers são as regras de negócio, que leem esse JSON e fazem tudo acontecer. Se você errar um nome no JSON, o motor avisa no console e o `npm test` falha, como uma validação de schema.

## Índice

1. [Passo a passo rápido](#1-passo-a-passo-rápido)
2. [Estrutura de um `levelN.js`](#2-estrutura-de-um-leveln-js)
3. [Coordenadas e direção](#3-coordenadas-e-direção)
4. [Cenário (prefabs e formas soltas)](#4-cenário-prefabs-e-formas-soltas)
5. [Atores, jogadora, acompanhantes e inimigos](#5-atores-jogadora-acompanhantes-e-inimigos)
6. [Objetivo da fase](#6-objetivo-da-fase)
7. [Cutscenes e todos os passos](#7-cutscenes-e-todos-os-passos)
8. [Gatilhos: cutscene no meio da fase](#8-gatilhos-cutscene-no-meio-da-fase)
9. [Mensagens de vitória e derrota por fase](#9-mensagens-de-vitória-e-derrota-por-fase)
10. [Textos (`texts.js`)](#10-textos-textsjs)
11. [Registrar a fase em `levels/index.js`](#11-registrar-a-fase-em-levelsindexjs)
12. [Trocar o placeholder por um GLB](#12-trocar-o-placeholder-por-um-glb)
13. [Testar a fase com `?debug`](#13-testar-a-fase-com-debug)
14. [Como o `npm test` valida o roteiro](#14-como-o-npm-test-valida-o-roteiro)
15. [O que ainda exige código](#15-o-que-ainda-exige-código)
16. [Modelo mínimo copiável](#16-modelo-mínimo-copiável)

## 1. Passo a passo rápido

1. Copie o modelo da [seção 16](#16-modelo-mínimo-copiável) para `src/config/levels/level2.js`.
2. Se a fase tiver cutscenes, crie `src/config/levels/level2Cutscenes.js` (como `level1Cutscenes.js`) e importe no `level2.js`.
3. Escreva todos os textos novos em `src/config/texts.js`.
4. Registre a fase em `src/config/levels/index.js`.
5. Rode `npm test`. Se houver erro de roteiro (texto inexistente, ator errado, passo com nome errado), ele aparece em português dizendo onde está.
6. Abra o jogo com `npm run dev` e teste em `http://localhost:5173/?debug`.

## 2. Estrutura de um `levelN.js`

Cada arquivo exporta **um objeto**. Campos:

| Campo | Obrigatório | O que é |
|-------|-------------|---------|
| `id` | sim | Nome interno da fase (ex.: `'level2'`). Aparece nos avisos do console. |
| `titleKey` | sim | Chave em `texts.js` do título grande ("Ano 2"). |
| `subtitleKey` | sim | Chave em `texts.js` do subtítulo ("A praia"). |
| `skyColor` | sim | Cor do céu, em hexadecimal (`0x0b1026`). |
| `groundColor` | sim | Cor do chão. |
| `groundSize` | sim | Lado do chão quadrado, em metros. Deve ser maior que `bounds`. |
| `bounds` | sim | Área onde jogadora, inimigos e tiros podem estar: `{ minX, maxX, minZ, maxZ }`. É a "parede invisível" da fase. |
| `playerWeapon` | não | Arma da jogadora (chave de `config/projectileTypes.js`: `'popcorn'` (pipoca) e `'skewer'` (espetinho)). Sem ela, a jogadora não atira. |
| `player` | sim | Onde a jogadora começa: `{ actorId, x, z, facing }`. |
| `companions` | não | Lista de acompanhantes que seguem a jogadora. |
| `enemies` | não | Lista de inimigos. |
| `scenery` | não | Lista de peças do cenário. |
| `objective` | sim | Como vencer a fase (seção 6). |
| `triggers` | não | Gatilhos de cutscene no meio da fase (seção 8). |
| `messages` | não | Troca os textos da tela de vitória/derrota só nesta fase (seção 9). |
| `cutscenes` | não | Dicionário de cutscenes: `intro`, `victory`, `defeat` e as suas próprias (seção 7). |

Exemplo (resumido, é a fase 1):

```js
export const level1 = {
  id: 'level1',
  titleKey: 'level1Title',
  subtitleKey: 'level1Subtitle',
  skyColor: 0x0b1026,
  groundColor: 0x2a2a30,
  groundSize: 140,
  bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  playerWeapon: 'popcorn',
  player: { actorId: 'ela', x: 0, z: 22, facing: Math.PI },
  companions: [{ id: 'eu1', actorId: 'eu', x: -3, z: 24, facing: Math.PI }],
  enemies: [{ id: 'robo1', type: 'robot', x: 0, z: -28, facing: 0, visible: false }],
  scenery: [{ prefab: 'car', x: -22, z: -10, bodyColor: 0xc0392b }],
  objective: { type: 'defeatAllEnemies' },
  triggers: [/* seção 8 */],
  cutscenes: { intro: level1Intro, victory: level1Victory },
};
```

## 3. Coordenadas e direção

- O chão é o plano `x` (esquerda/direita) e `z` (frente/trás). `y` é a altura (o chão é `y = 0`).
- A câmera começa **atrás** da jogadora. Na fase 1 a jogadora começa em `z: 22` e o inimigo em `z: -28`: ir para o fundo da tela é `z` diminuindo.
- `facing` é o lado para onde o ator olha, em radianos:
  - `0` olha para `+z` (para a câmera inicial);
  - `Math.PI` olha para `-z` (para o fundo, como a jogadora no início da fase 1);
  - `Math.PI / 2` olha para `+x`; `-Math.PI / 2` para `-x`.
- Todas as posições de cutscene (`moveActor`, `teleport`, `camera`) usam essas mesmas coordenadas.

## 4. Cenário (prefabs e formas soltas)

A lista `scenery` aceita dois tipos de item.

### 4.1 Prefab (peça pronta)

```js
{ prefab: 'car', x: -22, z: -10, bodyColor: 0xc0392b, rotationY: 0 }
```

`prefab` é o nome de uma peça pronta de `src/config/sceneryPrefabs.js`. `x` e `z` posicionam. `rotationY` (opcional) gira a peça. `bodyColor` (opcional) pinta a carroceria (vale para `car`).

Prefabs que existem hoje:

- fase 1 (drive-in): `car`, `streetLamp`, `laneDash` (faixa do chão), `driveInScreen` (a telona) e `snackBar` (lanchonete);
- fase 2 (churrasqueira): `bbqHouse` (a casinha), `pool` (piscina em feijão, a água é sólida), `firePit` (braseiro com brasa e chama brilhando), `bench`, `longTable`, `sunLounger` (espreguiçadeira), `hedge` (cerca viva de 10 m de comprimento, gire com `rotationY` para as laterais) e `hedgeShort` (a mesma cerca com 6 m, para fechar pontas);
- mata atlântica (fase 2, nenhuma peça bloqueia ninguém): `jucara` (palmeira alta, tronco fino e tufo de folhas), `jucaraShort` (a mesma, mais baixa), `embauba` e `embaubaTall` (tronco claro e copa achatada em guarda-chuva, em duas alturas), `ipe` (copa redonda verde), `ipeAlt` (copa redonda em outro tom de verde) e `giantFern` (samambaiaçu: tronco curto e folhas em leque).

Os prefabs ficam em `sceneryPrefabs.js` (fase 1) e nos arquivos `sceneryPrefabsBbq.js`, `sceneryPrefabsGarden.js`, `sceneryPrefabsForestPalms.js` e `sceneryPrefabsForestCrowns.js` (fase 2), todos juntados em `SCENERY_PREFABS`.

Cada peça do cenário é um desenho a mais na tela (uma "draw call"). Uma árvore tem 3 ou 4 peças, então um anel de mata com 60 árvores já pesa. Confira `calls` no `?debug` ao encher uma fase de árvores: a meta do jogo é ficar bem abaixo de 300.

Prefab novo = adicionar uma entrada em `sceneryPrefabs.js`, que é uma lista de formas com `offset` relativo ao ponto `x`, `z` (também só dados).

### 4.2 Forma solta

```js
{
  shape: 'box',
  size: { width: 4, height: 2, depth: 2 },
  position: { x: 5, y: 1, z: -3 },
  color: 0x808080,
  solid: true,
  glows: false,
  rotationY: 0,
}
```

| Campo | O que é |
|-------|---------|
| `shape` | `'box'` (`size: { width, height, depth }`), `'cylinder'` (`size: { radius, height }`), `'plane'` (`size: { width, height }`, plano fino), `'sphere'` (`size: { radius }`, bola) ou `'label'` (placa com texto, veja abaixo). |
| `position` | Centro da forma. Para uma caixa no chão, `y` é metade da altura. |
| `color` | Cor hexadecimal. |
| `solid` | `true` = bloqueia jogadora, inimigos, acompanhantes e tiros. Só vale para `box` e `cylinder` (a `sphere` nunca bloqueia). Padrão: não bloqueia. |
| `glows` | `true` = a cor brilha (luz de poste, telona). |
| `rotationX`, `rotationY` | Giro em radianos (opcional). |

### 4.3 Forma `sphere` (bola)

```js
{
  shape: 'sphere',
  size: { radius: 1.1 },
  position: { x: 0, y: 1.1, z: 0 },
  color: 0x58b13a,
}
```

`size.radius` precisa ser maior que 0 e `color` precisa ser numérica (o `npm test` confere). `position` é o centro da bola, então para ela encostar no chão `y` é igual ao `radius`. Também funciona dentro de prefabs e de `bodyParts` (com `offset` no lugar de `position`); o corpo da taturana é feito só de esferas e cilindros finos.

### 4.4 Forma `label` (placa com texto)

Um plano com um texto escrito nele, desenhado uma única vez quando a fase abre. Serve para placas e letreiros.

```js
{
  shape: 'label',
  text: '2 DE MAIO',
  size: { width: 3.4, height: 1 },
  position: { x: 0, y: 3, z: -10 },
  color: 0x222222,
  background: 0xf4f1ea,
}
```

| Campo | O que é |
|-------|---------|
| `text` | O texto (obrigatório, não pode ser vazio). Fica numa linha só; o motor ajusta o tamanho da letra para caber na placa. |
| `size` | `{ width, height }` da placa, em metros. Os dois precisam ser maiores que 0. |
| `color` | Cor do texto. |
| `background` | Cor de fundo da placa. |
| `position`, `rotationX`, `rotationY` | Como nas outras formas. |

A placa não é afetada pela luz da cena (o texto fica sempre legível), nunca bloqueia ninguém (`solid` não vale) e só aparece de frente (o lado de `+z` com `rotationY: 0`). Placas iguais (mesmo texto, cores e tamanho) reaproveitam a mesma textura. A `label` também funciona dentro de prefabs e de `bodyParts` (seção 5), nesses casos com `offset` no lugar de `position`.

## 5. Atores, jogadora, acompanhantes e inimigos

Há duas camadas, como "definição" e "instância":

- **Definição do ator** (`src/config/actors.js`): quem é `ela`, `eu`, `robo`: nome na tela, modelo GLB, cor do placeholder, altura e escala. Fica igual em todas as fases.
- **Instância na fase** (`player`, `companions`, `enemies`): onde aquele ator nasce neste nível.

### Jogadora

```js
player: { actorId: 'ela', x: 0, z: 22, facing: Math.PI }
```

### Acompanhantes (seguem a jogadora)

```js
companions: [
  { id: 'eu1', actorId: 'eu', x: -3, z: 24, facing: Math.PI },
]
```

`id` é o nome da instância nesta fase (usado nas cutscenes). `actorId` é a definição em `actors.js`.

### Inimigos

```js
enemies: [
  { id: 'robo1', type: 'robot', x: 0, z: -28, facing: 0, visible: false },
]
```

- `type` é a chave em `src/config/enemyTypes.js`. Lá ficam vida (`maxLife`), velocidade, `damage`, `attackRange`, `attackCooldown`, `aggroRange` e qual ator desenha o inimigo (`actorId`). Inimigo novo com a mesma lógica = nova entrada em `enemyTypes.js` (e um ator em `actors.js`).
- `visible: false` esconde o inimigo (por exemplo, até a cutscene mandar `setVisible`). **Inimigo invisível não existe para o combate:** não persegue, não ataca, não leva dano, não bloqueia tiros e não aparece na barra de vida. Mas **conta como pendente** para `defeatAllEnemies`: a fase não pode ser vencida enquanto ele estiver vivo, mesmo escondido. **Por isso, todo inimigo com `visible: false` precisa de um passo `setVisible` com `visible: true` em alguma cutscene da fase** (pelo `id` da instância ou pelo `actorId` do tipo; vale também dentro de um `parallel`). Sem isso a fase nunca pode ser vencida, e o `npm test` acusa o erro.
- Os inimigos andam até a jogadora e batem de perto. Não há IA mais complexa que isso.
- Inimigos que existem hoje: `robot` (fase 1) e `caterpillar` (fase 2, a taturana gigante, ator `taturana`).

### Ator com corpo feito de formas (`bodyParts`)

Um ator sem GLB aparece como cápsula. Se ele tiver `bodyParts`, o corpo é montado com uma lista de peças, no mesmo formato das peças de um prefab (`shape`, `size`, `offset`, `color`, e opcionais `glows`, `rotationX`, `rotationY`). Vale para qualquer forma, inclusive `label`:

```js
taturana: {
  nameKey: 'caterpillarName',
  modelPath: null,
  placeholderColor: 0x58b13a,
  height: 2.8,
  scale: 1,
  bodyParts: CATERPILLAR_BODY_PARTS,
  fallsOnSide: true,
}
```

- O `offset` é medido a partir dos pés do ator (`y: 0` é o chão); a frente do ator é o lado `+z`.
- Um GLB carregado tem prioridade sobre `bodyParts`. Se o GLB não carregar, vale o `bodyParts`; sem ele, a cápsula.
- Os movimentos do motor (balançar ao andar, pular, girar, tremer, cair) funcionam igual, porque mexem no corpo inteiro. O flash de dano pinta as peças de cor normal; placas (`label`) não piscam.
- `bodyParts` precisa ser uma lista com pelo menos uma peça. O `npm test` confere forma, `size`, `offset` e os campos do `label`.
- `fallsOnSide: true` (opcional) faz o ator cair deitando de lado em vez de cair de costas. Use em corpos compridos no eixo `z`, como a taturana: sem isso, a queda de costas deixaria o corpo comprido em pé, apontando para o céu.
- O corpo da taturana está em `src/config/caterpillarBody.js`.

### Como as cutscenes se referem aos atores

Em qualquer passo que tenha `actorId` (ou `target`), vale:

- o `id` da instância: `'robo1'`, `'eu1'`, `'player'` (a jogadora);
- ou o `actorId` da definição: `'robo'`, `'eu'`, `'ela'` (pega o primeiro ator daquele tipo).

Um ator que não existe na fase gera aviso no console e o passo é ignorado.

## 6. Objetivo da fase

```js
objective: { type: 'defeatAllEnemies' }
```

Tipos que existem hoje:

| `type` | Vence quando |
|--------|--------------|
| `defeatAllEnemies` | Nenhum inimigo da fase está vivo (inclusive os invisíveis). Uma fase sem inimigos vence na hora. |

A derrota é sempre a mesma: a vida da jogadora chega a zero.

Objetivo novo (coletar itens, sobreviver X segundos) é um tipo novo em `objectiveController.js`, ou seja, código (seção 15).

O fluxo de uma fase é: `intro` (cutscene) → jogo → `victory` (cutscene) → tela de vitória, ou `defeat` (cutscene opcional) → tela de derrota ("Tentar de novo" recomeça a fase, com a intro e os gatilhos zerados).

## 7. Cutscenes e todos os passos

Uma cutscene é uma **lista de passos** executados em ordem. Fica em `cutscenes`, dentro da fase:

```js
cutscenes: {
  intro: level2Intro,
  victory: level2Victory,
  defeat: level2Defeat,
  bossHalfLife: level2BossHalfLife,
}
```

Nomes especiais, tocados pelo motor:

| Nome | Quando toca |
|------|-------------|
| `intro` | Ao entrar na fase (e de novo ao tentar de novo). |
| `victory` | Quando o objetivo é cumprido. Sem ela, há uma pausa curta. |
| `defeat` | Quando a jogadora perde toda a vida. Opcional: sem ela, há uma pausa curta. |
| qualquer outro nome | Só toca se um gatilho (seção 8) apontar para ele. |

Todas são opcionais.

Durante uma cutscene a jogadora não se mexe, o combate e os acompanhantes ficam parados.

Controles do jogador na cutscene: **Espaço**, **Enter** ou **clique** avançam a fala. Não existe tecla para pular a cutscene: a jogadora sempre vê todas as falas.

Ao terminar uma cutscene a câmera volta para a jogadora de uma vez. Para voltar suave, termine com `cameraFollow`.

Passos desconhecidos ou com dados faltando são ignorados com `console.warn`, e o `npm test` acusa.

### Todos os passos

Há 11 tipos de passo. Todos têm o campo `type`.

**`say`**: um personagem fala. Mostra o nome do ator e o texto de `texts.js`. Espera Espaço/Enter/clique, ou fecha sozinho se tiver `seconds`.

```js
{ type: 'say', actorId: 'eu', textKey: 'level2IntroEuHello' }
{ type: 'say', actorId: 'robo', textKey: 'level2IntroRoboBeep', seconds: 3 }
```

**`wait`**: espera um tempo.

```js
{ type: 'wait', seconds: 0.8 }
```

**`parallel`**: roda vários passos ao mesmo tempo; termina quando todos terminam. Muito útil para "andar falando".

```js
{
  type: 'parallel',
  steps: [
    { type: 'say', actorId: 'robo', textKey: 'level2IntroRoboBeep', seconds: 3 },
    { type: 'moveActor', actorId: 'robo', to: { x: -20, z: -28 }, speed: 6 },
  ],
}
```

**`fade`**: escurece ou clareia a tela. `to` é `'black'` ou `'clear'`; `seconds: 0` é instantâneo. Parte da opacidade atual.

```js
{ type: 'fade', to: 'black', seconds: 0 }
{ type: 'fade', to: 'clear', seconds: 1.5 }
```

**`camera`**: leva a câmera suavemente até uma posição, olhando para um ponto. `position` e `lookAt` precisam ter `x`, `y` e `z` numéricos. Fica lá até outro `camera` ou um `cameraFollow`. `seconds: 0` corta direto.

```js
{ type: 'camera', position: { x: 0, y: 7, z: 2 }, lookAt: { x: 0, y: 9, z: -22 }, seconds: 1.5 }
```

**`cameraFollow`**: devolve a câmera para a jogadora, com transição suave.

```js
{ type: 'cameraFollow', seconds: 1.2 }
```

**`moveActor`**: o ator caminha até um ponto (`to`), virando para lá. `to` precisa de `x` e `z` numéricos. `speed` (metros por segundo) é opcional, mas se vier tem que ser maior que 0; o padrão é 4. Atravessa o cenário (não faz colisão), então escolha caminhos livres.

```js
{ type: 'moveActor', actorId: 'robo', to: { x: 0, z: -16 }, speed: 6 }
```

**`face`**: vira o ator para olhar outro ator (`target`, id de instância ou da definição) ou um ponto `{ x, z }`.

```js
{ type: 'face', actorId: 'robo', target: 'ela' }
{ type: 'face', actorId: 'eu', target: { x: 0, z: -10 } }
```

**`animate`**: toca uma animação no ator. `animation` é uma destas:

- animações do motor, que **todo ator** tem: `'jump'` (pulo), `'spin'` (giro), `'shake'` (tremer), `'hop'` (pulinhos), `'fall'` (cair; o ator termina **deitado**);
- animações do próprio modelo GLB do ator, as chaves de `clips` dele em `actors.js` (seção 12). O robô tem `'dance'`, `'wave'`, `'yes'`, `'no'`, `'thumbsUp'` e `'sit'`, além de `'jump'` e `'fall'`, que nele usam a animação do modelo em vez da do motor.

`seconds` é opcional (padrão 1). Se o ator não tiver a animação pedida, o `npm test` acusa o erro e lista as disponíveis (por exemplo, `'dance'` na jogadora, que é uma cápsula, dá erro).

```js
{ type: 'animate', actorId: 'ela', animation: 'jump', seconds: 0.5 }
{ type: 'animate', actorId: 'robo', animation: 'fall', seconds: 0.6 }
{ type: 'animate', actorId: 'robo', animation: 'dance', seconds: 3 }
```

Se uma animação (`shake`, por exemplo) começar enquanto o ator ainda está caindo, o ator termina deitado do mesmo jeito.

**`setVisible`**: mostra ou esconde um ator.

```js
{ type: 'setVisible', actorId: 'robo', visible: true }
```

**`teleport`**: coloca o ator direto em um ponto (`facing` opcional).

```js
{ type: 'teleport', actorId: 'eu', x: 4, z: 18, facing: Math.PI }
```

### Exemplo de cutscene completa

```js
export const level2Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'camera', position: { x: 0, y: 7, z: 2 }, lookAt: { x: 0, y: 3, z: -22 }, seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuHello' },
  { type: 'animate', actorId: 'ela', animation: 'jump', seconds: 0.5 },
  { type: 'cameraFollow', seconds: 1.2 },
];
```

## 8. Gatilhos: cutscene no meio da fase

Um gatilho toca uma cutscene quando uma condição fica verdadeira durante o jogo (por exemplo, quando o chefe chega a 50% de vida).

```js
triggers: [
  {
    id: 'robotHalfLife',
    when: { type: 'enemyLifeBelow', actorId: 'robo1', ratio: 0.5 },
    cutscene: 'robotHalfLife',
    once: true,
  },
],
cutscenes: { robotHalfLife: level1RobotHalfLife },
```

| Campo | O que é |
|-------|---------|
| `id` | Nome do gatilho (obrigatório; ajuda a achar erros). |
| `when` | A condição (tabela abaixo). |
| `cutscene` | **Nome de uma chave** de `cutscenes` da mesma fase (aqui `'robotHalfLife'`, a chave, não a lista de passos). |
| `once` | `true` (padrão): toca uma vez só. `false`: toca de novo cada vez que a condição deixar de ser verdadeira e voltar a ser. |

### Condições (`when`)

| `type` | Campos | Verdadeira quando |
|--------|--------|-------------------|
| `playerInArea` | `area: { minX, maxX, minZ, maxZ }` | A jogadora está dentro da área (bordas incluídas). |
| `enemyLifeBelow` | `actorId`, `ratio` (0 a 1) | A vida do ator, em fração da vida máxima, está **abaixo** de `ratio`. `0.5` é metade. |
| `elapsedSeconds` | `seconds` | Passaram `seconds` segundos de jogo. Só conta o tempo de jogo: a intro e as cutscenes não entram. |
| `enemiesDefeated` | `count` | Pelo menos `count` inimigos foram derrotados. `count` não pode ser maior que o total de inimigos da fase. |

Exemplos:

```js
{ type: 'playerInArea', area: { minX: -5, maxX: 5, minZ: -20, maxZ: -10 } }
{ type: 'enemyLifeBelow', actorId: 'robo1', ratio: 0.5 }
{ type: 'elapsedSeconds', seconds: 30 }
{ type: 'enemiesDefeated', count: 2 }
```

Regras que valem sempre:

- Ao disparar, o jogo entra em cutscene (jogadora, combate e acompanhantes pausados) e volta a jogar sozinho quando ela termina.
- Se dois gatilhos ficarem verdadeiros juntos, tocam um depois do outro, na ordem da lista.
- Vencer ou perder tem prioridade: se no mesmo instante a fase é vencida, o gatilho não toca.
- Ao "Tentar de novo", todos os gatilhos são zerados e a intro toca outra vez.
- Condição nova é código novo (seção 15).

## 9. Mensagens de vitória e derrota por fase

As telas de vitória e derrota usam textos globais (`victoryTitle`, `victoryBody`, `defeatTitle`, `defeatBody` em `texts.js`). Uma fase pode trocar só os dela:

```js
messages: {
  victoryTitleKey: 'level2VictoryTitle',
  victoryBodyKey: 'level2VictoryBody',
  defeatTitleKey: 'level2DefeatTitle',
  defeatBodyKey: 'level2DefeatBody',
},
```

Todas as quatro chaves são opcionais e independentes: o que faltar usa o texto global. O texto do botão e a tela de fim do jogo continuam globais.

## 10. Textos (`texts.js`)

Todo texto do jogo fica em `src/config/texts.js`, em português. O código só usa a **chave**.

```js
level2IntroEuHello: 'Lembro que esse dia começou muito bem.',
level2Title: 'Ano 2',
level2Subtitle: 'A praia',
```

Para o nome de quem fala numa `say`, o motor usa o `nameKey` do ator em `actors.js` (por exemplo `euName`). Uma chave errada não quebra o jogo: o passo é pulado com aviso no console, e o `npm test` acusa o erro.

## 11. Registrar a fase em `levels/index.js`

```js
import { level1 } from './level1.js';
import { level2 } from './level2.js';

export const LEVELS = [level1, level2];
```

A ordem da lista é a ordem do jogo. Depois da vitória da última fase vem a tela de fim.

## 12. Trocar o placeholder por um GLB

Enquanto um ator não tem modelo, ele aparece como uma cápsula colorida. Para usar o modelo de verdade:

1. Coloque o arquivo em `public/assets/models/` (por exemplo `ela.glb`).
2. Em `src/config/actors.js`, edite só a entrada do ator:

```js
ela: {
  nameKey: 'elaName',
  modelPath: '/assets/models/ela.glb',
  placeholderColor: 0xe85d9e,
  height: 1.7,
  scale: 1,
},
```

- `modelPath`: caminho do GLB. `null` = cápsula (ou o corpo de peças, se o ator tiver `bodyParts`).
- `scale`: ajuste fino do tamanho do modelo. O modelo é centralizado e apoiado no chão automaticamente. Para o modelo ficar com a altura desejada, divida a altura pretendida pela altura do modelo sem escala (o robô tem cerca de 4,8 de altura, então `scale: 1.35` dá cerca de 6,5).
- `height` e `placeholderColor` valem só para a cápsula.
- Se o arquivo não carregar, o jogo usa a cápsula e avisa no console.
- O motor anima os atores sem GLB (cápsulas) e os GLBs sem animação por conta própria: andar, pular, girar e cair são feitos em código.

### GLB com animações (`clips`)

Se o GLB já traz animações (esqueleto), o ator ganha um campo `clips`, que liga um **nome lógico** (usado pelo jogo e pelas cutscenes) ao **nome do clipe dentro do GLB**:

```js
robo: {
  nameKey: 'robotName',
  modelPath: '/assets/models/robo.glb',
  placeholderColor: 0x8a8a99,
  height: 6.5,
  scale: 1.35,
  clips: {
    idle: 'Idle',
    walk: 'Walking',
    attack: 'Punch',
    fall: 'Death',
    jump: 'Jump',
    dance: 'Dance',
    wave: 'Wave',
  },
},
```

- Nomes lógicos que o **motor** toca sozinho: `idle` (parado), `walk` (andando), `attack` (o inimigo ataca) e `fall` (derrotado ou caindo; o ator fica caído no último quadro). Qualquer outro nome lógico (`dance`, `wave`...) pode ser usado em `animate` numa cutscene.
- O nome da direita precisa ser exatamente o nome do clipe no GLB. Clipe que não existir no arquivo gera aviso no console.
- Só os nomes que você listar em `clips` são usados. Um nome lógico que falte (por exemplo sem `walk`) cai de volta na animação do motor para aquele efeito.
- Ator sem `clips` (como a jogadora e o "eu", que são cápsulas) continua 100% animado pelo motor.
- Com `clips`, o motor deixa de aplicar o balanço ao andar e a inclinação ao cair, porque o clipe já faz isso. O flash de dano continua sendo do motor.
- Clipes que tocam uma vez e ficam no último quadro (`attack`, `fall`, `jump`, `sit`, `wave`, `yes`, `no`, `thumbsUp`) e o tempo da transição entre clipes ficam em `src/config/actorAnimation.js`.
- Se a frente do modelo não bater com o `facing` do ator, o jogo mostra ele de lado ou de costas: avise o agente de front-end (o ajuste é um giro fixo no modelo).
- Limites: até ~100 mil triângulos, textura até 2048, arquivo até ~15 MB. Para reduzir:

```
npx @gltf-transform/cli optimize in.glb out.glb --texture-compress webp
```

## 13. Testar a fase com `?debug`

1. `npm run dev` e abra `http://localhost:5173/?debug`.
2. Aparece o painel de FPS no canto da tela.
3. Teclas de teste (só com `?debug`):
   - **V**: vence a fase na hora (toca a cutscene `victory` e vai para a tela de vitória);
   - **L**: perde a fase na hora (toca `defeat`, se existir).
   As duas só funcionam enquanto se joga (não durante uma cutscene).
4. Abra o console do navegador (F12). Avisos de roteiro aparecem ali, por exemplo `Level "level2": cutscenes.intro[3].textKey: o texto "xyz" não existe em texts.js`.

## 14. Como o `npm test` valida o roteiro

`npm test` roda a validação em **todas** as fases de `LEVELS` e espera zero problemas. Ela confere:

- textos (`titleKey`, `subtitleKey`, falas, nomes dos atores e inimigos, mensagens) que não existem em `texts.js`;
- tipo de inimigo, prefab, forma de cenário, arma ou objetivo que não existem;
- `label` sem texto, sem `size` válido ou sem `color`/`background` numéricos, e `sphere` sem `size.radius` maior que 0 ou sem `color` numérica, no cenário solto e nos `bodyParts` dos atores usados na fase;
- passo de cutscene desconhecido ou com dados faltando (por exemplo `moveActor` sem `to`);
- `actorId` ou `target` de passo que não existe na fase;
- número que não é número em `player.x`, `player.z`, `bounds` (`minX`, `maxX`, `minZ`, `maxZ`) e `groundSize`;
- inimigo com `visible: false` que nenhuma cutscene mostra com `setVisible`;
- `moveActor` com `to` sem `x`/`z` numéricos ou `speed` zero/negativa, e `camera` sem `x`, `y`, `z` numéricos;
- gatilho `enemiesDefeated` com `count` maior que o total de inimigos da fase;
- gatilho com condição desconhecida ou incompleta, sem `id`, apontando para ator inexistente ou para uma cutscene que não está em `cutscenes`.

Exemplo de saída quando algo está errado:

```
cutscenes.intro[2].textKey: o texto "level2IntroEuHelo" não existe em texts.js
triggers[0]: a cutscene "bossHalfLife" não existe em cutscenes
```

O número entre colchetes é a posição na lista (começa em 0). `steps[1]` indica o segundo passo dentro de um `parallel`.

Antes de entregar uma fase, rode sempre:

```
npx eslint src tests
npm test
npm run build
```

## 15. O que ainda exige código

Escrever dados não basta quando for preciso um **tipo novo** de:

- forma de cenário (além de `box`, `cylinder`, `plane`, `sphere`, `label`);
- inimigo com comportamento diferente (hoje todos perseguem e batem de perto);
- objetivo (`objectiveController.js`);
- condição de gatilho (`triggerController.js`);
- passo de cutscene (`cutsceneStepsController.js`, `cutsceneActorStepsController.js`, `cutscenePresentationStepsController.js`);
- animação de ator do motor, como `jump` ou `spin` (`config/actorAnimation.js` e `objects/actorAnimation.js`). Animações que vêm dentro de um GLB não precisam de código: basta listá-las em `clips` (seção 12).

Nesses casos, peça ao agente de front-end. Cada um desses "mapas" aceita uma entrada nova sem mexer no resto.

## 16. Modelo mínimo copiável

`src/config/levels/level2.js`:

```js
import { level2Intro } from './level2Cutscenes.js';

const FACING_TOWARD_BACKGROUND = Math.PI;
const FACING_TOWARD_CAMERA = 0;

export const level2 = {
  id: 'level2',
  titleKey: 'level2Title',
  subtitleKey: 'level2Subtitle',
  skyColor: 0x87ceeb,
  groundColor: 0xd8c18a,
  groundSize: 140,
  bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  playerWeapon: 'popcorn',
  player: { actorId: 'ela', x: 0, z: 22, facing: FACING_TOWARD_BACKGROUND },
  companions: [
    { id: 'eu1', actorId: 'eu', x: -3, z: 24, facing: FACING_TOWARD_BACKGROUND },
  ],
  enemies: [
    { id: 'robo1', type: 'robot', x: 0, z: -20, facing: FACING_TOWARD_CAMERA },
  ],
  scenery: [
    { prefab: 'streetLamp', x: -10, z: 5 },
    { prefab: 'car', x: 12, z: -5, bodyColor: 0x2e86c1 },
  ],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'robotHalfLife',
      when: { type: 'enemyLifeBelow', actorId: 'robo1', ratio: 0.5 },
      cutscene: 'robotHalfLife',
      once: true,
    },
  ],
  messages: {
    victoryBodyKey: 'level2VictoryBody',
  },
  cutscenes: {
    intro: level2Intro,
    robotHalfLife: [
      { type: 'say', actorId: 'eu', textKey: 'level2HalfLifeEu' },
    ],
  },
};
```

`src/config/levels/level2Cutscenes.js`:

```js
export const level2Intro = [
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEu' },
  { type: 'animate', actorId: 'robo1', animation: 'shake', seconds: 1 },
];
```

Textos novos em `src/config/texts.js`:

```js
level2Title: 'Ano 2',
level2Subtitle: 'A praia',
level2IntroEu: 'Na minha memória, o robô já estava lá antes de nós.',
level2HalfLifeEu: 'Ele está cedendo!',
level2VictoryBody: 'Esse ano foi mais fácil. Eu acho.',
```

Registro em `src/config/levels/index.js`:

```js
import { level1 } from './level1.js';
import { level2 } from './level2.js';

export const LEVELS = [level1, level2];
```

Depois: `npm test`, `npm run dev` e teste em `http://localhost:5173/?debug`.
