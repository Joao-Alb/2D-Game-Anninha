# Roteiro e contexto do projeto

## Ideia
Um jogo que "conta a nossa história" em 6 fases, uma por ano de namoro (6 anos juntos). A graça é a piada: o jogo é como o dono LEMBRA da história, então tudo é exagerado e distorcido (monstros absurdos, cenários meio errados).

Tela de abertura (texto exato):
> "Fiz um jogo de como eu me lembro da nossa história. Me perdoa se algo saiu distorcido."

Formato: plataforma 2D em pixel art, visto de lado (pivô de 14/12; o 3D foi removido). Referências: Hollow Knight simplificado (noite, parallax, silhuetas) e Fogo e Água (dupla de personagens com cores fortes). A jogadora controla "ela"; o dono ("eu") é NPC acompanhante.

## Restrições
- Plataforma: navegador no PC (teclado + mouse).
- Prazo: aniversário em 24/12; pronto até 20/12.
- Escopo: 10 a 15 minutos de jogo no total, 6 fases curtas.
- Dono não é de front-end e testa o jogo a cada etapa; vai descrever ou mandar prints do que estiver estranho.

## Cronograma
- Até 15/12: fases 1 e 2 em 2D (feito), roteiro das fases 3 a 6.
- Até 20/12: fases 3 a 6, polimento, teste num PC comum, deploy.
- 24/12: entrega.

## Personagens
- **Ela (jogável):** sprite rosa (placeholder do pacote Kenney). Refinar no fim (cabelo, roupa).
- **Eu (NPC):** sprite azul, segue ela, reage e aparece nas cenas. Refinar no fim.
- **Inimigos:** pixel art própria desenhada como dados (robô da fase 1, taturana da fase 2).
- Controles: A/D ou setas andam; W/Espaço/seta pra cima pulam (pulo duplo no ar); clique ou J atira; Enter/Espaço/clique avançam o diálogo.

## Fases

### Fase 1: 2020, O primeiro encontro (FEITA em 2D)
- Cenário: cinema drive-in à noite. Carros e van como plataformas, barraquinha de pipoca, telona no fim.
- Robô gigante do drive-in aparece ao lado da telona; arma: pipoca.

### Fase 2: 2021, O pedido (FEITA em 2D)
- Fato real: jantar no dia 1º de maio de 2021, mas a conversa foi depois da meia-noite (dia 2). Na hora ELA combinou que valia dia 1; hoje ela jura que foi dia 2. Churrasqueira da casa da mãe do dono, à noite, no banco. Ele pediu em namoro, ela disse NÃO; depois de um silêncio, ELA perguntou se ele queria, e ele aceitou.
- Cenário de lado: casa (esquerda) → piscina (buraco para pular) → bancos + braseiro + mesa (direita). Fotos em `docs/referencias/fase2-*.jpg`.
- Taturana gigante (real: uma lagarta queimou ela em 2026 no mesmo lugar; a memória dele joga a lagarta na noite do pedido). Arma: espetinho. Piada recorrente: "dia 1" vs "dia 2".

### Fases 3 a 5: 2022 a 2024 (PENDENTE)
Para cada ano, o dono informa:
- O momento marcante (viagem, mudança, perrengue, algo engraçado).
- Um inimigo ou obstáculo absurdo que represente isso.
- Uma variação de regra opcional (no máximo uma por fase).

| Fase | Ano | Momento marcante | Inimigo/obstáculo | Regra extra |
|------|-----|------------------|-------------------|-------------|
| 3 | 2022 | ? | ? | ? |
| 4 | 2023 | ? | ? | ? |
| 5 | 2024 | ? | ? | ? |

### Fase 6: hoje (PROPOSTA, a confirmar)
Sem inimigo: coletar "lembranças" e no final uma mensagem pessoal do dono. Alternativa: chefão final. Decisão pendente.

## Pendências gerais
- Roteiro das fases 3 a 6.
- Modo 2 jogadores no mesmo teclado (estilo Fogo e Água)? Pergunta em aberto.
- Sprites próprios dela e dele (refinar no fim).
- Nome da namorada (para textos personalizados).
- Mensagem final (dono escreve).
- Áudio/música: opcional, só se sobrar tempo.
- Hospedagem: Netlify ou GitHub Pages, mais zip local como plano B.
