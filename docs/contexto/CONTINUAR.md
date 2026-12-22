# Como continuar este projeto em outro computador

Estado em 19/12/2026. Prazo: jogo pronto até 20/12 (aniversário dela é 24/12).

## 1. Preparar a máquina

```bash
git clone <url-do-repo> ann-ani-2026
cd ann-ani-2026
npm install
npm run dev
npm test
npx eslint src tests
npm run build
```

## 2. Onde está o contexto

| O quê | Onde |
|---|---|
| Regras do projeto (lidas automaticamente pelo Claude Code) | `CLAUDE.md` |
| História, fases, falas e pendências do roteiro | `ROTEIRO.md` |
| Como criar uma fase só com dados | `docs/COMO-CRIAR-FASE.md` |
| Time de agentes (asimov, hesse, camus, machado) | `.claude/agents/` (o projeto carrega sozinho) |
| Lei de arquitetura do front | `.claude/skills/frontend-architecture/SKILL.md` |
| Memória do Claude (preferências, decisões, roteiro original) | `docs/contexto/memoria/` |
| Instruções globais do outro computador | `docs/contexto/CLAUDE-global.md` |

Para ter o mesmo time e a mesma memória:
- Rode o Claude como tech lead: `claude --agent asimov`.
- Opcional: copie `docs/contexto/CLAUDE-global.md` para `~/.claude/CLAUDE.md`.
- Opcional: copie `docs/contexto/memoria/*` para a pasta de memória do projeto em `~/.claude/projects/<caminho-do-projeto>/memory/`.

## 3. Regras combinadas com o dono

- NUNCA usar `git worktree` (nem `isolation: "worktree"` em agentes). Branches e commits são liberados.
- Uma branch por task, merge `--no-ff` na `main` depois de aprovado pelo machado, e apagar a branch.
- O `git push` quem faz é o dono.
- Não commitar `.claude/settings.json` nem `.claude/settings.json.bak`.
- Código sem nenhum comentário.
- hesse é o desenvolvedor padrão. camus só quando o dono pedir pelo nome. machado revisa toda entrega.
- Antes de cada merge, o asimov roda `npx eslint src tests`, `npm test` e `npm run build`.

## 4. Estado do jogo

- **Pivot (14/12):** o jogo agora é um plataforma 2D de lado em pixel art. Não existe mais código 3D.
- **Referências:** Hollow Knight simplificado (noite, parallax, silhuetas) e Fogo e Água (dupla de cores fortes).
- **Arte:** atlas Kenney "Pixel Platformer" (CC0), em `public/assets/pixel/`. O resto é desenhado como dados em `src/config/platformer/sprites/`.
- **Controles:** pulo de 5 tiles e pulo duplo de 4 (`AIR_JUMPS = 1`), coyote time e jump buffer. Atira com X, J ou clique. A câmera sobe na vertical quando ela pula alto.
- **Personagens:** ela é a jogável. Ele é um NPC que segue ela.
- **Fase 1 (2020), drive-in: pronta.** Robô gigante do drive-in (sai do chão, no meio de uma chuva de pedras), carros como plataformas e um vão de 5 tiles entre os carros.
- **Fase 2 (2021), churrasqueira: pronta.**
  - Pedido de namoro; o "Não." dela; ela pede de volta; "vale dia 1".
  - Taturana gigante ("Isso foi em 2026!").
- **Fase 3 (2022), a volta do show: pronta.**
  - Casa de show com palco e a Doja Cat em cima, rua com carros, poças e ponto de ônibus, arena no fim.
  - Intro narrada (passo de cutscene `narrate`, caixa de diálogo sem nome), cinco bandidinhos que morrem com 2 tiros da pistolinha, o Agune chega de carona e os dois comemoram.
- **Fase 4 (2023), a Montanha Colorida: pronta.**
  - Única fase de dia (`tileTint: DAY_TILE_TINT`), subida da Vinicunca em degraus, vão de 5 tiles (pulo simples ou duplo), platô final como arena.
  - Arma `sling` (funda). Chefe Amaru, serpente de duas cabeças (malha `serpent`), com 20 tiros de vida, rasteja pelo chão como cobra (`locomotion: 'slither'`).
  - Regra de dados `thinAir` (a vida cai devagar até um piso, fora das cutscenes) e passos de cutscene novos `restoreLife` e `setPose` (sentar).
  - Figurante desenhada em dados, a senhora andina (`DRAWN_ACTORS` em `actors.js`).
  - Limpeza da fase 3: `BANDIT_IDS` em um só lugar (`level3Cast.js`) e números mágicos viraram constantes.
- **Fase 5 (2024), Praia da Baleia: pronta.**
  - Dia de praia (`tileTint: BEACH_TILE_TINT`): areia desenhada em tiras por cima do chão, duas dunas de 1 tile, pedra de 2 tiles como plataforma opcional, mar com espuma e morros verdes ao fundo, quiosque antes da arena.
  - Arma `waterGun` (pistola d'água). Três caranguejos (2 tiros cada) pelo caminho e, na arena, os robôs `roboDuda1` e `roboReinaldo1` (6 tiros cada), escondidos até a revelação.
  - Isa e Kaynã (atores de atlas `isa` e `kayna`) e Duda, Reinaldo e Rodrigo em pessoa (`DRAWN_ACTORS`, `duda`, `reinaldo` e `rodrigo`) ficam parados perto do início; no gatilho `robotReveal` vão para a arena, Duda e Reinaldo tremem, soltam faíscas (efeito novo `sparks` do passo `burst`) e viram os robôs, e Isa, Kaynã e Rodrigo (amigo normal, nunca vira robô) se encolhem (`setPose`) junto do quiosque e pulam de alegria na vitória. A proteção é só narrativa.
  - Feita quase só com dados: o único ajuste de motor foi o campo opcional `speakerNameKey` do passo `say`, em `dialogueController`, `platformerStepChecksController` e `platformerCutscenePresentationStepsController`. Os robôs compartilham o bloco `BEACH_ROBOT_TYPE`; só o desenho muda (cabelo da pessoa em cima do corpo de robô).
- **Fase 6 (2025), São Thomé das Letras: pronta.**
  - Entardecer (`tileTint: DUSK_TILE_TINT`), cachoeira com poço, ladeira de pedra em degraus de até 2 tiles, igreja amarela, postes acesos, morro com cruz como arena.
  - Arma `quartzChip` (lasca de quartzito). Cinco ETzinhos (2 tiros cada) pela ladeira e o ET chefe (20 tiros) na arena, escondido até o disco voador descer.
  - Quatro amigos parados (`npcs`, atores `amigoAmarelo`, `amigoMarrom`, `amigoCubo`, `amigoDourado`, nome "Amigo") e o disco voador (`DRAWN_ACTORS.discoVoador`, `floating: true`).
  - Recursos novos do motor, todos genéricos e testados: passo `moveActor` com `y` opcional (anda em linha reta no ar), ator desenhado `floating` (sem gravidade, piscando parado) e inimigo com `followsGround: true` (acompanha o degrau do chão).
  - Lição da câmera: ela fica ancorada embaixo e só mostra de `y` ≈ -0,3 a 13,7. Por isso o morro final fica em `y = 6` e o disco voador paira em `y = 10,2`.
- **Fase 7 (2026), show da Sabrina Carpenter: pronta.**
  - Noite de festival, mesmo mapa da fase 3 com cases, caixas de som e um food truck no lugar dos carros e do ponto de ônibus; o palco branco da Sabrina com letreiro "SC" fica no fim do mapa, ao fundo da arena.
  - Arma `pistol`. A Sabrina canta no andar de cima (ator `sabrinaCantando`, `floating`, `npc` `sabrinaPalco1`), no gatilho `sabrinaEntrance` desce até a arena e é trocada pela inimiga `sabrina1` (6 tiros, `leap`: pula em arco em cima da jogadora); quatro dançarinos (`dancer` e `dancerAlt`, 2 tiros cada) entram pelos lados do palco. Elenco em `level7Cast.js`.
  - Recurso novo do motor, feito antes e testado: `leap` opcional em um tipo de inimigo (`platformerLeapController.js`, `config/platformer/leap.js`). A fase em si é só dados e desenhos.
- **Testes:** conferidos no final de cada task (`npm test`), além de eslint e build ok.

## 5. Próximo passo: fase 8 ("hoje")

A fase 8 ainda não tem roteiro: o dono decide entre coletar "lembranças" com mensagem final pessoal ou um chefe final. Perguntar a ele e, depois, criar `src/config/platformer/levels/level8.js`, `level8Map.js`, `level8Backdrop.js` e `level8Cutscenes.js`, com as falas em `src/config/texts.js`. Registrar a fase em `levels/index.js`, numa branch `feat/level8-...`. Use a fase 7 como modelo mais recente (ator `floating` trocado por inimigo, inimigo com `leap`, elenco em `level7Cast.js`) e leia `docs/COMO-CRIAR-FASE.md`.

## 6. Pendências

- **Fase 8 ("hoje"):** ainda decide entre juntar memórias e chefe final.
- **Modo 2 jogadores:** combinado deixar para o fim, só se sobrar tempo.
  - Ideia: opção 1P/2P na abertura, WASD para ela e setas para ele.
  - Câmera no meio dos dois, com teleporte se um ficar para trás.
  - Derrota só quando ela morre.
- **Antes do dia 20:** o nome dela, a mensagem final, sprites próprios para ela e ele (hoje são placeholders da Kenney), som opcional e deploy (Netlify ou GitHub Pages, mais um zip local).
- **Melhorias técnicas pequenas:**
  - validar se todo ator de `say` tem `ACTOR_NAME_KEYS`;
  - apagar `getFirstLevel` e `isInputEnabled`, que ninguém usa;
  - balanço do robô via `stepSeconds`;
  - esperas das cutscenes usando `defeatSeconds`;
  - chave do nome do inimigo duplicada em `actors.js` e `enemyTypes.js`.
- **Lacunas visuais:**
  - o casal fica em pé no banco;
  - o chão é repetitivo;
  - as telas de vitória e de fim são genéricas.
- **O dono ainda vai retestar o pulo duplo.**
