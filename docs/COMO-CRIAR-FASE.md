# Como criar uma fase (plataforma 2D pixel art)

O jogo é uma plataforma 2D de lado, em pixel art. O modo debug abre com `?debug` na URL (ex.: `http://localhost:5173/?debug`): mostra FPS e `renderer.info`, e libera as teclas de teste `V` (vitória) e `L` (derrota) durante a fase.

Analogia com o back-end: a fase é um arquivo de seed. Os controllers `platformer*Controller.js` são as regras de negócio que leem esse seed.

## Onde fica cada coisa

| O quê | Arquivo |
|-------|---------|
| Dados da fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/level1.js`, `level2.js` e `level3.js`, com os arquivos vizinhos (`Map`, `Backdrop`, `Cutscenes`) |
| Lista de fases, na ordem em que são jogadas (`[level1, level2, level3, level4]`, depois a tela de fim) | `src/config/platformer/levels/index.js` |
| Física (gravidade, pulo, pulo duplo, coyote time, buffer) | `src/config/platformer/physics.js` |
| Câmera, zoom, ordem de desenho, cores da noite e do dia (`NIGHT_TILE_TINT`, `DAY_TILE_TINT`) | `src/config/platformer/view.js` |
| Quadros dos personagens, atores desenhados (`DRAWN_ACTORS`), papéis e nomes dos atores | `src/config/platformer/actors.js` |
| Inimigos, armas, animações | `enemyTypes.js`, `weapons.js`, `animation.js` na mesma pasta |
| Desenhos em dados (casa, banco, taturana, robô, bandido, carros, telona, barraca de pipoca, casa de show com palco, Doja Cat, ponto de ônibus, prédios, tiro da pistolinha, Amaru, senhora andina, alpacas, apachetas, placa do topo, pedrinha da funda, céu de dia, nuvens, picos nevados, montanha colorida, lua, mata, morros) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` |
| Textos pt-BR | `src/config/texts.js` |
| Física dos corpos | `src/controllers/platformerBodyController.js` |
| Leitura do mapa ASCII | `src/mappers/tileMapMapper.js` + `src/controllers/platformerMapController.js` |
| Cutscenes | `src/controllers/platformerCutscene*Controller.js` |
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
5. Passos de cutscene (o `actorId` pode ser o `id` de um `npcs`, `companions` ou `enemies`, ou o nome do ator): `say`, `narrate`, `wait`, `parallel`, `fade`, `face`, `moveActor` (só `x`), `teleport` (`x` e `y`), `animate` (`hop`, `shake`, `fall`, `collapse`), `setVisible`, `setPose`, `restoreLife`, `cameraPan` (`x`) e `cameraFollow`.
   - `say`: `{ type: 'say', actorId, textKey, seconds? }` mostra a fala com o nome do personagem.
   - `setPose`: `{ type: 'setPose', actorId, pose }` muda a postura de um ator e ela fica até outro `setPose`. As posturas estão em `PLATFORMER_POSES` (`animation.js`): `standing` (em pé) e `sitting` (sentada: o sprite fica mais baixo e largo, devagar, em `POSE_TRANSITION_SECONDS`). Diferente do `animate`, que termina e volta ao normal, a postura dura durante as falas.
   - `restoreLife`: `{ type: 'restoreLife', target }` devolve a vida máxima de quem tem vida. `target` é `'player'` ou o `id` de um inimigo; num ator sem barra de vida (acompanhante, figurante) a validação da fase acusa o erro "o ator X não tem vida". A validação confere se o alvo existe na fase e se ele tem vida.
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

## Cutscene de vitória

A derrota de um inimigo já dispara a animação própria dele (`defeatAnimation` e `defeatSeconds` em `enemyTypes.js`). A cutscene `victory` só espera essa animação terminar e segue com a conversa:

- o primeiro passo é um `wait` com pelo menos o `defeatSeconds` do inimigo (1,4 s para o robô, 0,6 s para a taturana e para os bandidos);
- a cutscene nunca usa `animate` com `fall` ou `collapse`: isso reiniciaria a animação do inimigo que já sumiu e ele piscaria de novo.

`tests/config/platformerLevels.test.js` confere as duas regras para todas as fases.

## Pulo duplo

- A jogadora tem `AIR_JUMPS` pulos extras no ar (hoje 1), com altura `AIR_JUMP_HEIGHT_TILES` (2,5 tiles, menor que o pulo do chão, 3). Tudo em `src/config/platformer/physics.js`.
- O pulo extra só dispara com um aperto novo da tecla. Segurar a tecla não conta, e o buffer de pulo só vale para pular logo ao pousar.
- O pulo do chão e o pulo dentro do coyote time não gastam o pulo extra. Ao pousar, ele volta.
- O pulo extra zera a velocidade vertical antes do impulso, então funciona mesmo caindo rápido.
- Feedback visual: um giro rápido do sprite (`AIR_JUMP_SPIN_SECONDS` em `animation.js`), decidido em `platformerAnimationController.js`.
- O acompanhante só pula do chão e não usa o pulo duplo.

## Fase 1 (drive-in) e o robô

- Mapa de 100 colunas (cerca de 4 telas). A jogadora nasce à esquerda; carros, a van e a barraca de pipoca são plataformas. Carros e barraca têm 2 tiles de altura; a van tem 3, mas fica entre dois carros, então dá para subir degrau a degrau (o acompanhante também sobe). A telona fica no fim, à direita.
- O vão de 5 tiles entre o carro amarelo e a barraca só se cruza com o pulo duplo (testado em `tests/config/platformerLevel1Playable.test.js`).
- Arma da fase: `popcorn` (em `weapons.js`).
- Roteiro em dois momentos: a `intro` (início da fase, câmera passeia até a telona) e o gatilho `robotEntrance`, que dispara quando ela passa do x = 60 (o robô aparece à direita da telona, treme, entra falando e a luta começa).
- Robô (`robot` em `enemyTypes.js`): 32 de vida, anda a 2,6 tiles/s, dano de contato 12 com recarga de 1,5 s, caixa de colisão de 2,4 x 4,2 tiles (dá para passar por cima com o pulo duplo, ou do teto de um carro). Cada tipo de inimigo define a própria animação de derrota (`defeatAnimation` e `defeatSeconds`): a taturana usa `fall`, o robô usa `collapse` (tomba para trás e some piscando).
- O robô é desenhado em dois quadros de passo (`robotStepA` e `robotStepB`, em `sprites/robotSprites.js`) e montado em `src/objects/steppedEnemyMesh.js`, a malha genérica de inimigo desenhado em quadros de passo (kind `stepped` em `ACTOR_MESH_KINDS`). Para criar outro inimigo assim, basta um tipo em `enemyTypes.js` com `spriteIds` (um por quadro) e `stepSeconds`, e o ator com kind `stepped`. A altura do balanço do passo é o campo opcional `stepBobHeight` do tipo (padrão `DEFAULT_STEP_BOB_HEIGHT`, em `animation.js`). Quem escolhe o quadro e calcula o balanço é o `platformerAnimationController`, a partir do `stepSeconds` do tipo: o quadro fica em `actor.frameIndex` e o balanço sai de `getPlatformerStepBob`; o object só mostra o quadro e aplica o balanço pedidos. A taturana e o robô compartilham `src/objects/drawnActorBody.js` (posição, giro, espelhamento e cor de dano) e o contador `actor.walkCycleTime`, que só avança enquanto o inimigo anda.

## Fase 2 (churrasqueira) e a taturana

- Mapa com casa, jardim, piscina (água que tira vida) e mata ao fundo. A jogadora nasce à esquerda, perto da casa.
- Arma da fase: `skewer` (espetinho, em `weapons.js`).
- Gatilho `proposal`: ao chegar nos bancos (x entre 76 e 98) a cutscene do pedido roda, a taturana entra e a luta começa.
- Taturana (`caterpillar` em `enemyTypes.js`): 20 de vida, desenhada como cabeça e corpo repetido em `sprites/caterpillarSprites.js` e montada em `src/objects/caterpillarMesh.js`. A onda do corpo usa `actor.walkCycleTime`.

## Fase 3 (a volta do show) e os bandidinhos

- Mapa de 100 colunas, noite urbana. A jogadora nasce à esquerda, em frente à casa de show: `showVenue` (fachada com o letreiro neon "DOJA CAT"), `showStage` (palco com telão de LED, treliça, holofotes, caixas de som e feixes de luz) e `dojaCatOnStage` (a Doja Cat em cima do palco, a 20 px do chão, acenando com o microfone). A placa de gato neon `neonCatSign` fica acima do telhado e as luzes rosa, ciano e roxas piscam em `lights`. A ordem dos `props` importa: casa, palco, Doja Cat. Prédios em duas camadas de parallax (`cityFar`, `cityNear`, que usam as ordens de desenho `farForest` e `nearForest` de `view.js`).
- Carros estacionados são plataformas, como na fase 1: sprites `carRed`, `carYellow`, `carWhite` e `carBlue` com bloco invisível sólido (`c`, com `shotsPass: true`) de 2 tiles de altura. Os carros ficam nas colunas 17-20, 23-26, 32-35 e 46-49.
- O vão de 5 tiles entre o carro amarelo (até a coluna 26) e o carro branco (a partir da 32) só se cruza por cima com o pulo duplo. Quem desce do carro amarelo segue pelo chão e sobe no carro branco com um pulo simples (testado em `tests/config/platformerLevel3Playable.test.js`).
- Poças de bueiro: água `hazard: true` (`W` e `w`) com 3 tiles de largura, nas colunas 40-42 e 60-62, com pontas de calçada (`R` e `L`). Atravessam-se com um pulo simples saindo da beirada.
- Ponto de ônibus fechado (`busStop`, colunas 50-55): só o teto é plataforma (bloco `c` na linha de altura 5, topo em y = 6). Sobe-se pelo carro azul vizinho, com um pulo a partir do teto do carro (y = 5). Por baixo do teto só se entra a pé, pela direita.
- Arena: colunas 65-98, chão livre (sem carros, teto ou água; testado).
- Arma da fase: `pistol` (pistolinha, em `weapons.js`), com o projétil `pistolShot` (`sprites/pistolSprites.js`, uma balinha amarela clara de 7 x 4 px). O dano da arma está em `PISTOL_DAMAGE`.
- Elenco: jogadora `ela`, acompanhante `eu1`, figurante `agune1` (`npcs`, escondido no x = 92 até a vitória) e cinco inimigos `bandido1` a `bandido5` (escondidos entre os x = 90 e 98).
- Roteiro em três momentos, com poucas falas:
  - `intro`: fade do preto, três passos `narrate` (sem nome na caixa), a câmera passeia pela rua e volta a seguir. Nenhuma fala de personagem.
  - gatilho `banditEntrance` (ela passa do x = 65): a câmera vai para a direita, os cinco aparecem (`setVisible`) e entram andando ao mesmo tempo, cada um para um x diferente (`moveActor` dentro de um `parallel`). O `bandido1` diz "PASSA O CELULAR!", o `eu` diz "Eu lembro bem como você salvou a gente deles!!" e a câmera volta a seguir.
  - `victory`: espera a queda dos bandidos (`DEFEAT_FALL_SECONDS`), ela fala, a tela vai para o preto, os três são reposicionados com `teleport` e o `setVisible` revela o Agune, a tela volta, o Agune diz "Chegou a carona!!" e os dois comemoram (`hop` de cada um, com o "Aeee!" do `eu` e depois o dela). A câmera é fixada com `cameraPan` de 0 segundo enquanto a tela está preta.
- Bandido (`bandit` em `enemyTypes.js`): do tamanho da jogadora, um pouco mais alto (caixa de colisão de 0,9 x 1,5 tiles contra 0,8 x 1,15 dela). Vida `PISTOL_DAMAGE * 2`, então morre com 2 tiros. Anda a 3,2 tiles/s, dano de contato 8 com recarga de 1,2 s, derrota `fall` de `DEFEAT_FALL_SECONDS`, como a taturana. Desenhado em dois quadros de passo de 24 x 29 px (`banditStepA` e `banditStepB`, em `sprites/banditSprites.js`) e montado pela mesma malha genérica `stepped` do robô; o ator `bandido` entra em `ACTOR_MESH_KINDS` (`stepped`) e em `ACTOR_NAME_KEYS` (`banditName`, "Bandido"). O balanço do passo é o `stepBobHeight` do tipo.
- O objetivo `defeatAllEnemies` só termina quando os cinco morrem, mesmo os que ainda estão escondidos.
- Para testar a fase sem jogar as anteriores, abra `?debug`: em cada fase, depois da intro, a tecla `V` conclui a fase; passe pelas mensagens de vitória para chegar à fase 3.

## Fase 4 (a Montanha Colorida) e o Amaru

- Mapa de 100 colunas, de dia. A jogadora nasce à esquerda, em x = 7, e a trilha sobe em degraus: chão em 2 (colunas 0-15), 3 (16-25), 4 (26-35), 5 (36-55), 6 (56-65), 7 (66-71) e o platô em 8 (72-99, com neve no topo). Cada degrau tem no máximo 2 tiles, para o acompanhante subir também. A câmera não acompanha na vertical, por isso o platô fica em y = 8 (não sobe mais que isso sem cortar o topo da tela).
- Duas pedras de 2 tiles (colunas 39-44 e 50-55, topo em y = 7) têm um vão de 5 tiles entre elas, que só o pulo duplo cruza por cima. É opcional: dá para passar pelo chão do vão. Testado em `tests/config/platformerLevel4Playable.test.js`.
- Fundo: `LEVEL4_LAYERS` (céu `daySkyBands`, `dayClouds`, `snowPeaks`, `rainbowMountain`, `punaHills`), que reaproveita as ordens de desenho `sky`, `stars`, `moon`, `farForest` e `nearForest` de `view.js` (é dia, então não há estrelas nem lua). `tileTint: DAY_TILE_TINT` e `lights: []`. Props: alpacas (`alpacaCream`, `alpacaBrown`), apachetas e a placa `summitSign` ("VINICUNCA 5200 m", escrita com a fonte de pixel de `sprites/pixelFont.js`, a mesma do letreiro da fase 3). As cores de faixa do arco-íris e da montanha ficam em `sprites/andeanPalette.js`.
- Ar rarefeito: `thinAir: { lifeLossPerSecond: 0.5, minLife: 35 }`. O `platformerThinAirController` roda a cada quadro fora de cutscene, usa `delta` e nunca leva a vida abaixo do piso (o ar sozinho não mata). Acima do piso de 35, a tela de pouca vida (vinheta) não aparece por causa do ar.
- Arma da fase: `sling` (huaraca, em `weapons.js`), dano `SLING_DAMAGE`, tiro `slingPebble` (pedrinha cinza de 5 x 4 px, `sprites/slingSprites.js`).
- Elenco: jogadora `ela`, acompanhante `eu1`, figurante `senhora1` (`npcs`, escondida no x = 73,4 até a cutscene) e o chefe `amaru1` (escondido no x = 94).
- Amaru (`amaru` em `enemyTypes.js`): vida `SLING_DAMAGE * AMARU_SHOTS_TO_DEFEAT` (60 tiros, cerca de meio minuto de luta), anda a 2,4 tiles/s, dano 8 com recarga de 1,4 s, caixa de colisão de 6,6 x 1,9 tiles (um pouco menor que o desenho, por justiça). Derrota `fall` de `DEFEAT_FALL_SECONDS`. Desenhado como `amaruHead` (cabeça, 48 x 34 px) e `amaruBody` (segmento, 32 x 32 px) e montado por `src/objects/serpentMesh.js`, kind `serpent` em `ACTOR_MESH_KINDS`: cinco segmentos de corpo com onda (`actor.walkCycleTime`) e uma cabeça em cada ponta, a de trás espelhada. As constantes da forma (`SERPENT_SEGMENT_COUNT` etc.) ficam em `animation.js`.
- Senhora andina: ator desenhado como dados, sem atlas. `DRAWN_ACTORS.senhora` (em `actors.js`) lista os quadros de passo (`andeanWomanStepA` e `andeanWomanStepB`) e o balanço; o ator entra em `ACTOR_MESH_KINDS` como `stepped` e em `ACTOR_NAME_KEYS` (`andeanWomanName`, "Senhora"). O `platformerAnimationController` escolhe o quadro pelo `getPlatformerStepLook`, que olha primeiro `PLATFORMER_ENEMY_TYPES` e depois `DRAWN_ACTORS`. Para criar outra figurante desenhada: um sprite por quadro em `sprites/`, uma entrada em `DRAWN_ACTORS` e o kind `stepped`.
- Roteiro em quatro momentos:
  - `intro`: fade do preto, três narrações, a câmera passeia até o platô e volta a seguir.
  - gatilho `amaruEntrance` (ela chega ao x = 74): a câmera vai à direita, narração, o Amaru aparece (`setVisible`), treme, entra e diz "Aqui em cima, o ar é meu.".
  - gatilho `munaRescue` (`enemyLifeBelow` do `amaru1`, metade da vida, uma vez só): a cena é feita com a tela preta e `teleport`, para ser igual onde quer que a luta esteja. Ela senta (`setPose` `sitting`), o `eu` se desespera, a senhora aparece e entra (`setVisible`, `moveActor`), oferece a muña, narração, `restoreLife` (`target: 'player'`), ela levanta (`setPose` `standing`) e a senhora sai e some.
  - `victory`: espera `DEFEAT_FALL_SECONDS`, a câmera e os dois caminham até a placa, ela e o `eu` falam e a tela vai para o preto.
- O objetivo `defeatAllEnemies` termina quando o Amaru morre. Testado com o controlador real de objetivo.
