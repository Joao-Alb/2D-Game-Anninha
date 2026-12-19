# Como continuar este projeto em outro computador

Estado em 18/12/2026. Prazo: jogo pronto até 20/12 (aniversário dela é 24/12).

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
- **Fase 1 (2020), drive-in: pronta.** Robô gigante do drive-in, carros como plataformas e um vão de 5 tiles entre os carros.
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
- **Testes:** 656, além de eslint e build ok.

## 5. Próximo passo: fase 5 (2024)

Falta a história de 2024, que só o dono sabe. Perguntar a ele:
- o momento marcante de 2024 e o lugar (de preferência com fotos);
- uma ideia de inimigo ou obstáculo absurdo;
- uma variação de regra opcional (no máximo uma).

Depois, criar `src/config/platformer/levels/level5.js`, `level5Map.js`, `level5Backdrop.js` e `level5Cutscenes.js`, com as falas em `src/config/texts.js`. Registrar a fase em `levels/index.js`, numa branch `feat/level5-...`. Use a fase 4 como modelo mais recente (regra de dados `thinAir`, `restoreLife`, figurante desenhada, chefe com malha própria) e leia `docs/COMO-CRIAR-FASE.md`.

## 6. Pendências

- **Fases 5 (2024) e 6 ("hoje"):** a fase 6 ainda decide entre juntar memórias e chefe final.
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
  - o robô aparece ao lado da telona, não de trás dela;
  - o chão é repetitivo;
  - as telas de vitória e de fim são genéricas.
- **O dono ainda vai retestar o pulo duplo.**
