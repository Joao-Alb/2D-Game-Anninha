# Como criar uma fase (plataforma 2D pixel art)

O jogo é uma plataforma 2D de lado, em pixel art. O modo debug abre com `?debug` na URL (ex.: `http://localhost:5173/?debug`): mostra FPS e `renderer.info`, e libera as teclas de teste `V` (vitória) e `L` (derrota) durante a fase.

Analogia com o back-end: a fase é um arquivo de seed. Os controllers `platformer*Controller.js` são as regras de negócio que leem esse seed.

## Onde fica cada coisa

| O quê | Arquivo |
|-------|---------|
| Dados da fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/level1.js` a `level7.js`, com os arquivos vizinhos (`Map`, `Backdrop`, `Cutscenes`) |
| Lista de fases, na ordem em que são jogadas (`[level1, level2, level3, level4, level5, level6, level7]`, depois a tela de fim) | `src/config/platformer/levels/index.js` |
| Física (gravidade, pulo, pulo duplo, coyote time, buffer) | `src/config/platformer/physics.js` |
| Câmera, zoom, ordem de desenho, cores da noite, do dia, do entardecer e da praia (`NIGHT_TILE_TINT`, `DAY_TILE_TINT`, `DUSK_TILE_TINT`, `BEACH_TILE_TINT`) | `src/config/platformer/view.js` |
| Quadros dos personagens, atores desenhados (`DRAWN_ACTORS`), papéis e nomes dos atores | `src/config/platformer/actors.js` |
| Inimigos, armas, animações | `enemyTypes.js`, `weapons.js`, `animation.js` na mesma pasta |
| Desenhos em dados (casa, banco, taturana, robô, bandido, carros, carro do Agune com rodas girando, pedras e torrões das partículas, telona, barraca de pipoca, casa de show com palco, Doja Cat, ponto de ônibus, prédios, tiro da pistolinha, Amaru, senhora andina, alpacas, apachetas, placa do topo, pedrinha da funda, céu de dia, nuvens, picos nevados, montanha colorida, lua, mata, morros, ETzinho, ET, disco voador, lasca de quartzito, cachoeira, igreja amarela, casinhas e lojinhas, calçamento de pedra, lajes de quartzito, cruz do morro, serra e morro com casas, céu de entardecer, guarda-sóis, quiosque, coqueiros, canga, cadeira, pedra da praia, areia, mar, morros verdes, Duda e Reinaldo em pessoa e em robô, Rodrigo em pessoa, caranguejo, gota da pistola d'água, faíscas, palco da Sabrina, letreiro "SC", Sabrina e dançarinos, cases e caixas de som, food truck, feixes de holofote) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` |
| Textos pt-BR | `src/config/texts.js` |
| Física dos corpos | `src/controllers/platformerBodyController.js` |
| Inimigo que rasteja no chão como cobra (`locomotion: 'slither'`) | `src/controllers/platformerSlitherController.js` e `src/config/platformer/slither.js` |
| Leitura do mapa ASCII | `src/mappers/tileMapMapper.js` + `src/controllers/platformerMapController.js` |
| Cutscenes | `src/controllers/platformerCutscene*Controller.js` |
| Partículas (passo `burst`): tipos de efeito, física e malhas reaproveitadas | `src/config/platformer/particles.js`, `src/controllers/platformerParticleController.js`, `src/objects/particlePool.js` |
| Fluxo da fase | `src/controllers/platformerFlowController.js` |
| Ar rarefeito (`thinAir`) | `src/controllers/platformerThinAirController.js` |
| Validação dos dados da fase | `src/controllers/platformerValidationController.js` |

## Estrutura de uma fase

Cada fase é um objeto exportado em `levelN.js`:

| Campo | O que é |
|-------|---------|
| `id` | nome único (`level1`) |
| `titleKey`, `subtitleKey` | chaves de `texts.js` para o título que aparece no início |
| `skyColor` | cor do céu |
| `map` | `{ rows, legend }`: o mapa ASCII e a legenda dos caracteres |
| `layers`, `props`, `lights` | fundo em camadas com parallax, objetos desenhados e luzes |
| `tileTint` | cor aplicada ao mapa de tiles (opcional). Sem ele, vale a cor da noite (`NIGHT_TILE_TINT`); `DAY_TILE_TINT` (branco) mostra os tiles sem escurecer, para fases de dia |
| `thinAir` | `{ lifeLossPerSecond, minLife }` (opcional): ar rarefeito. A vida da jogadora cai `lifeLossPerSecond` por segundo, nunca abaixo de `minLife`, e só enquanto joga (não nas cutscenes). Sem o campo, nada acontece |
| `playerWeapon` | nome de uma arma de `weapons.js` (opcional) |
| `player` | `{ actorId, x, y, facing }` |
| `companions` | lista de `{ id, actorId, x, y, facing }` que seguem a jogadora |
| `npcs` | lista de `{ id, actorId, x, y, facing, visible }` (opcional): figurantes (o `actorId` pode ser de `PLATFORMER_ACTORS`, atlas Kenney, ou de `DRAWN_ACTORS`, desenhado como dados em quadros de passo, como a `senhora`) que ficam parados onde foram colocados e só se mexem por cutscene. Não seguem a jogadora, não levam dano, não são alvo de inimigos nem de tiros e não contam no objetivo. `visible: false` esconde até um `setVisible` |
| `enemies` | lista de `{ id, type, x, y, facing, visible }`, com `type` de `enemyTypes.js` |
| `objective` | `{ type: 'defeatAllEnemies' }` |
| `triggers` | gatilhos que disparam cutscenes |
| `messages` | textos próprios das telas de vitória e derrota (opcional) |
| `cutscenes` | `intro`, `victory`, `defeat` e as cutscenes chamadas pelos gatilhos |

## Criar uma fase

1. Copie `level1Map.js`, `level1Backdrop.js`, `level1Cutscenes.js` e `level1.js` (ou os `level2*`, `level3*` ou `level4*`) com outro nome.
2. No mapa, cada texto é uma linha, de cima para baixo. Cada caractere precisa existir na legenda (`.` é vazio). Na legenda: `tileIndex` (número do quadro em `tiles.png`, 20 colunas, contando da esquerda para a direita e de cima para baixo), `solid: true` (bloqueia), `hazard: true` (água: tira vida e devolve ao último chão seguro) e `shotsPass: true` (o tiro atravessa o bloco).
   - Bloco invisível: `tileIndex: null` com `solid: true`. Serve para objetos desenhados como `props` (carros, barraca) que precisam ser plataforma. Na fase 1 a letra `c` é assim e tem `shotsPass: true`, para o carro não virar escudo contra a pipoca.
3. As coordenadas de spawn, props e luzes são em tiles (1 tile = 18 px). `y` é a altura dos pés, contada do fundo do mapa.
4. Gatilhos: `playerInArea` (só `minX` e `maxX`) e `enemyLifeBelow`. O campo `cutscene` do gatilho é o nome de uma cutscene da fase e `once: true` dispara uma vez só.
5. Passos de cutscene (o `actorId` pode ser o `id` de um `npcs`, `companions` ou `enemies`, ou o nome do ator): `say`, `narrate`, `wait`, `parallel`, `fade`, `face`, `moveActor` (`x` e, se quiser, `y`), `teleport` (`x` e `y`), `animate` (`hop`, `shake`, `fall`, `collapse`, `emerge`), `burst`, `setVisible`, `setPose`, `restoreLife`, `cameraPan` (`x`) e `cameraFollow`.
   - `moveActor`: `{ type: 'moveActor', actorId, x, y?, speed? }` leva o ator até o ponto em linha reta, na `speed` pedida (tiles por segundo), e a cutscene espera a chegada. Sem `y`, ele só anda no eixo x e mantém a altura (como sempre foi). Com `y`, ele sobe ou desce em diagonal, sem gravidade: serve para um disco voador descendo do céu ou indo embora. A validação reclama de `y` que não seja número.
   - `say`: `{ type: 'say', actorId, textKey, speakerNameKey?, seconds? }` mostra a fala com o nome do personagem. `speakerNameKey` (opcional, chave de `texts.js`) troca o nome mostrado, para falas de mais de uma pessoa (ex.: `isaKaynaAndRodrigoName`).
   - `setPose`: `{ type: 'setPose', actorId, pose }` muda a postura de um ator e ela fica até outro `setPose`. As posturas estão em `PLATFORMER_POSES` (`animation.js`): `standing` (em pé) e `sitting` (sentada: o sprite fica mais baixo e largo, devagar, em `POSE_TRANSITION_SECONDS`). Diferente do `animate`, que termina e volta ao normal, a postura dura durante as falas.
   - `restoreLife`: `{ type: 'restoreLife', target }` devolve a vida máxima de quem tem vida. `target` é `'player'` ou o `id` de um inimigo; num ator sem barra de vida (acompanhante, figurante) a validação da fase acusa o erro "o ator X não tem vida". A validação confere se o alvo existe na fase e se ele tem vida.
   - `animate` com `emerge`: `{ type: 'animate', actorId, animation: 'emerge', seconds }` faz o ator sair do chão. Ele começa enterrado (`EMERGE_DEPTH_TILES`, em `animation.js`) e sobe tremendo até ficar em pé, com os pés onde o `y` dele manda. Tudo o que está abaixo da linha do chão não é desenhado: o controller marca `actor.clipBelowY` com o `y` do ator durante a animação e o object (`groundClip.js`) corta o desenho nessa altura (precisa de `renderer.localClippingEnabled`, ligado em `main.js`). Esconda o ator (`visible: false` na fase) e use `setVisible` logo antes do `emerge`, senão ele aparece inteiro por um instante.
   - `burst`: `{ type: 'burst', x, y, count, effect }` joga `count` partículas do tipo `effect` a partir do ponto (`x`, `y`) (o `y` é a altura do chão) e a cutscene segue na hora, sem esperar as partículas caírem. A validação confere `x` e `y` numéricos, `count` inteiro maior que zero e o `effect` em `PARTICLE_EFFECTS`.
   - `narrate`: `{ type: 'narrate', textKey, seconds? }` mostra o texto na mesma caixa de diálogo, sem nome (voz do narrador). Avança igual ao `say`: tecla ou clique, ou sozinho depois de `seconds`. Não precisa de `actorId`. A validação confere se o `textKey` existe em `texts.js`.
6. Registre a fase em `levels/index.js` e rode `npm test`. Erros de roteiro aparecem em português.

## O que a validação confere

`validatePlatformerLevel` roda ao abrir a fase (avisos no console) e nos testes de `tests/config/platformerLevels.test.js`. Ela confere:

- mapa: caracteres fora da legenda e `tileIndex` que não existe no atlas;
- posições de spawn dentro do mapa (jogadora, acompanhantes, figurantes e inimigos);
- atores (inclusive os dos `npcs`) e tipos de inimigo que existem; para cada inimigo usado, os `spriteIds` e a `defeatAnimation` do tipo precisam existir;
- `playerWeapon` existente, com o `spriteId` da arma existente;
- chaves de texto em `texts.js`;
- sprites e ordens de desenho do fundo;
- passos de cutscene (tipo conhecido, bem formado, atores e alvos que existem na fase, posturas que existem);
- `thinAir` bem formado (perda por segundo maior que zero, piso entre zero e a vida máxima) e `tileTint` numérico;
- gatilhos (condição conhecida, cutscene existente).

## Partículas (passo `burst`)

- Os tipos de efeito ficam em `src/config/platformer/particles.js` (`PARTICLE_EFFECTS`). Hoje existem `rocks` (pedras e torrões que voam para cima e para os lados) e `sparks` (faíscas amarelas, em `sprites/sparkSprites.js`, mais rápidas e curtas, usadas na revelação dos robôs da fase 5). Cada tipo diz: os sprites (`spriteIds`, desenhos em dados em `sprites/rockSprites.js`), a largura da origem (`spawnWidth`), a faixa de velocidade e de ângulo (`minSpeed`, `maxSpeed`, `minAngle`, `maxAngle`), a gravidade, a rotação máxima e o tempo de vida. O limite de partículas vivas é `MAX_ALIVE_PARTICLES`: o que passar disso é ignorado.
- Regra em `platformerParticleController.js`: cada partícula tem posição, velocidade, gravidade e idade, avança com `delta` e some quando volta à altura de onde saiu (pousou) ou quando passa do tempo de vida. Não usa sorteio: a variação de ângulo, velocidade e giro sai de uma sequência fixa, então a mesma explosão sai igual toda vez (e dá para testar). O fluxo da fase atualiza as partículas em todas as etapas, inclusive nas cutscenes, e zera tudo ao abrir a fase.
- `src/objects/particlePool.js` desenha tudo com um conjunto fixo de planos reaproveitados (`MAX_ALIVE_PARTICLES`): nenhuma malha é criada durante o jogo e o `resourceCache` da tela libera as texturas no `dispose`. Os sprites dos efeitos entram em todas as fases (`getSpriteIdsOfLevel`).
- Para criar outro efeito (faíscas, poeira, confete): desenhe os sprites em `sprites/`, adicione o tipo em `PARTICLE_EFFECTS` e use `effect: 'nomeDoTipo'` no passo `burst`.

## Cutscene de vitória

A derrota de um inimigo já dispara a animação própria dele (`defeatAnimation` e `defeatSeconds` em `enemyTypes.js`). A cutscene `victory` só espera essa animação terminar e segue com a conversa:

- o primeiro passo é um `wait` com pelo menos o `defeatSeconds` do inimigo (1,4 s para o robô, 0,6 s para a taturana e para os bandidos);
- a cutscene nunca usa `animate` com `fall` ou `collapse`: isso reiniciaria a animação do inimigo que já sumiu e ele piscaria de novo.

`tests/config/platformerLevels.test.js` confere as duas regras para todas as fases.

## Pulo duplo

- A jogadora tem `AIR_JUMPS` pulos extras no ar (hoje 1), com altura `AIR_JUMP_HEIGHT_TILES` (4 tiles, menor que o pulo do chão, `JUMP_HEIGHT`, 5). Tudo em `src/config/platformer/physics.js`.
- Com o pulo de 5 tiles, os vãos de 5 tiles das fases 1 a 4 também se cruzam com o pulo simples saindo da beirada; o pulo duplo continua valendo e deixa tudo ainda mais folgado.
- O pulo extra só dispara com um aperto novo da tecla. Segurar a tecla não conta, e o buffer de pulo só vale para pular logo ao pousar.
- O pulo do chão e o pulo dentro do coyote time não gastam o pulo extra. Ao pousar, ele volta.
- O pulo extra zera a velocidade vertical antes do impulso, então funciona mesmo caindo rápido.
- Feedback visual: um giro rápido do sprite (`AIR_JUMP_SPIN_SECONDS` em `animation.js`), decidido em `platformerAnimationController.js`.
- O acompanhante só pula do chão e não usa o pulo duplo.

## Câmera na vertical

- Na horizontal a câmera segue a jogadora com suavidade (`CAMERA_FOLLOW_SPEED`). Na vertical ela fica parada embaixo (`CAMERA_BOTTOM_OFFSET`) e só sobe quando a cabeça da jogadora chegaria perto do topo da tela, a menos de `CAMERA_TOP_MARGIN` tiles (2). Tudo em `src/config/platformer/view.js`.
- Para cima ela acompanha na hora (nunca deixa a jogadora sumir do topo, nem no pulo duplo do ponto mais alto); para baixo ela volta devagar (`CAMERA_SETTLE_SPEED`). Nunca desce além do chão do mapa. Continua valendo durante as cutscenes. A regra está em `platformerCameraController.js` e é testada para as alturas de janela mais comuns.
- Por isso as fases não precisam mais limitar a altura do cenário para a tela não cortar.

## Para que lado o personagem olha

- `facing` do ator é sempre o lado lógico: 1 anda para a direita, -1 para a esquerda. Os quadros do atlas Kenney (`characters.png`) foram desenhados olhando para a ESQUERDA, por isso cada ator do atlas em `PLATFORMER_ACTORS` tem `artFacing: -1` (constante `CHARACTER_ART_FACING`, em `actors.js`).
- Quem decide o espelhamento é o `getPlatformerSpriteMirror` (`platformerAnimationController.js`), a fonte única: `facing * artFacing`. O ator desenhado em dados (robô, bandido, taturana, senhora, carro) não tem `artFacing`, e `artFacing` ausente vale `FACING_RIGHT` (desenhado olhando para a direita), então nunca dá NaN. O object só aplica o número que recebe, para atores do atlas e desenhados (a cobra Amaru é simétrica e não espelha). Os valores de lado são `FACING_RIGHT` (1) e `FACING_LEFT` (-1), exportados por `actors.js`; use essas constantes nas fases em vez de escrever `-1`.
- Para trazer um personagem novo do atlas, basta dizer em `artFacing` para que lado o desenho olha (`FACING_LEFT` ou `FACING_RIGHT`).

## Mira automática

- Ao atirar, o tiro vai para o inimigo vivo e visível mais próximo (centro da caixa de colisão, ou do pedaço mais próximo no caso do Amaru), a até `AUTO_AIM_RANGE` tiles (`weapons.js`). A jogadora vira para o lado dele. Sem inimigo no alcance, o tiro sai reto para onde ela olha.
- A mira só escolhe inimigo com linha de visão: o controller amostra o segmento do centro da jogadora até o alvo (de `PROJECTILE_MAX_STEP` em `PROJECTILE_MAX_STEP`) e descarta o alvo se algum tile bloqueia tiro (`isShotBlockedAt`, ou seja, sólido sem `shotsPass`). Inimigo atrás de parede é ignorado; se nenhum estiver visível, o tiro sai reto.
- O vetor do tiro sai do centro da jogadora (não da boca da arma), então um inimigo colado nela nunca inverte o tiro; o desenho do tiro só nasce na boca da arma (`spawnOffset`).
- Quando a mira vira a jogadora, ela fica virada para o tiro por `SHOT_FACING_HOLD_SECONDS` (`weapons.js`), mesmo correndo para o outro lado. O corpo guarda o tempo em `facingHoldRemaining` e o `platformerBodyController` não troca o lado enquanto ele durar; assim o desenho não "pisca" ao atirar para trás correndo.
- Regra em `platformerAimController.js`; o tiro tem `velocityX` e `velocityY` (vetor de tamanho 1), então anda na diagonal. `platformerProjectileController.js` move o tiro e a malha (`projectilePool.js`) só inclina o desenho com o `tiltAngle`. O tiro some ao sair do mapa, inclusive por baixo.

## Inimigo que rasteja no chão (cobra)

Um tipo de inimigo anda pelo chão, como uma cobra, quando tem `locomotion: 'slither'` em `enemyTypes.js` (os valores válidos estão em `ENEMY_LOCOMOTION`; sem o campo, o inimigo anda reto como sempre). O Amaru é o único por enquanto, e todo tipo cujo ator tenha a malha de cobra (`'serpent'` em `ACTOR_MESH_KINDS`) precisa ter `locomotion: 'slither'`: a validação da fase reclama se faltar.

| Campo do tipo | O que é |
|---------------|---------|
| `locomotion` | `'slither'` liga o modo cobra |
| `segmentWidth` | largura, em tiles, da caixa de cada pedaço do corpo (a altura é a `height` do tipo) |

Como funciona (`platformerSlitherController.js`, constantes em `config/platformer/slither.js`):

- O inimigo continua andando só no eixo x em direção à jogadora (`platformerEnemyController.js`). Cada pedaço do corpo (`actor.segments`, uma lista de `{ offsetX, y }`) fica num x fixo em relação a ele e procura o chão sob o SEU próprio x no mapa de tiles.
- A altura de cada pedaço segue o chão com suavidade (`SLITHER_GROUND_FOLLOW_RATE`, calculada com `delta`, então muitos quadros pequenos dão o mesmo resultado de um quadro grande). Sem gravidade e sem pulo: cada pedaço sobe ou desce o degrau na sua vez, quando chega nele.
- Procura o chão a partir de `SLITHER_LOOK_UP_ROWS` (2) tiles acima do pedaço. Um degrau de até 2 tiles é um degrau normal; uma parede mais alta é escalada aos poucos, nunca atravessada de uma vez. Onde não há chão (buraco), o pedaço mantém a altura. Nas bordas do mapa vale a coluna mais próxima.
- Não ponha teto nem plataforma baixa (até 3 linhas acima do chão) no caminho de um inimigo que rasteja: como ele procura o chão a partir de `SLITHER_LOOK_UP_ROWS` tiles acima, o pedaço pode subir em cima dessa plataforma em vez de ficar no chão. Deixe a faixa por onde ele passa livre, ou use plataformas bem mais altas.
- O `y` do ator é o do pedaço do meio. Ao ser movido por `teleport` numa cutscene, os pedaços são colocados no chão na hora (`placeSlitherOnGround`), para não "deslizarem" pela tela. Num passo `moveActor` os pedaços acompanham o chão a cada quadro, como no jogo.
- Acerto: cada pedaço tem a própria caixa (`getPlatformerEnemyHitBoxes`). O tiro que acerta qualquer pedaço conta, e o dano de contato vem de qualquer pedaço. Inimigos que não rastejam têm uma caixa só, como antes.
- A malha `serpentMesh.js` só aplica as posições calculadas no controller (a cobra é simétrica, então não espelha pelo lado em que olha).

## Ator desenhado que flutua e inimigo que acompanha o chão

- **Ator `floating`:** uma entrada de `DRAWN_ACTORS` com `floating: true` (o disco voador, `discoVoador`) não sofre gravidade (`settleActorsOnGround` o ignora) e continua trocando de quadro mesmo parado, para as luzes piscarem. Só se mexe por cutscene (`moveActor` com `y`, `teleport`). A regra mora em `isFloatingPlatformerActor` (`platformerAnimationController.js`).
- **Inimigo `followsGround`:** um tipo de `enemyTypes.js` com `followsGround: true` (usado nas fases 5, 6 e 7) anda em x como todos, mas a cada quadro procura o chão sob o próprio x, a partir de `ENEMY_GROUND_LOOK_UP_ROWS` (2) tiles acima dele, e ajusta o `y`. Assim sobe e desce degraus de até 2 tiles em vez de atravessar o terreno. Sem o campo, nada muda (as fases 1 a 4 não usam). Regra em `stayOnGround`, no `platformerEnemyController.js`.

- **Inimigo que pula (`leap`):** um tipo de `enemyTypes.js` com `leap: { cooldownSeconds, triggerDistance, durationSeconds, height }` (todos números maiores que zero; a validação confere) salta em arco até o x da jogadora quando ela está a `triggerDistance` tiles ou menos, mais longe que o `stopDistance`, e o tempo de espera acabou (`cooldownSeconds`, que só conta com o inimigo visível, e começa cheio). O salto dura `durationSeconds`, sobe `height` tiles no ponto mais alto e termina no chão (o `followsGround` reajusta a altura). Sem o campo, nada muda. Regra em `platformerLeapController.js`; o `src/config/platformer/leap.js` guarda a constante do arco. Só a Sabrina usa (fase 7).

## Fase 1 (drive-in) e o robô

- Mapa de 100 colunas (cerca de 4 telas). A jogadora nasce à esquerda; carros, a van e a barraca de pipoca são plataformas. Carros e barraca têm 2 tiles de altura; a van tem 3, mas fica entre dois carros, então dá para subir degrau a degrau (o acompanhante também sobe). A telona fica no fim, à direita.
- O vão de 5 tiles entre o carro amarelo e a barraca se cruza com o pulo (simples ou duplo, testado em `tests/config/platformerLevel1Playable.test.js`).
- Arma da fase: `popcorn` (em `weapons.js`).
- Roteiro em dois momentos: a `intro` (início da fase, câmera passeia até a telona) e o gatilho `robotEntrance`, que dispara quando ela passa do x = 60. O robô não fala: a câmera vai para perto da telona, o chão treme (ela e o `eu` tremem e saem pedrinhas do chão), o robô aparece em x = 76 (`ROBOT_EMERGE_X`, também o ponto de nascimento dele em `level1.js`) e sai do chão com o `animate` `emerge` enquanto um monte de pedras e torrões voa (`burst` do efeito `rocks`), mais um punhado de pedras quando ele termina de subir. Depois ele vira para ela, a câmera mostra o confronto e ela reage. Não há cena de metade da vida: a luta segue sem pausa.
- Robô (`robot` em `enemyTypes.js`, nome "Robô"): vida `POPCORN_DAMAGE * ROBOT_SHOTS_TO_DEFEAT` (16 tiros de pipoca), anda a 2,6 tiles/s, dano de contato 12 com recarga de 1,5 s, caixa de colisão de 2,4 x 4,2 tiles (dá para passar por cima com o pulo duplo, ou do teto de um carro). Cada tipo de inimigo define a própria animação de derrota (`defeatAnimation` e `defeatSeconds`): a taturana usa `fall`, o robô usa `collapse` (tomba para trás e some piscando).
- O robô é desenhado em dois quadros de passo (`robotStepA` e `robotStepB`, em `sprites/robotSprites.js`) e montado em `src/objects/steppedEnemyMesh.js`, a malha genérica de inimigo desenhado em quadros de passo (kind `stepped` em `ACTOR_MESH_KINDS`). Para criar outro inimigo assim, basta um tipo em `enemyTypes.js` com `spriteIds` (um por quadro) e `stepSeconds`, e o ator com kind `stepped`. A altura do balanço do passo é o campo opcional `stepBobHeight` do tipo (padrão `DEFAULT_STEP_BOB_HEIGHT`, em `animation.js`). Quem escolhe o quadro e calcula o balanço é o `platformerAnimationController`, a partir do `stepSeconds` do tipo: o quadro fica em `actor.frameIndex` e o balanço sai de `getPlatformerStepBob`; o object só mostra o quadro e aplica o balanço pedidos. A taturana e o robô compartilham `src/objects/drawnActorBody.js` (posição, giro, espelhamento e cor de dano) e o contador `actor.walkCycleTime`, que só avança enquanto o inimigo anda.

## Fase 2 (churrasqueira) e a taturana

- Mapa com casa, jardim, piscina (água que tira vida) e mata ao fundo. A jogadora nasce à esquerda, perto da casa.
- Arma da fase: `skewer` (espetinho, em `weapons.js`).
- Gatilho `proposal`: ao chegar nos bancos (x entre 76 e 98) a cutscene do pedido roda, a taturana entra e a luta começa.
- Taturana (`caterpillar` em `enemyTypes.js`): 20 de vida, desenhada como cabeça e corpo repetido em `sprites/caterpillarSprites.js` e montada em `src/objects/caterpillarMesh.js`. A onda do corpo usa `actor.walkCycleTime`.

## Fase 3 (a volta do show) e os bandidinhos

- Mapa de 100 colunas, noite urbana. A jogadora nasce à esquerda, em frente à casa de show: `showVenue` (fachada com o letreiro neon "DOJA CAT"), `showStage` (palco com telão de LED, treliça, holofotes, caixas de som e feixes de luz) e `dojaCatOnStage` (a Doja Cat em cima do palco, a 20 px do chão, acenando com o microfone). A placa de gato neon `neonCatSign` fica acima do telhado e as luzes rosa, ciano e roxas piscam em `lights`. A ordem dos `props` importa: casa, palco, Doja Cat. Prédios em duas camadas de parallax (`cityFar`, `cityNear`, que usam as ordens de desenho `farForest` e `nearForest` de `view.js`).
- Carros estacionados são plataformas, como na fase 1: sprites `carRed`, `carYellow`, `carWhite` e `carBlue` com bloco invisível sólido (`c`, com `shotsPass: true`) de 2 tiles de altura. Os carros ficam nas colunas 17-20, 23-26, 32-35 e 46-49.
- O vão de 5 tiles entre o carro amarelo (até a coluna 26) e o carro branco (a partir da 32) se cruza por cima com o pulo (simples ou duplo). Quem desce do carro amarelo segue pelo chão e sobe no carro branco com um pulo simples (testado em `tests/config/platformerLevel3Playable.test.js`).
- Poças de bueiro: água `hazard: true` (`W` e `w`) com 3 tiles de largura, nas colunas 40-42 e 60-62, com pontas de calçada (`R` e `L`). Atravessam-se com um pulo simples saindo da beirada.
- Ponto de ônibus fechado (`busStop`, colunas 50-55): só o teto é plataforma (bloco `c` na linha de altura 5, topo em y = 6). Sobe-se pelo carro azul vizinho, com um pulo a partir do teto do carro (y = 5). Por baixo do teto só se entra a pé, pela direita.
- Arena: colunas 65-98, chão livre (sem carros, teto ou água; testado).
- Arma da fase: `pistol` (pistolinha, em `weapons.js`), com o projétil `pistolShot` (`sprites/pistolSprites.js`, uma balinha amarela clara de 7 x 4 px). O dano da arma está em `PISTOL_DAMAGE`.
- Elenco: jogadora `ela`, acompanhante `eu1`, figurantes `carro1` (o carro do Agune, ator desenhado `carroAgune`, escondido no x = 99,6, na borda direita do mapa) e `agune1` (`npcs`, escondido no x = 89,4, ao lado da porta do carro, até a vitória; ele vem depois do carro na lista para ser desenhado na frente dele) e cinco inimigos `bandido1` a `bandido5` (escondidos entre os x = 90 e 98).
- Roteiro em três momentos, com poucas falas:
  - `intro`: fade do preto, três passos `narrate` (sem nome na caixa), a câmera passeia pela rua e volta a seguir. Nenhuma fala de personagem.
  - gatilho `banditEntrance` (ela passa do x = 65): a câmera vai para a direita, os cinco aparecem (`setVisible`) e entram andando ao mesmo tempo, cada um para um x diferente (`moveActor` dentro de um `parallel`). O `bandido1` diz "PASSA O CELULAR!", o `eu` diz "Eu lembro bem como você salvou a gente deles!!" e a câmera volta a seguir.
  - `victory`: espera a queda dos bandidos (`DEFEAT_FALL_SECONDS`), ela fala, a tela vai para o preto, ela e o `eu` são reposicionados com `teleport` (virados para a direita), o carro é mostrado e a câmera fixada com `cameraPan` de 0 segundo, e a tela volta. O carro entra pela direita dirigindo (`moveActor` em duas partes, rápido e depois freando) e para em `CAR_STOP_X`; só então o Agune aparece ao lado da porta (`setVisible`), anda até eles (`moveActor`) dizendo "Chegou a carona!!", e os dois comemoram (`hop` de cada um, com o "Aeee!" do `eu` e depois o dela). As posições do carro e da porta ficam em `level3Cast.js`. O carro nasce na borda do mapa e a câmera da cena fica em x = 83, então em telas de proporção normal ele só aparece quando já está andando; em telas muito largas ele pode ser visto parado na borda direita por um instante.
- Bandido (`bandit` em `enemyTypes.js`): do tamanho da jogadora, um pouco mais alto (caixa de colisão de 0,9 x 1,5 tiles contra 0,8 x 1,15 dela). Vida `PISTOL_DAMAGE * 2`, então morre com 2 tiros. Anda a 3,2 tiles/s, dano de contato 8 com recarga de 1,2 s, derrota `fall` de `DEFEAT_FALL_SECONDS`, como a taturana. Desenhado em dois quadros de passo de 24 x 29 px (`banditStepA` e `banditStepB`, em `sprites/banditSprites.js`) e montado pela mesma malha genérica `stepped` do robô; o ator `bandido` entra em `ACTOR_MESH_KINDS` (`stepped`) e em `ACTOR_NAME_KEYS` (`banditName`, "Bandido"). O balanço do passo é o `stepBobHeight` do tipo.
- O objetivo `defeatAllEnemies` só termina quando os cinco morrem, mesmo os que ainda estão escondidos.
- Para testar a fase sem jogar as anteriores, abra `?debug`: em cada fase, depois da intro, a tecla `V` conclui a fase; passe pelas mensagens de vitória para chegar à fase 3.

## Fase 4 (a Montanha Colorida) e o Amaru

- Mapa de 100 colunas, de dia. A jogadora nasce à esquerda, em x = 7, e a trilha sobe em degraus: chão em 2 (colunas 0-15), 3 (16-25), 4 (26-35), 5 (36-55), 6 (56-65), 7 (66-71) e o platô em 8 (72-99, com neve no topo). Cada degrau tem no máximo 2 tiles, para o acompanhante subir também. A câmera sobe sozinha quando ela pula alto no platô (ver "Câmera na vertical").
- Duas pedras de 2 tiles (colunas 39-44 e 50-55, topo em y = 7) têm um vão de 5 tiles entre elas, que se cruza por cima com o pulo. É opcional: dá para passar pelo chão do vão. Testado em `tests/config/platformerLevel4Playable.test.js`.
- Fundo: `LEVEL4_LAYERS` (céu `daySkyBands`, `dayClouds`, `snowPeaks`, `rainbowMountain`, `punaHills`), que reaproveita as ordens de desenho `sky`, `stars`, `moon`, `farForest` e `nearForest` de `view.js` (é dia, então não há estrelas nem lua). `tileTint: DAY_TILE_TINT` e `lights: []`. Props: alpacas (`alpacaCream`, `alpacaBrown`), apachetas e a placa `summitSign` ("VINICUNCA 5200 m", escrita com a fonte de pixel de `sprites/pixelFont.js`, a mesma do letreiro da fase 3). As cores de faixa do arco-íris e da montanha ficam em `sprites/andeanPalette.js`.
- Ar rarefeito: `thinAir: { lifeLossPerSecond: 0.5, minLife: 35 }`. O `platformerThinAirController` roda a cada quadro fora de cutscene, usa `delta` e nunca leva a vida abaixo do piso (o ar sozinho não mata). Acima do piso de 35, a tela de pouca vida (vinheta) não aparece por causa do ar.
- Arma da fase: `sling` (huaraca, em `weapons.js`), dano `SLING_DAMAGE`, tiro `slingPebble` (pedrinha cinza de 5 x 4 px, `sprites/slingSprites.js`).
- Elenco: jogadora `ela`, acompanhante `eu1`, figurante `senhora1` (`npcs`, escondida no x = 73,4 até a cutscene) e o chefe `amaru1` (escondido no x = 94).
- Amaru (`amaru` em `enemyTypes.js`): vida `SLING_DAMAGE * AMARU_SHOTS_TO_DEFEAT` (20 tiros, uns 12 segundos de luta), anda a 2,4 tiles/s, dano 5 com recarga de 1,4 s, derrota `fall` de `DEFEAT_FALL_SECONDS`. Desenhado como `amaruHead` (cabeça, 48 x 34 px) e `amaruBody` (segmento, 32 x 32 px) e montado por `src/objects/serpentMesh.js`, kind `serpent` em `ACTOR_MESH_KINDS`: cinco segmentos de corpo e uma cabeça em cada ponta, a de trás espelhada. As posições dos pedaços (`SERPENT_PIECE_OFFSETS`) e a ondulação pequena do corpo (`SERPENT_WAVE_HEIGHT`) ficam em `animation.js`. Ele rasteja no chão (ver "Inimigo que rasteja no chão").
- Carro do Agune: ator desenhado como dados, igual à senhora (`DRAWN_ACTORS.carroAgune`, kind `stepped`, nome `aguneCarName`). Os quadros `aguneCarStepA` e `aguneCarStepB` (em `sprites/carSprites.js`, mesma carroceria verde de `carGreen`, olhando para a direita) só trocam o desenho das rodas, então ele "dirige" sozinho quando anda (`moveActor`) e tem o balanço do passo (`stepBobHeight`); parado, fica no último quadro. Como é um `npc`, os inimigos e os tiros o ignoram. Para criar outro veículo ou figurante assim: sprites em `sprites/`, uma entrada em `DRAWN_ACTORS`, o kind `stepped` e o nome em `ACTOR_NAME_KEYS`.
- Senhora andina: ator desenhado como dados, sem atlas. `DRAWN_ACTORS.senhora` (em `actors.js`) lista os quadros de passo (`andeanWomanStepA` e `andeanWomanStepB`) e o balanço; o ator entra em `ACTOR_MESH_KINDS` como `stepped` e em `ACTOR_NAME_KEYS` (`andeanWomanName`, "Senhora"). O `platformerAnimationController` escolhe o quadro pelo `getPlatformerStepLook`, que olha primeiro `PLATFORMER_ENEMY_TYPES` e depois `DRAWN_ACTORS`. Para criar outra figurante desenhada: um sprite por quadro em `sprites/`, uma entrada em `DRAWN_ACTORS` e o kind `stepped`.
- Roteiro em quatro momentos:
  - `intro`: fade do preto, três narrações, a câmera passeia até o platô e volta a seguir.
  - gatilho `amaruEntrance` (ela chega ao x = 74): a câmera vai à direita, narração, o Amaru aparece (`setVisible`), treme, entra e diz "Aqui em cima, o ar é meu.".
  - gatilho `munaRescue` (`enemyLifeBelow` do `amaru1`, metade da vida, uma vez só): a cena é feita com a tela preta e `teleport`, para ser igual onde quer que a luta esteja. Ela senta (`setPose` `sitting`), o `eu` se desespera, a senhora aparece e entra (`setVisible`, `moveActor`), oferece a muña, narração, `restoreLife` (`target: 'player'`), ela levanta (`setPose` `standing`) e a senhora sai e some.
  - `victory`: espera `DEFEAT_FALL_SECONDS`, a câmera e os dois caminham até a placa, ela e o `eu` falam e a tela vai para o preto.
- O objetivo `defeatAllEnemies` termina quando o Amaru morre. Testado com o controlador real de objetivo.

## Fase 5 (Praia da Baleia) e os robôs disfarçados

- Mapa de 100 colunas por 14 linhas, de dia, sem degrau maior que 1 tile: chão em 3 (colunas 0-23, 32-47 e 58-99) e duas dunas de 1 tile em 4 (24-31 e 48-57). Uma pedra de 2 tiles (colunas 38-41, glifo `r`, bloco sólido invisível, como os carros da fase 1) é plataforma opcional. A arena é o chão plano de 58 a 99; o quiosque fica na coluna 70, logo antes do gatilho (x = 74).
- Os tiles do atlas são de terra, então a areia vem de tiras desenhadas (`sandStripA` e `sandStripB`, 2 colunas por 3 linhas) postas como `props` de ordem `frontProps` por cima do chão, no mesmo esquema do calçamento da fase 6. `tileTint: BEACH_TILE_TINT`.
- Lição da câmera: ela fica ancorada em `y` = 1, então a areia (chão em 3) aparece em só duas linhas, e ela mostra pelo menos até `y` = 13,7. Coqueiros e guarda-sóis ficam abaixo disso; o teste confere.
- Fundo: `LEVEL5_LAYERS` (céu `daySkyBands` e `dayClouds`, reaproveitados da fase 4, `coastHills` com os morros verdes da mata atlântica e `beachSea`, o mar com faixa de espuma embaixo, que repete sem emenda). Props: guarda-sóis (`beachUmbrellaRed`, `beachUmbrellaBlue`, `beachUmbrellaYellow`), coqueiros (`coconutPalmTall`, `coconutPalmShort`), canga, cadeira, pedra e quiosque (`beachKiosk`).
- Arma da fase: `waterGun` (pistola d'água), gota `waterDrop`, dano `WATER_GUN_DAMAGE`; velocidade e recarga iguais às da funda e da lasca de quartzito.
- Elenco, todo em `level5Cast.js`:
  - os cinco amigos parados perto do início (`reinaldo1`, `isa1`, `kayna1`, `rodrigo1`, `duda1`): `isa` e `kayna` são atores de atlas, `duda`, `reinaldo` e `rodrigo` são atores desenhados (`DRAWN_ACTORS`, dois quadros de passo em `beachFriendSprites.js`); o Rodrigo é amigo normal, sem robô, e faz tudo o que Isa e Kaynã fazem;
  - três caranguejos (`caranguejo1` a `caranguejo3`, tipo `crab`: 2 tiros, dano 6, devagar, vermelho, `followsGround`);
  - dois robôs escondidos na arena (`roboDuda1` e `roboReinaldo1`, tipos `disguisedRobotDuda` e `disguisedRobotReinaldo`).
  - A vitória é `defeatAllEnemies`, então os caranguejos também contam. Eles nunca travam a fase: o inimigo acorda quando a distância horizontal até a jogadora fica menor que o `aggroRange` (12) e depois persegue para sempre, e o caminho até a arena obriga a passar por cada um (teste em `platformerLevel5Playable.test.js`).
- Robôs disfarçados: os dois tipos usam o mesmo bloco de dados (`BEACH_ROBOT_TYPE` em `enemyTypes.js`): vida `WATER_GUN_DAMAGE * BEACH_ROBOT_SHOTS_TO_DEFEAT` (6 tiros cada, 12 no total), dano de contato 5, 2,4 tiles/s, `followsGround`, derrota `fall`. Só o desenho muda: o corpo cinza e o visor vermelho são iguais, e cada um leva o cabelo da pessoa que substitui (`beachHairRects.js`), em cima do molde de corpo `beachFigureShape.js`.
- A proteção da Isa e do Kaynã é só narrativa: o motor não tem regra de proteção. Eles ficam sentados (`setPose`) junto do quiosque, à esquerda da jogadora, e os robôs entram pela direita.
- O objetivo `defeatAllEnemies` termina quando os três caranguejos e os dois robôs morrem.
- Roteiro em três momentos:
  - `intro`: fade do preto, duas narrações, sem falas, a câmera passeia pela praia e volta a seguir.
  - gatilho `robotReveal` (`playerInArea`, x de 74 a 100): a tela vai para o preto, os cinco amigos são levados à arena com `teleport` (Isa, Kaynã e Rodrigo ao lado do quiosque, Duda e Reinaldo à direita, todos virados para ela) e a tela volta. Duda e Reinaldo tremem (`shake`) e soltam faíscas (`burst` com `sparks`), a narração diz que havia algo estranho, o `eu` diz que são robôs, os dois somem e os robôs aparecem no mesmo lugar (`setVisible` dentro de um `parallel`, com mais faíscas), Isa, Kaynã e Rodrigo gritam juntos "Protege a gente!" (`say` com `speakerNameKey: 'isaKaynaAndRodrigoName'`), os três se encolhem (`setPose` `sitting`) e a câmera volta a seguir.
  - `victory`: espera `DEFEAT_FALL_SECONDS`, a tela vai para o preto, Isa e Kaynã levantam (`setPose` `standing`) e ela e o `eu` são levados para perto deles com `teleport`, a tela volta, Isa e Kaynã pulam de alegria e ela diz "Ninguém mexe com os meus amigos."; a tela vai para o preto.
- Testes: `tests/config/platformerLevel5.test.js` (dados), `tests/config/platformerLevel5Playable.test.js` (jogo, inclusive a derrota por contato dos robôs) e o efeito `sparks` em `tests/controllers/platformerParticleController.test.js`. O único ajuste de motor foi o campo opcional `speakerNameKey` do passo `say`, em `dialogueController`, `platformerStepChecksController` e `platformerCutscenePresentationStepsController`.

## Fase 6 (São Thomé das Letras) e o ET

- Mapa de 100 colunas por 16 linhas, ao entardecer. Chão em 2 (colunas 0-13), um poço raso de 1 tile em 1 (14-21, a cachoeira cai nele), 2 (22-29), 3 (30-37), 4 (38-45), 5 (46-57) e o morro plano em 6 (58-99, a arena). Cada degrau tem no máximo 2 tiles. Os tiles do atlas são todos de terra, então o aspecto de pedra vem de tiras desenhadas (`cobbleStripA` e `cobbleStripB`, 2 colunas de largura e 2 linhas de altura) postas como `props` de ordem `frontProps` por cima das duas linhas de cima do chão. O poço não tem água de verdade: a água faz parte do desenho da cachoeira (`waterfallA` e `waterfallB`) e não fere.
- Lição da câmera: ela é ancorada embaixo e só mostra de `y` ≈ -0,3 até 13,7 (14 tiles de altura); só sobe quando a cabeça da jogadora chega a 2 tiles do topo. Por isso o morro final foi baixado para `y = 6` e o disco voador paira em `y = 10,2`: com o morro em 8 e o disco em 13 eles saíam da tela. Ao desenhar cenário alto ou cutscene no céu, confira os `y` dentro dessa faixa.
- Fundo: `LEVEL6_LAYERS` (céu `duskSkyBands` em degradê de azul a laranja, comprimido na faixa visível; `duskClouds`; `serraFar`; `crossHill`, o morro com casinhas e a cruz, que não repete e tem `offsetX` calculado para aparecer inteiro na câmera da arena; `hillTown`). Props: cachoeira, casinhas e lojinhas (`houseSalmon`, `houseTeal`, `houseLilac`, `shopMustard`, `shopGreen`), lajes de quartzito, a igreja amarela (`yellowChurch`), postes (`streetLamp`, reaproveitado) com luzes quentes e a cruz do topo (`hilltopCross`). `tileTint: DUSK_TILE_TINT`.
- Arma da fase: `quartzChip` (lasca de quartzito, `QUARTZ_CHIP_DAMAGE`, mesma velocidade e recarga da funda).
- Elenco, todo em `level6Cast.js`: os quatro amigos (`amigo1` a `amigo4`, atores `amigoAmarelo`, `amigoMarrom`, `amigoCubo`, `amigoDourado`, quadros 6-7, 9-10, 11-12 e 13-14 do atlas `characters`, que ela, o `eu` e o Agune não usam; nome "Amigo"), cinco ETzinhos, o disco voador `disco1` e o chefe `et1`.
- ETzinho (`etzinho`): vida `QUARTZ_CHIP_DAMAGE * ETZINHO_SHOTS_TO_DEFEAT` (2 tiros), dano e recarga do bandido, `followsGround`, derrota `fall`; malha `stepped` com `etzinhoStepA` e `etzinhoStepB`.
- ET (`et`): vida `QUARTZ_CHIP_DAMAGE * ET_SHOTS_TO_DEFEAT` (20 tiros), anda a 2,4 tiles/s, dano 5 como o Amaru, `followsGround`, derrota `fall`; malha `stepped` com `etStepA` e `etStepB`. Nenhum dos dois fala.
- Roteiro:
  - `intro`: fade do preto, duas narrações, uma fala do `eu` e uma dela, a câmera passeia pela ladeira e volta a seguir.
  - gatilho `saucerEntrance` (`playerInArea`, x de 74 a 100): a câmera vai à arena, o disco voador é posto no céu (`teleport`), mostrado (`setVisible`) e desce com `moveActor` com `y`, o ET aparece (`setVisible`) e pula, narração "A lenda era verdade." e a câmera volta a seguir.
  - `victory`: espera `DEFEAT_FALL_SECONDS`, o disco voador vai embora com `moveActor` e some, ela fala, a tela vai para o preto, os quatro amigos e os dois são reposicionados com `teleport`, a tela volta, o `eu` fala enquanto os amigos pulam (`parallel`), e a tela vai para o preto.
- Testes: `tests/config/platformerLevel6.test.js` (dados), `tests/config/platformerLevel6Playable.test.js` (jogo) e os dos recursos novos do motor nos testes dos controllers.

## Fase 7 (2026, show da Sabrina Carpenter) e os dançarinos

- Mapa de 100 colunas por 16 linhas, noite de festival (mesmo desenho da fase 3: chão em 3, duas poças de 3 tiles nas colunas 40-42 e 60-62, arena livre a partir da coluna 64). `tileTint` padrão (noite).
- Obstáculos no lugar dos carros: pilhas de cases (`flightCasesPink`, `flightCasesGreen`) e de caixas de som (`speakerTowerGreen`, `speakerTowerPink`), todas de 4 x 2 tiles, nas colunas 17-20, 23-26, 32-35 e 46-49, com tiles invisíveis `c` (com `shotsPass`), e o food truck (`foodTruck`, 6 x 3 tiles, colunas 50-55) no lugar do ponto de ônibus: sólido inteiro, teto em y = 6, a um degrau de 1 tile do teto das caixas vizinhas (y = 5). O vão de 5 tiles entre as caixas e os cases se cruza com o pulo simples ou duplo (testado em `platformerLevel7Playable.test.js`).
- Fundo: `LEVEL7_LAYERS` (céu `skyBands`, `stars`, `searchBeams` com os feixes de holofote em parallax lento, e as cidades `cityFar` e `cityNear` da fase 3). Postes `streetLamp` acesos.
- O palco fica NO FIM do mapa, ao fundo da arena: `sabrinaStage` centrado em x = 90 (16 x 10 tiles, de x = 82 a 98), o letreiro `sabrinaSign` (6 tiles acima do chão, no meio do palco) e luzes (`lights`) rosa, roxas e verdes. A altura do palco é 10 tiles, que cabe na faixa que a câmera sempre mostra (até y = 13,7). O andar de cima do palco está 4 tiles acima do chão (`STAGE_DECK_HEIGHT_TILES`, em `level7Cast.js`): é onde a Sabrina canta.
- Arma da fase: `pistol`, a mesma da fase 3.
- Elenco, todo em `level7Cast.js`: a cantora `sabrinaPalco1` (`npcs`, ator `sabrinaCantando`, `floating`, visível desde o começo em x = 90, y = 7), a inimiga `sabrina1` (escondida em x = 88, no chão) e os quatro dançarinos `dancarino1` a `dancarino4` (escondidos nas laterais do palco, x = 83,8, 85,2, 94,8 e 96,2).
- Sabrina (`sabrina`): vida `PISTOL_DAMAGE * 6` (6 tiros), 2,6 tiles/s, dano 6 com recarga de 1,4 s, caixa de 0,95 x 1,75 tiles (um pouco maior que a jogadora), `followsGround`, derrota `fall`, e `leap: { cooldownSeconds: 3, triggerDistance: 6, durationSeconds: 0.8, height: 2.6 }`. Quadros `sabrinaStepA` e `sabrinaStepB` (28 x 34 px, malha `stepped`); a cantora usa `sabrinaSingingA` e `sabrinaSingingB` (microfone na boca).
- Dançarinos (`dancer` e `dancerAlt`, mesmo bloco `DANCER_TYPE`): 2 tiros, 3,2 tiles/s, dano 8, `followsGround`, sem `leap`. `dancer` tem cabelo comprido escuro, top preto e short rosa; `dancerAlt` tem cabelo curto loiro, top rosa e short preto.
- Roteiro em três momentos, com poucas falas:
  - `intro`: fade do preto, duas narrações ("2026. Show da Sabrina Carpenter." e "Dessa vez, até a volta tava planejada."), a câmera passeia até o palco, onde a Sabrina canta lá em cima, e volta a seguir.
  - gatilho `sabrinaEntrance` (`playerInArea`, x de 72 a 100, uma vez só): a câmera vai para o palco, narração "...mas ninguém planejou isso.", a Sabrina diz "Please, please, please!", desce do andar de cima até o chão da arena (`moveActor` com `y`), é trocada pela inimiga no mesmo lugar (`setVisible`), os quatro dançarinos aparecem nas laterais e andam até seus lugares (`parallel`, junto de um pulo da Sabrina), e a câmera volta a seguir.
  - `victory`: espera a queda dos inimigos, ela diz "Melhor show da vida!" enquanto os dois pulam de alegria, e a tela vai para o preto.
- Mensagens: vitória "Show salvo!" / "E dessa vez a volta pra casa foi tranquila."; derrota "Sem bis..." / "Tenta de novo, a Sabrina tá esperando!".
- Testes: `tests/config/platformerLevel7.test.js` (dados) e `tests/config/platformerLevel7Playable.test.js` (jogo, inclusive o pulo da Sabrina e as cutscenes).
