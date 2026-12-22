# Jogo de aniversário (plataforma 2D pixel art) — ann-ani-2026

Presente de aniversário (24/12) para a namorada do dono. Jogo de navegador em plataforma 2D de lado, pixel art, single-player, PC (teclado + mouse). Tom: humor, "memória distorcida". Pronto até 20/12.

Contexto da história, fases e pendências: `ROTEIRO.md` (ler só ao trabalhar em fases, textos ou personagens).

Como escrever fases, cutscenes e gatilhos só com dados: `docs/COMO-CRIAR-FASE.md` (ler antes de criar ou alterar conteúdo de fase).

Retomar o trabalho em outra máquina (estado atual, próximos passos, regras combinadas, memória): `docs/contexto/CONTINUAR.md`.

## Objetivo técnico

Construir um **motor de jogo guiado por dados**, funcional e escalável para diferentes histórias, cenários e cutscenes. Adicionar uma fase ou cutscene nova = escrever DADOS em `src/config/platformer/`, sem mexer em controllers, screens ou objects (salvo um tipo novo de inimigo, de arma ou de passo de cutscene).

O Three.js é usado só como renderizador 2D: câmera ortográfica, planos com textura e filtro de pixel (nearest). Não existe mais código 3D.

## Lei do projeto

A skill global `frontend-architecture` (`~/.claude/skills/frontend-architecture/SKILL.md`) vence qualquer outra instrução:
camadas config → main.js → screens/objects → controllers → repositories/mappers → models; regra de negócio só em controllers; **zero comentários no código**; testes Vitest em `tests/` para controllers e mappers; `npx eslint src tests`, `npm test` e `npm run build` sempre passando.

## Onde cada peça do jogo mora

| Peça | Arquivo(s) |
|------|-----------|
| Loop, renderer, resize, troca de telas (com `dispose`) | `src/main.js` |
| Dados de cada fase (mapa, spawn, inimigos, gatilhos, cutscenes, fundo) | `src/config/platformer/levels/levelN.js` e vizinhos (`levelNMap.js`, `levelNBackdrop.js`, `levelNCutscenes.js`) |
| Ordem das fases | `src/config/platformer/levels/index.js` |
| Atores (ela, eu): quadros do atlas, papéis, nomes | `src/config/platformer/actors.js` |
| Tipos de inimigo (vida, velocidade, dano, animação de derrota), armas, animações | `src/config/platformer/enemyTypes.js`, `weapons.js`, `animation.js` |
| Física, câmera, ordem de desenho, atlas | `src/config/platformer/physics.js`, `view.js`, `atlas.js` |
| Desenhos em dados (casa, banco, taturana, robô, bandido, carros, carro do Agune, pedras e torrões das partículas, telona, casa de show com palco, Doja Cat, ponto de ônibus, prédios, tiro da pistolinha, Amaru, senhora andina, alpacas, apachetas, placa do topo, pedrinha da funda, céu de dia, nuvens, picos nevados, montanha colorida, lua, mata, morros, ETzinho, ET, disco voador, lasca de quartzito, cachoeira, igreja amarela, casinhas e lojinhas, calçamento de pedra, lajes de quartzito, cruz do morro, céu de entardecer, praia: guarda-sóis, quiosque, coqueiros, canga, cadeira, pedra, areia, mar e morros verdes, Duda e Reinaldo em pessoa e em robô, Rodrigo em pessoa, caranguejo, gota da pistola d'água, faíscas, palco branco da Sabrina com letreiro "SC", Sabrina e dançarinos, cases e caixas de som, food truck, feixes de holofote) | `src/config/platformer/sprites/` |
| Arte pronta (Kenney, CC0) | `public/assets/pixel/` (`tiles.png`, `characters.png`) |
| Textos pt-BR | `src/config/texts.js` |
| Constantes gerais (vida, dano, controles, fluxo, cutscene, debug, feedback de dano) | `src/config/combat.js`, `controls.js`, `flow.js`, `cutscene.js`, `debug.js`, `damageFeedback.js`, `constants.js` |
| Partículas (passo de cutscene `burst`, efeitos `rocks` e `sparks`): efeitos, física e malhas reaproveitadas | `src/config/platformer/particles.js`, `src/controllers/platformerParticleController.js`, `src/objects/particlePool.js` |
| Telas: abertura, fase (`platformerPlayScreen`), mensagem (vitória/derrota/fim) | `src/screens/` |
| Desenho: mapa de tiles, atores, inimigos, projéteis, fundo em camadas, HUD, diálogo | `src/objects/` |
| Regras: fluxo de fases, input, jogador, câmera, colisão, acompanhante, inimigos, combate, objetivo, gatilhos, cutscenes, feedback de dano | `src/controllers/` (os `platformer*Controller.js` e os compartilhados `gameFlow`, `input`, `damage`, `damageFeedback`, `dialogue`, `fade`, `message`, `easing`, `debug`) |
| Mapa ASCII em tiles | `src/mappers/tileMapMapper.js` + `src/models/` |
| Carregar textura do atlas | `src/repositories/assetRepository.js` |

## Personagens

- Controles: A/D ou setas andam; W, Espaço ou seta para cima pulam (pulo duplo no ar); **X**, J ou clique atiram.
- **ela** (jogável) e **eu** (o dono, NPC acompanhante que segue ela): sprites do pacote Kenney, quadros em `config/platformer/actors.js`.
- **agune** (amigo, figurante da fase 3): fica parado como `npcs` da fase e só se mexe por cutscene; quadros 0 e 1 do atlas `characters`. Chega no **carro do Agune** (`carroAgune`, ator desenhado em dois quadros de rodas, também `npcs`).
- **robo** (inimigo da fase 1, sai do chão numa cutscene com o passo `animate` `emerge` e chuva de pedras do passo `burst`) e **taturana** (inimigo da fase 2): desenhados como dados em `config/platformer/sprites/` (o robô em dois quadros de passo, montado pela malha genérica `src/objects/steppedEnemyMesh.js`; a taturana em cabeça e corpo).
- **bandido** (cinco bandidinhos da fase 3, `bandido1` a `bandido5`): desenhados em dois quadros de passo em `sprites/banditSprites.js`, na mesma malha genérica `stepped` do robô; morrem com 2 tiros da pistolinha.
- **Doja Cat** (cenário da fase 3): prop estático `dojaCatOnStage` (`sprites/dojaSprites.js`) em cima do palco `showStage` (`sprites/stageSprites.js`), dentro da casa de show `showVenue`.
- **Amaru** (chefe da fase 4, serpente do arco-íris de duas cabeças): desenhado em `sprites/amaruSprites.js` (`amaruHead`, `amaruBody`) e montado pela malha `serpent` (`src/objects/serpentMesh.js`); morre com 20 tiros da funda (`sling`, a huaraca, tiro de pedrinha cinza) e rasteja pelo chão como cobra (`locomotion: 'slither'`, `platformerSlitherController.js`): cada pedaço do corpo sobe e desce os degraus sozinho.
- **senhora** (figurante da fase 4, oferece a muña): ator desenhado como dados em `DRAWN_ACTORS` (`actors.js`), dois quadros de passo em `sprites/andeanWomanSprites.js`, escondida até a cutscene. **alpacas**, apachetas e a placa "VINICUNCA 5200 m" são `props` do cenário.
- **Rodrigo** (amigo da fase 5, `npc` `rodrigo1`): ator desenhado em `DRAWN_ACTORS` (`rodrigo`), dois quadros de passo em `sprites/beachFriendSprites.js` (cabelo curto castanho, camisa verde, bermuda laranja, molde `beachFigureShape.js`). É amigo normal, nunca vira robô: na arena fica sentado (`setPose`) com Isa e Kaynã, grita com eles "Protege a gente!" (balão `isaKaynaAndRodrigoName`) e pula de alegria na vitória.
- **Isa e Kaynã** (amigos da fase 5, `npcs` com nome falado): atores de atlas `isa` e `kayna` em `actors.js`, com os mesmos quadros 6-7 e 9-10 de `amigoAmarelo` e `amigoMarrom`, da fase 6 (as duas fases nunca aparecem juntas). Na arena ficam sentados (`setPose`) junto do quiosque enquanto os robôs atacam; a proteção é só narrativa, sem regra nova no motor.
- **Duda e Reinaldo, em pessoa** (figurantes da fase 5, `npcs` `duda1` e `reinaldo1`): atores desenhados em `DRAWN_ACTORS` (`duda`, `reinaldo`), dois quadros de passo em `sprites/beachFriendSprites.js` (moça de cabelo comprido, rapaz de cabelo curto, roupa de praia). Os dois tremem e soltam faíscas (efeito `sparks`) e somem no mesmo instante em que os robôs aparecem.
- **Duda e Reinaldo, em robô** (inimigos da fase 5, `roboDuda1` e `roboReinaldo1`, escondidos até a revelação): tipos `disguisedRobotDuda` e `disguisedRobotReinaldo` em `enemyTypes.js` (mesma vida, dano e velocidade, só muda o desenho): corpo cinza, visor vermelho e o mesmo cabelo da pessoa, em `sprites/beachRobotSprites.js` (o molde do corpo e o cabelo ficam em `beachFigureShape.js` e `beachHairRects.js`). Morrem com 6 tiros da pistola d'água cada, dano de contato 5, malha genérica `stepped`.
- **caranguejo** (três inimigos fracos da fase 5, `caranguejo1` a `caranguejo3`): tipo `crab`, vermelho, dois quadros de passo em `sprites/crabSprites.js`; morre com 2 tiros, dano 6, anda devagar e sobe e desce as dunas (`followsGround`).
- **pistola d'água** (`waterGun`, arma da fase 5): gota azul clara `waterDrop` (`sprites/waterDropSprites.js`), dano `WATER_GUN_DAMAGE`, velocidade e recarga iguais às da funda e da lasca de quartzito.
- **praia** (cenário da fase 5): a camada de frente é areia desenhada em tiras (`sandStripA` e `sandStripB`, como o calçamento da fase 6) por cima dos tiles; ao fundo, céu e nuvens de dia, `coastHills` (morros verdes) e `beachSea` (mar com faixa de espuma). Props: guarda-sóis, coqueiros, canga, cadeira, quiosque e uma pedra de 2 tiles que vira plataforma (`sprites/beachSprites.js`, `beachKioskSprites.js`, `palmSprites.js`, `beachBackdropSprites.js`).
- **amigos** (figurantes da fase 6, quatro `npcs` parados na cachoeira, sem nome falado, chamados de "Amigo"): atores de atlas `amigoAmarelo`, `amigoMarrom`, `amigoCubo` e `amigoDourado` em `actors.js`, com quadros 6-7, 9-10, 11-12 e 13-14 do atlas `characters`, que ela, o `eu` e o Agune não usam.
- **ETzinho** (cinco inimigos da fase 6, `etzinho1` a `etzinho5`) e **ET** (chefe da fase 6, `et1`, cabeção verde de olhos pretos): desenhados em dois quadros de passo em `sprites/alienSprites.js`, malha genérica `stepped`. O ETzinho morre com 2 tiros da `quartzChip` (lasca de quartzito), o ET com 20; ambos usam `followsGround: true` (sobem e descem os degraus da ladeira) e não falam. Elenco em `levels/level6Cast.js`.
- **disco voador** (fase 6): ator desenhado `discoVoador` (`DRAWN_ACTORS`, `floating: true`, dois quadros com luzes que piscam, `sprites/saucerSprites.js`). Fica escondido no céu, desce e vai embora por cutscene (`moveActor` com `y`).
- **cachoeira**, igreja amarela, casinhas e lojinhas, postes, lajes de quartzito, cruz do morro e calçamento de pedra da fase 6 são `props` e camadas do cenário (`sprites/waterfallSprites.js`, `churchSprites.js`, `houseSprites.js`, `stoneSprites.js`, `crossHillSprites.js`, `serraSprites.js`).
- **Sabrina Carpenter** (fase 7, 2026, show no fim do mapa) em dois papéis, como Duda e Reinaldo na fase 5: o ator `sabrinaCantando` (`DRAWN_ACTORS`, `floating: true`, `npc` `sabrinaPalco1` parado no andar de cima do palco, microfone na boca, `sprites/sabrinaSprites.js`) e o inimigo `sabrina1` (tipo `sabrina`, escondido até a cena, 6 tiros de pistolinha, dano 6, `followsGround`, com `leap`: pula em arco em cima da jogadora). Na cena a cantora desce até a arena (`moveActor` com `y`), é trocada pela inimiga no mesmo lugar (`setVisible`) e a luta começa. Loira de franja, conjunto verde-limão com franja prateada, microfone; malha genérica `stepped`.
- **dançarinos** (fase 7, `dancarino1` a `dancarino4`): tipos `dancer` e `dancerAlt` (dois visuais, preto e rosa com brilho, em `sprites/dancerSprites.js`, mesmo molde dos amigos da praia), 2 tiros, dano 8, `followsGround`, escondidos até a cena; entram pelos lados do palco. Não pulam.
- **palco da Sabrina** (cenário da fase 7): `sabrinaStage` (estrutura branca de dois andares com guarda-corpos, duas torres de vidro, escada em caracol, faixa vermelha no topo, luzes verdes), `sabrinaSign` (letreiro "SC" de lâmpadas), em `sprites/sabrinaStage*.js` e `sabrinaSignSprites.js`. Cases e caixas de som (`flightCases*`, `speakerTower*`, `festivalSprites.js`) e o food truck (`foodTruckSprites.js`) são plataformas com tiles invisíveis `c`; `searchBeams` (feixes de holofote, parallax) fica no céu. Elenco em `levels/level7Cast.js`.
- Animações são procedurais, calculadas no controller (`platformerAnimationController`) e aplicadas no `objects/`: balançar, pular, girar, tombar, piscar, sentar (`setPose`).
- Trocar ou criar um personagem = dados em `src/config/platformer/` (atlas, quadros ou desenho em `sprites/`).

## Regras de trabalho

- Não adicionar dependências sem necessidade clara. Base: `three` + `vite` + `vitest` + `eslint`.
- Sem física pesada, sem IA complexa: inimigos andam até a jogadora e atacam de perto.
- Performance: sprites em pixel art, atlas ≤ 2048, 60 FPS. Modo debug (`?debug` na URL) mostra FPS e `renderer.info`.
- Git: NUNCA usar `git worktree`. Commits por task, em branch própria, merge na `main` após aprovação.
- Deploy final: build estático (Netlify ou GitHub Pages) + zip jogável local.
