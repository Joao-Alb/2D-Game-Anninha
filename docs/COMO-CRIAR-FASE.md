# Como criar uma fase (plataforma 2D pixel art)

O jogo é uma plataforma 2D de lado, em pixel art. O modo debug abre com `?debug` na URL (ex.: `http://localhost:5173/?debug`): mostra FPS e `renderer.info`, e libera as teclas de teste `V` (vitória) e `L` (derrota) durante a fase.

Analogia com o back-end: a fase é um arquivo de seed. Os controllers `platformer*Controller.js` são as regras de negócio que leem esse seed.

## Onde fica cada coisa

| O quê | Arquivo |
|-------|---------|
| Dados da fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/level1.js` e `level2.js`, com os arquivos vizinhos (`Map`, `Backdrop`, `Cutscenes`) |
| Lista de fases, na ordem em que são jogadas (`[level1, level2]`, depois a tela de fim) | `src/config/platformer/levels/index.js` |
| Física (gravidade, pulo, pulo duplo, coyote time, buffer) | `src/config/platformer/physics.js` |
| Câmera, zoom, ordem de desenho, cores da noite | `src/config/platformer/view.js` |
| Quadros dos personagens, papéis e nomes dos atores | `src/config/platformer/actors.js` |
| Inimigos, armas, animações | `enemyTypes.js`, `weapons.js`, `animation.js` na mesma pasta |
| Desenhos em dados (casa, banco, taturana, robô, carros, telona, barraca de pipoca, lua, mata, morros) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` |
| Textos pt-BR | `src/config/texts.js` |
| Física dos corpos | `src/controllers/platformerBodyController.js` |
| Leitura do mapa ASCII | `src/mappers/tileMapMapper.js` + `src/controllers/platformerMapController.js` |
| Cutscenes | `src/controllers/platformerCutscene*Controller.js` |
| Fluxo da fase | `src/controllers/platformerFlowController.js` |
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
| `playerWeapon` | nome de uma arma de `weapons.js` (opcional) |
| `player` | `{ actorId, x, y, facing }` |
| `companions` | lista de `{ id, actorId, x, y, facing }` que seguem a jogadora |
| `npcs` | lista de `{ id, actorId, x, y, facing, visible }` (opcional): figurantes que ficam parados onde foram colocados e só se mexem por cutscene. Não seguem a jogadora, não levam dano, não são alvo de inimigos nem de tiros e não contam no objetivo. `visible: false` esconde até um `setVisible` |
| `enemies` | lista de `{ id, type, x, y, facing, visible }`, com `type` de `enemyTypes.js` |
| `objective` | `{ type: 'defeatAllEnemies' }` |
| `triggers` | gatilhos que disparam cutscenes |
| `messages` | textos próprios das telas de vitória e derrota (opcional) |
| `cutscenes` | `intro`, `victory`, `defeat` e as cutscenes chamadas pelos gatilhos |

## Criar uma fase

1. Copie `level1Map.js`, `level1Backdrop.js`, `level1Cutscenes.js` e `level1.js` (ou os `level2*`) com outro nome.
2. No mapa, cada texto é uma linha, de cima para baixo. Cada caractere precisa existir na legenda (`.` é vazio). Na legenda: `tileIndex` (número do quadro em `tiles.png`, 20 colunas, contando da esquerda para a direita e de cima para baixo), `solid: true` (bloqueia), `hazard: true` (água: tira vida e devolve ao último chão seguro) e `shotsPass: true` (o tiro atravessa o bloco).
   - Bloco invisível: `tileIndex: null` com `solid: true`. Serve para objetos desenhados como `props` (carros, barraca) que precisam ser plataforma. Na fase 1 a letra `c` é assim e tem `shotsPass: true`, para o carro não virar escudo contra a pipoca.
3. As coordenadas de spawn, props e luzes são em tiles (1 tile = 18 px). `y` é a altura dos pés, contada do fundo do mapa.
4. Gatilhos: `playerInArea` (só `minX` e `maxX`) e `enemyLifeBelow`. O campo `cutscene` do gatilho é o nome de uma cutscene da fase e `once: true` dispara uma vez só.
5. Passos de cutscene (o `actorId` pode ser o `id` de um `npcs`, `companions` ou `enemies`, ou o nome do ator): `say`, `wait`, `parallel`, `fade`, `face`, `moveActor` (só `x`), `teleport` (`x` e `y`), `animate` (`hop`, `shake`, `fall`, `collapse`), `setVisible`, `cameraPan` (`x`) e `cameraFollow`.
6. Registre a fase em `levels/index.js` e rode `npm test`. Erros de roteiro aparecem em português.

## O que a validação confere

`validatePlatformerLevel` roda ao abrir a fase (avisos no console) e nos testes de `tests/config/platformerLevels.test.js`. Ela confere:

- mapa: caracteres fora da legenda e `tileIndex` que não existe no atlas;
- posições de spawn dentro do mapa (jogadora, acompanhantes, figurantes e inimigos);
- atores (inclusive os dos `npcs`) e tipos de inimigo que existem; para cada inimigo usado, os `spriteIds` e a `defeatAnimation` do tipo precisam existir;
- `playerWeapon` existente, com o `spriteId` da arma existente;
- chaves de texto em `texts.js`;
- sprites e ordens de desenho do fundo;
- passos de cutscene (tipo conhecido, bem formado, atores que existem na fase);
- gatilhos (condição conhecida, cutscene existente).

## Cutscene de vitória

A derrota de um inimigo já dispara a animação própria dele (`defeatAnimation` e `defeatSeconds` em `enemyTypes.js`). A cutscene `victory` só espera essa animação terminar e segue com a conversa:

- o primeiro passo é um `wait` com pelo menos o `defeatSeconds` do inimigo (1,4 s para o robô, 0,6 s para a taturana);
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
- O robô é desenhado em dois quadros de passo (`robotStepA` e `robotStepB`, em `sprites/robotSprites.js`) e montado em `src/objects/steppedEnemyMesh.js`, a malha genérica de inimigo desenhado em quadros de passo (kind `stepped` em `ACTOR_MESH_KINDS`). Para criar outro inimigo assim, basta um tipo em `enemyTypes.js` com `spriteIds` (um por quadro) e `stepSeconds`, e o ator com kind `stepped`. A altura do balanço do passo é o campo opcional `stepBobHeight` do tipo (padrão `DEFAULT_STEP_BOB_HEIGHT`, em `animation.js`). Quem escolhe o quadro e calcula o balanço é o `platformerAnimationController`, a partir do `stepSeconds` do tipo: o quadro fica em `actor.frameIndex` e o balanço sai de `getPlatformerStepBob`; o object só mostra o quadro e aplica o balanço pedidos. A taturana e o robô compartilham `src/objects/drawnEnemyBody.js` (posição, giro, espelhamento e cor de dano) e o contador `actor.walkCycleTime`, que só avança enquanto o inimigo anda.

## Fase 2 (churrasqueira) e a taturana

- Mapa com casa, jardim, piscina (água que tira vida) e mata ao fundo. A jogadora nasce à esquerda, perto da casa.
- Arma da fase: `skewer` (espetinho, em `weapons.js`).
- Gatilho `proposal`: ao chegar nos bancos (x entre 76 e 98) a cutscene do pedido roda, a taturana entra e a luta começa.
- Taturana (`caterpillar` em `enemyTypes.js`): 20 de vida, desenhada como cabeça e corpo repetido em `sprites/caterpillarSprites.js` e montada em `src/objects/caterpillarMesh.js`. A onda do corpo usa `actor.walkCycleTime`.
