# Fase em plataforma 2D (protótipo pixel art)

Esta branch (`spike/platformer-2d`) abre o jogo em plataforma 2D de lado, em pixel art. A versão 3D continua no código e abre com `?3d` na URL (ex.: `http://localhost:5173/?3d`). O modo debug é `?debug` e os dois combinam (`?3d&debug`).

Analogia com o back-end: a fase 2D é um arquivo de seed. Os controllers `platformer*Controller.js` são as regras de negócio que leem esse seed.

## Onde fica cada coisa

| O quê | Arquivo |
|-------|---------|
| Dados da fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/level1.js` e `level2.js`, com os arquivos vizinhos (`Map`, `Backdrop`, `Cutscenes`) |
| Lista de fases 2D, na ordem em que são jogadas (`[level1, level2]`, depois a tela de fim) | `src/config/platformer/levels/index.js` |
| Física (gravidade, pulo, pulo duplo, coyote time, buffer) | `src/config/platformer/physics.js` |
| Câmera, zoom, ordem de desenho, cores da noite | `src/config/platformer/view.js` |
| Quadros dos personagens | `src/config/platformer/actors.js` |
| Inimigos, armas, animações | `enemyTypes.js`, `weapons.js`, `animation.js` na mesma pasta |
| Desenhos em dados (casa, banco, taturana, robô, carros, telona, barraca de pipoca, lua, mata, morros) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` |
| Física dos corpos | `src/controllers/platformerBodyController.js` |
| Leitura do mapa ASCII | `src/mappers/tileMapMapper.js` + `src/controllers/platformerMapController.js` |
| Cutscenes 2D | `src/controllers/platformerCutscene*Controller.js` |
| Fluxo da fase | `src/controllers/platformerFlowController.js` |

## Criar uma fase 2D

1. Copie `level1Map.js`, `level1Backdrop.js`, `level1Cutscenes.js` e `level1.js` (ou os `level2*`) com outro nome.
2. No mapa, cada texto é uma linha, de cima para baixo. Cada caractere precisa existir na legenda (`.` é vazio). Na legenda: `tileIndex` (número do quadro em `tiles.png`, 20 colunas, contando da esquerda para a direita e de cima para baixo), `solid: true` (bloqueia), `hazard: true` (água: tira vida e devolve ao último chão seguro) e `shotsPass: true` (o tiro atravessa o bloco).
   - Bloco invisível: `tileIndex: null` com `solid: true`. Serve para objetos desenhados como `props` (carros, barraca) que precisam ser plataforma. Na fase 1 a letra `c` é assim e tem `shotsPass: true`, para o carro não virar escudo contra a pipoca.
3. As coordenadas de spawn, props e luzes são em tiles (1 tile = 18 px). `y` é a altura dos pés, contada do fundo do mapa.
4. Gatilhos: `playerInArea` (só `minX` e `maxX`) e `enemyLifeBelow`.
5. Passos de cutscene 2D: `say`, `wait`, `parallel`, `fade`, `face`, `moveActor` (só `x`), `teleport` (`x` e `y`), `animate` (`hop`, `shake`, `fall`, `collapse`), `setVisible`, `cameraPan` (`x`) e `cameraFollow`.
6. Registre a fase em `levels/index.js` e rode `npm test`. Erros de roteiro aparecem em português.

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
- O robô é desenhado em dois quadros de passo (`robotStepA` e `robotStepB`, em `sprites/robotSprites.js`) e montado em `src/objects/robotMesh.js`. A taturana e o robô compartilham `src/objects/drawnEnemyBody.js` (posição, giro, espelhamento e cor de dano).
