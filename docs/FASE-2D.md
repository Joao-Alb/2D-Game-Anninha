# Fase em plataforma 2D (protótipo pixel art)

Esta branch (`spike/platformer-2d`) abre o jogo em plataforma 2D de lado, em pixel art. A versão 3D continua no código e abre com `?3d` na URL (ex.: `http://localhost:5173/?3d`). O modo debug é `?debug` e os dois combinam (`?3d&debug`).

Analogia com o back-end: a fase 2D é um arquivo de seed. Os controllers `platformer*Controller.js` são as regras de negócio que leem esse seed.

## Onde fica cada coisa

| O quê | Arquivo |
|-------|---------|
| Dados da fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/level2.js` e vizinhos |
| Lista de fases 2D | `src/config/platformer/levels/index.js` |
| Física (gravidade, pulo, pulo duplo, coyote time, buffer) | `src/config/platformer/physics.js` |
| Câmera, zoom, ordem de desenho, cores da noite | `src/config/platformer/view.js` |
| Quadros dos personagens | `src/config/platformer/actors.js` |
| Inimigos, armas, animações | `enemyTypes.js`, `weapons.js`, `animation.js` na mesma pasta |
| Desenhos em dados (casa, banco, taturana, lua, mata) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` |
| Física dos corpos | `src/controllers/platformerBodyController.js` |
| Leitura do mapa ASCII | `src/mappers/tileMapMapper.js` + `src/controllers/platformerMapController.js` |
| Cutscenes 2D | `src/controllers/platformerCutscene*Controller.js` |
| Fluxo da fase | `src/controllers/platformerFlowController.js` |

## Criar uma fase 2D

1. Copie `level2Map.js`, `level2Backdrop.js`, `level2Cutscenes.js` e `level2.js` com outro nome.
2. No mapa, cada texto é uma linha, de cima para baixo. Cada caractere precisa existir na legenda (`.` é vazio). Na legenda: `tileIndex` (número do quadro em `tiles.png`, 20 colunas, contando da esquerda para a direita e de cima para baixo), `solid: true` (bloqueia) e `hazard: true` (água: tira vida e devolve ao último chão seguro).
3. As coordenadas de spawn, props e luzes são em tiles (1 tile = 18 px). `y` é a altura dos pés, contada do fundo do mapa.
4. Gatilhos: `playerInArea` (só `minX` e `maxX`) e `enemyLifeBelow`.
5. Passos de cutscene 2D: `say`, `wait`, `parallel`, `fade`, `face`, `moveActor` (só `x`), `teleport` (`x` e `y`), `animate` (`hop`, `shake`, `fall`), `setVisible`, `cameraPan` (`x`) e `cameraFollow`.
6. Registre a fase em `levels/index.js` e rode `npm test`. Erros de roteiro aparecem em português.

## Pulo duplo

- A jogadora tem `AIR_JUMPS` pulos extras no ar (hoje 1), com altura `AIR_JUMP_HEIGHT_TILES` (2,5 tiles, menor que o pulo do chão, 3). Tudo em `src/config/platformer/physics.js`.
- O pulo extra só dispara com um aperto novo da tecla. Segurar a tecla não conta, e o buffer de pulo só vale para pular logo ao pousar.
- O pulo do chão e o pulo dentro do coyote time não gastam o pulo extra. Ao pousar, ele volta.
- O pulo extra zera a velocidade vertical antes do impulso, então funciona mesmo caindo rápido.
- Feedback visual: um giro rápido do sprite (`AIR_JUMP_SPIN_SECONDS` em `animation.js`), decidido em `platformerAnimationController.js`.
- O acompanhante só pula do chão e não usa o pulo duplo.
