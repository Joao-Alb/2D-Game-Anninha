---
name: project-jogo-aniversario
description: ann-ani-2026 é um jogo 2D de plataforma de presente de aniversário (8 fases, de 2020 a 2026 mais o dia de hoje); prazos, decisões, conflitos com a skill e plano de tasks
metadata:
  type: project
---

**O que é:** jogo Three.js de navegador (PC, teclado+mouse) que "conta a história" do casal em 8 fases (uma por ano de namoro, de 2020 a 2026, mais "hoje"), em tom de humor de "memória distorcida". Jogadora = namorada (avatar 3D). Dono = NPC acompanhante (não jogável). Roteiro completo copiado em [roteiro-original.md](roteiro-original.md) (fonte: ~/Downloads/ROTEIRO(1).md; também havia ~/Downloads/CLAUDE(1).md).

**Why:** presente para 24/12/2026. Pronto até 20/12. Marcos: 08/12 engine + fase 1 jogável; 15/12 as 7 fases; 20/12 polimento, teste em PC comum, deploy (Netlify/GitHub Pages + zip local).

**How to apply:**
- Plano Pro, tokens escassos: hesse (Sonnet) faz o grosso; poucas tasks bem definidas; sem dependências novas sem perguntar; sem assets externos sem aprovação (só CC0 Kenney/Quaternius); cenários low-poly por código.
- Abertura (texto exato): "Fiz um jogo de como eu me lembro da nossa história. Me perdoa se algo saiu distorcido."
- Fase 1 (definida): drive-in (carro, telona, estacionamento); monstro sai de trás da telona; andar + 1 ação (atacar/lançar); vitória = derrotar monstro. Derrota = reiniciar fase sem punição.
- Fases 2-6 e 7 pendentes na época (dono define momento, inimigo absurdo, 1 regra extra no máx.); hoje só a fase 8 ("hoje") falta; a fase 7 virou o show da Sabrina Carpenter (2026). Fase 8 proposta: coletar lembranças + mensagem final.
- Placeholders: ela e ele = cápsulas de cores diferentes até existirem ela.glb / eu.glb. Robô GLB já existe (nome e papel a confirmar; hipótese monstro da fase 1).
- Performance: personagem ≤ ~100k triângulos, textura ≤ 2048, GLB ≤ ~15 MB, 60 FPS; modo debug mostra FPS + renderer.info.
- Conflitos do CLAUDE(1).md com a skill global (a skill vence, regra global): ele pede "código comentado" → skill exige zero comentários; ele pede src/engine, src/levels, src/text/pt.js → mapeado para camadas: loop em main.js, input/câmera em screens, regras (movimento, colisão, combate, vitória, fluxo de fases) em controllers, dados de fase em src/config/levels/levelN.js, textos em src/config/texts.js, GLBs em public/assets/models/ via assetRepository.
- Estado em 2026-12-04: projeto Vite+Three+Vitest+ESLint já montado com demo de cubo girando (sem git). Nada do jogo implementado ainda.

**Plano revisado (2026-12-04, motor data-driven), branch por task, merge na main após machado aprovar; Asimov faz os commits:**
1. Fundação: dados (texts, actors, levels, enemyTypes), cenário por dados com cache de geometria, assetController + robo.glb, gameFlowController, telas intro/level/message, troca de telas em main.js. (APROVADA, na main)
2. (APROVADA, na main) Jogadora + câmera 3ª pessoa (mouse com pointer lock) + input WASD + colisão AABB com scenery solid + acompanhante "eu" seguindo.
3. (APROVADA, main) Inimigos (tipos em config) + combate (ação lança projétil: pipoca) + vida + HUD + objetivo (defeatAllEnemies) + vitória/derrota/reinício; remove teclas V/F de teste.
4. (APROVADA, main) Cutscenes por dados (passos: say, moveActor, wait, camera, animate; input travado durante) + animações procedurais + modo debug (?debug: FPS, renderer.info).
Projeto em git desde 2026-12-04 (main). Pedi permissões no settings mas auto-mode negou alterar settings: dono precisa decidir.

Task 4 deve: isCutscenePlaying() parando inimigos/acompanhantes/projéteis; teclas V/L só com ?debug. Permissões e PATH do npm resolvidos pelo dono via settings.json do projeto (2026-12-04).
5. (APROVADA, main 61e5a66) robustez p/ conteúdo: say valida textKey, ator invisível fora do combate, triggers no meio da fase, messages por fase, cutscene defeat, validateLevel testado em todas as fases, limpeza, docs/COMO-CRIAR-FASE.md. Depois: só conteúdo (roteiro, fases 2-6, ela.glb/eu.glb), polimento e deploy.
MOTOR CONCLUÍDO em 2026-12-04 (503 testes). Próximo: dono testar no navegador real (pointer lock, FPS), enviar roteiro fases 2-6 e GLBs ela/eu; depois conteúdo, polimento, deploy. Guia de conteúdo: docs/COMO-CRIAR-FASE.md. .claude/settings.json do dono está modificado e não commitado (decisão dele).

- 2026-12-04: robo.glb trocado por RobotExpressive (CC0, clipes Idle/Walking/Punch/Death/Dance/Wave...), motor toca clipes do GLB via actor.clip + config ACTORS.clips; mira no centro + câmera sobre o ombro (tiro segue mouse, opção escolhida pelo dono). main @ 64a7364, 555 testes.

## Estado em 2026-12-13
- main @ 40aec7e: robô animado (RobotExpressive CC0), mira+câmera ombro, feedback de dano (config/damageFeedback.js), Enter avança fala e NÃO existe pular cutscene. 583 testes.
- Link de teste: cloudflared em ~/.local/bin + `python3 -m http.server 4173` no dist/ (vite preview bloqueia host). Link muda a cada sessão.
- Fase 1 = 2020 (primeiro encontro, drive-in): trocar título "Ano 1" → "2020, O primeiro encontro".
- FASE 2 APROVADA (plano): "2021, O pedido". Branch feat/level2-pedido. Fotos em docs/referencias/fase2-*.jpg. Churrasqueira da casa da mãe, À NOITE, simplificada (casinha rosa/telhado marrom, piscina feijão, bancos+braseiro, mesa, espreguiçadeiras, sebes, árvores).
  Fluxo: intro (Eu: "1º de maio de 2021... eu tinha um plano" / Ela: "Foi dia 2." / Eu: "...Vem sentar no banco.") → playerInArea no banco → pedido fiel (Eu pede, Ela "Não.", silêncio, Ela pergunta, Eu "Aceito!") → TATURANA gigante sai de trás da casinha (real: lagarta queimou ela recentemente no mesmo lugar; Eu: "lembro que tinha uma lagarta gigante aqui" / Ela: "Isso foi ano passado! E era deste tamanho!" / Eu: "Na minha memória era assim.") → combate com projétil `espetinho`, encostar queima → meia vida: Ela "Foi dia 2 sim!" / Eu "NÃO FOI!" → vitória: lagarta cai; Eu "Primeiro de maio. Anota aí." / Ela "Dois.". SEM rastro de fogo.
  Lagarta: bodyParts (gomos verde/amarelo + cabeça com olhos e espinhos laranja), precisa forma `sphere`. Um hesse antigo implementou calendário "2 DE MAIO" + bodyParts + shape label na branch: REAPROVEITAR bodyParts, trocar calendário por lagarta (label pode ficar se útil, senão remover).
- 2026-12-13: hesse terminou a versão calendário. Commit WIP na branch feat/level2-pedido (NÃO revisado pelo machado, NÃO mergeado). Tem: cenário bbq (sceneryPrefabsBbq/Garden, level2Scenery), bodyParts (objects/actorBody.js), shape label (objects/labelMaterial.js), shapeValidationController, projétil `skewer`, calendarBody.js + enemy `calendar`. PRÓXIMO: task hesse trocando calendário por taturana (bodyParts + nova shape sphere), falas novas da memória, título fase 1 "2020"/"O primeiro encontro"; decidir se `label` fica (útil p/ futuras placas); depois machado revisa tudo, merge, link.
- LAYOUT FASE 2 (correção do dono, vista do ponto inicial da jogadora olhando pra frente): CASA no FUNDO à ESQUERDA (x<0, z<0); PISCINA na FRENTE à DIREITA (x>0, z>0); BANCOS+braseiro no FUNDO à DIREITA (x>0, z<0). Jogadora começa na frente (z>0) — ajustar spawn para não nascer dentro da piscina. Taturana continua saindo de trás da casa. Reposicionar em level2.js/level2Scenery.js na mesma task da taturana.

## Fase 2 concluída (main 6eedb93)
- Taturana + layout corrigido entregues e aprovados. Fato da data: jantar dia 1, pedido depois da meia-noite (dia 2); NA HORA ELA combinou que valia dia 1; hoje ela jura que foi dia 2. Lagarta que a queimou foi em 2026 ("Isso foi em 2026!").
- Próximo: fase 3 (2022), usuário vai contar a história. Melhorias anotadas do machado: validar fallsOnSide booleano, mapa LYING_POSES, teste não checar 'Taturana' literal.
- Fase 2: mapa reduzido (bounds ±18) + 63 árvores de mata atlântica (jucara, embauba, ipe, giantFern). ~270 draw calls no pior caso; InstancedMesh fica para depois se FPS cair. Melhorias anotadas: ipe único com bodyColor, anéis nomeados em level2Forest, lista de árvores única nos testes, constantes nomeadas nos testes.

## PIVOT 2D (14/12)
- Usuário achou o 3D fraco: pivot para PLATAFORMA 2D PIXEL ART (visão de lado, NÃO top-down). Refs: Hollow Knight simplificado (noite, parallax, silhuetas) + "jogo do fogo e do gelo" que ela gosta (provável Fogo e Água / Fireboy & Watergirl: dupla de personagens).
- Protótipo da fase 2 em branch spike/platformer-2d (hesse): Three.js ortográfico + sprites NearestFilter, mapa ASCII em config, física em controller puro, arte Kenney Pixel Platformer (CC0). Layout lateral: casa (esq) → piscina (buraco) → bancos (dir). 3D intacto na main.
- Pergunta aberta ao usuário: modo 2 jogadores no mesmo teclado (estilo Fogo e Água)?
- 14/12: usuário APROVOU o 2D. Spike mergeado na main (6a7b76a). Pulo duplo feito (usuário ainda vai testar). Plano: (1) feat/level1-2d: fase 1 drive-in + robô em 2D, fluxo fase1→fase2 [em andamento, hesse]; (2) remover o 3D + desacoplar 2D (lista do machado: levelController/objectiveController/damageFeedback getPlayer/damageController getActors/gameFlowController LEVELS); (3) fases 3-6. Pergunta aberta: modo 2 jogadores.
- Commit: o plugin de privacidade bloqueia `-c user.email=...`; usar `git commit` simples (identidade já configurada).
- 14/12: fase 1 em 2D (drive-in, robô, pipoca) e remoção total do 3D mergeadas na main. 456 testes. ROTEIRO.md reescrito para 2D. Melhorias anotadas: validar ACTOR_NAME_KEYS nos say, apagar getFirstLevel/isInputEnabled mortos, robotMesh balanço via controller, cutscene wait usar defeatSeconds do tipo. Próximo: história de 2022 (fase 3) + resposta sobre modo 2 jogadores.
