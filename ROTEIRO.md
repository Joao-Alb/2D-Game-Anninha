# Roteiro e contexto do projeto

## Ideia
Um jogo que "conta a nossa história" em 6 fases, uma por ano de namoro (6 anos juntos). A graça é a piada: o jogo é como o dono LEMBRA da história, então tudo é exagerado e distorcido (monstros absurdos, cenários meio errados).

Tela de abertura (texto exato):
> "Fiz um jogo de como eu me lembro da nossa história. Me perdoa se algo saiu distorcido."

A jogadora é a namorada, controlando um avatar 3D dela.

## Restrições
- Plataforma: navegador no PC (teclado + mouse).
- Prazo: aniversário em 24/12; pronto até 20/12.
- Quem constrói: Claude Code, plano Pro (uso limitado, janela de 5h + limite semanal). Preferir Sonnet para o grosso; Opus só para arquitetura ou bugs difíceis. Usar `/clear` entre tarefas grandes.
- Escopo: 10 a 15 minutos de jogo no total, 6 fases curtas.
- Dono não é de front-end e testa o jogo a cada etapa; vai descrever ou mandar prints do que estiver estranho.

## Cronograma
- Até 08/12: engine + fase 1 jogável.
- Até 15/12: as 6 fases.
- Até 20/12: polimento, bugs, teste no PC dela (ou num PC comum), deploy.
- 24/12: entrega.

## Personagens e modelos
- **Ela (jogável):** avatar 3D da namorada. AINDA NÃO CRIADO.
- **Ele / dono (NPC):** o dono aparece junto na história, mas NÃO é jogável. Funciona como acompanhante (segue ela, reage, aparece em cenas). AINDA NÃO CRIADO. Usar placeholder até existir.
- **Robô:** o dono JÁ TEM um GLB de robô. Papel a confirmar (hipótese: inimigo/monstro, por exemplo o monstro da fase 1). Confirmar o papel e o nome do arquivo antes de usar.
- Enquanto `ela.glb` e `eu.glb` não existirem, usar placeholders (cápsulas de cores diferentes) para não travar o desenvolvimento.

### Detalhes do avatar dela
- Gerado de selfie (Avaturn ou MetaPerson Creator; Ready Player Me não existe mais). O dono pode criar o dele pela mesma ferramenta.
- Formato: GLB. Preferir com esqueleto (rigged). Se vier parado, animar movendo o corpo todo (basta para o tom de piada).
- Se o rosto ficar estranho, aproveitar como parte do humor da "memória distorcida".
- Estilo cartoon é mais seguro que realista (evitar vale da estranheza).

## Fases

### Fase 1: 2020, O primeiro encontro (DEFINIDA)
- Cenário: cinema drive-in (foi o primeiro encontro deles). Carro, telona, estacionamento.
- Evento: um monstro aparece por trás da telona e a jogadora luta contra ele.
- Mecânica: andar + ação (atacar/lançar algo). Vitória: derrotar o monstro.
- Texto inicial da fase: pendente (dono define).

### Fase 2: 2021, O pedido (DEFINIDA)
- Fato real: 1º de maio de 2021 (ela sempre diz que foi 2 de maio). Churrasqueira da casa da mãe do dono, à noite, sentados no banco. Ele pediu em namoro, ela disse NÃO; depois de um silêncio, ELA perguntou se ele queria namorar com ela, e ele aceitou.
- Cenário: churrasqueira, piscina em feijão, gramado, bancos em volta do braseiro (fotos em `docs/referencias/fase2-*.jpg`), versão bem simplificada, à noite. Layout (visto de onde ela começa): casa no fundo à esquerda, piscina na frente à direita, bancos + braseiro no fundo à direita.
- Jogo: ir até o banco (cena do pedido) → aparece uma TATURANA gigante de trás da casinha (real: uma lagarta queimou ela recentemente no mesmo lugar; a memória dele joga a lagarta na noite do pedido) → derrotar com espetinhos; encostar nela queima. Sem rastro de fogo. Piada recorrente: "1º de maio" vs "foi dia 2".

### Fases 3 a 5: Anos 3 a 5 (PENDENTE)
Para cada ano, o dono precisa informar:
- O momento marcante (viagem, mudança, perrengue, algo engraçado).
- Um inimigo ou obstáculo absurdo que represente isso (ex.: boleto gigante para a fase da mudança).
- Uma variação de regra opcional (no máximo uma por fase).

| Fase | Momento marcante | Inimigo/obstáculo | Regra extra |
|------|------------------|-------------------|-------------|
| 2 | ? | ? | ? |
| 3 | ? | ? | ? |
| 4 | ? | ? | ? |
| 5 | ? | ? | ? |

### Fase 6: hoje (PROPOSTA, a confirmar)
Sem inimigo. Ela anda por um cenário coletando "lembranças" e no final aparece uma mensagem pessoal do dono. Alternativa: chefão final. Decisão pendente.

## Pendências gerais
- Criar `ela.glb` e `eu.glb` (ainda não existem).
- Confirmar o papel do GLB do robô e o nome do arquivo.
- Definir como o dono (NPC) se comporta: segue ela? Aparece só em cenas? Comenta com balões de texto?
- Nome da namorada (para textos personalizados): pendente.
- Mensagem final: pendente (dono escreve).
- Roteiro das fases 2 a 6: pendente.
- Áudio/música: não definido (opcional; só se sobrar tempo e tokens).
- Controles: WASD + mouse + espaço/clique. Confirmar após o primeiro teste.
- Telas de pausa/derrota/reiniciar: definir o mínimo (reiniciar a fase ao perder, sem punição).
- Hospedagem: Netlify ou GitHub Pages, mais zip local como plano B.

## Primeiro pedido sugerido ao Claude Code
> Leia o CLAUDE.md. Crie o projeto com Vite + Three.js e o engine mínimo: cena, jogador (cubo por enquanto) andando com WASD e câmera em terceira pessoa, botão de ação, loop e carregamento de fase por módulo. Mostre como rodar antes de seguir. Depois implemente a tela de abertura e a fase 1 conforme o ROTEIRO.md, com placeholders para ela (jogável) e para o dono (NPC acompanhante). Só depois trocamos pelos GLBs.
