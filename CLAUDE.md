# Jogo de aniversário (Three.js) — ann-ani-2026

Presente de aniversário (24/12) para a namorada do dono. Jogo 3D de navegador, single-player, PC (teclado + mouse). Tom: humor, "memória distorcida". Pronto até 20/12.

Contexto da história, fases e pendências: `ROTEIRO.md` (ler só ao trabalhar em fases, textos ou personagens).

Como escrever fases, cutscenes e gatilhos só com dados: `docs/COMO-CRIAR-FASE.md` (ler antes de criar ou alterar conteúdo de fase).

## Protótipo 2D (branch `spike/platformer-2d`)

O jogo abre em plataforma 2D pixel art (visão de lado). O 3D continua no código e abre com `?3d`. Guia em `docs/FASE-2D.md`.

## Objetivo técnico

Construir um **motor de jogo guiado por dados**, funcional e escalável para diferentes histórias, cenários e cutscenes. Adicionar uma fase ou cutscene nova = escrever DADOS em `src/config/`, sem mexer em controllers, screens ou objects (salvo um tipo novo de forma, inimigo ou passo de cutscene).

## Lei do projeto

A skill global `frontend-architecture` (`~/.claude/skills/frontend-architecture/SKILL.md`) vence qualquer outra instrução:
camadas config → main.js → screens/objects → controllers → repositories/mappers → models; regra de negócio só em controllers; **zero comentários no código**; testes Vitest em `tests/` para controllers e mappers; `npx eslint src`, `npm test` e `npm run build` sempre passando.

## Onde cada peça do jogo mora

| Peça | Arquivo(s) |
|------|-----------|
| Loop, renderer, resize, troca de telas (com `dispose`) | `src/main.js` |
| Dados de cada fase (limites, cenário, atores, inimigos, objetivo, cutscenes) | `src/config/levels/levelN.js` + ordem em `src/config/levels/index.js` |
| Definição de atores (ela, eu, robo): GLB ou placeholder, escala, cor | `src/config/actors.js` |
| Tipos de inimigo (vida, velocidade, dano, alcance) | `src/config/enemyTypes.js` |
| Textos pt-BR | `src/config/texts.js` |
| Constantes (velocidades, câmera, cores) | `src/config/constants.js`, `src/config/renderer.js` |
| Telas: abertura, fase, mensagem (vitória/derrota/fim) | `src/screens/` |
| Desenho: formas do cenário, atores, projéteis, HUD | `src/objects/` |
| Regras: fluxo de fases, input, jogador, câmera, colisão, acompanhante, inimigos, combate, objetivo, cutscenes | `src/controllers/` |
| Carregar GLB | `src/repositories/assetRepository.js` |
| Modelos 3D | `public/assets/models/` (`robo.glb` existe; `ela.glb` e `eu.glb` ainda não) |
| Fases e dados do modo 2D (padrão) | `src/config/platformer/` (mapas, atores, física, atlas, câmera). O resto da tabela vale para o modo `?3d` |

## Personagens

- **ela** (jogável), **eu** (o dono, NPC acompanhante que segue ela), **robo** (inimigo da fase 1, `public/assets/models/robo.glb`, ~9,5k triângulos, sem esqueleto e sem animação: animar movendo o corpo inteiro).
- Sem GLB: cápsula colorida. Trocar placeholder por GLB = mudar só `src/config/actors.js`.
- GLBs são estáticos: animações são procedurais (balançar ao andar, pular, girar), aplicadas no `objects/`, a partir do estado vindo do controller.

## Regras de trabalho

- Não adicionar dependências sem necessidade clara. Base: `three` + `vite` + `vitest` + `eslint`.
- Sem física pesada, sem IA complexa: inimigos andam até a jogadora e atacam de perto.
- Performance: personagem ≤ ~100k triângulos, textura ≤ 2048, GLB ≤ ~15 MB, 60 FPS. Modo debug (`?debug` na URL) mostra FPS e `renderer.info`.
- GLB pesado: `npx @gltf-transform/cli optimize in.glb out.glb --texture-compress webp`.
- Git: NUNCA usar `git worktree`. Commits por task, em branch própria, merge na `main` após aprovação.
- Deploy final: build estático (Netlify ou GitHub Pages) + zip jogável local.
