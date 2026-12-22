# Roteiro e contexto do projeto

## Ideia
Um jogo que "conta a nossa história" em 8 fases: uma por ano de namoro (2020 a 2026) e a última, "hoje". A graça é a piada: o jogo é como o dono LEMBRA da história, então tudo é exagerado e distorcido (monstros absurdos, cenários meio errados).

Tela de abertura (texto exato):
> "Fiz um jogo de como eu me lembro da nossa história. Me perdoa se algo saiu distorcido."

Formato: plataforma 2D em pixel art, visto de lado (pivô de 14/12; o 3D foi removido). Referências: Hollow Knight simplificado (noite, parallax, silhuetas) e Fogo e Água (dupla de personagens com cores fortes). A jogadora controla "ela"; o dono ("eu") é NPC acompanhante.

## Restrições
- Plataforma: navegador no PC (teclado + mouse).
- Prazo: aniversário em 24/12; pronto até 20/12.
- Escopo: 10 a 15 minutos de jogo no total, 8 fases curtas.
- Dono não é de front-end e testa o jogo a cada etapa; vai descrever ou mandar prints do que estiver estranho.

## Cronograma
- Até 15/12: fases 1 e 2 em 2D (feito).
- Fase 3 e fase 4 (feitas) ficaram prontas em 18/12.
- Fase 5 (2024) e fase 6 (2025) (feitas) ficaram prontas em 19/12.
- Fase 7 (2026, show da Sabrina Carpenter) pronta.
- Próximo: fase 8, polimento, teste num PC comum, deploy.
- 24/12: entrega.

## Personagens
- **Ela (jogável):** sprite rosa (placeholder do pacote Kenney). Refinar no fim (cabelo, roupa).
- **Eu (NPC):** sprite azul, segue ela, reage e aparece nas cenas. Refinar no fim.
- **Inimigos:** pixel art própria desenhada como dados (robô da fase 1, taturana da fase 2, cinco bandidinhos da fase 3, serpente Amaru da fase 4, caranguejos e os robôs Duda e Reinaldo da fase 5, ETzinhos e o ET chefe da fase 6, Sabrina e dançarinos da fase 7).
- **Agune (figurante):** amigo que busca a gente de carro na fase 3; usa um quadro do pacote Kenney e chega num carro verde desenhado como dados.
- **Senhora andina (figurante):** moradora local da fase 4 que oferece a muña; desenhada como dados, em dois quadros de passo.
- **Amigos (figurantes da fase 6):** quatro amigos do grupo de São Thomé das Letras, sem nome (chamados só de "Amigo"); usam quadros do pacote Kenney que ela, o `eu` e o Agune não usam.
- **Isa e Kaynã (figurantes da fase 5):** amigos dela, atores de atlas com nome falado; usam os mesmos quadros de dois dos amigos da fase 6.
- **Duda e Reinaldo (fase 5):** amigos dela, desenhados como dados em duas versões: pessoa de roupa de praia e robô de visor vermelho com o mesmo cabelo.
- **Rodrigo (fase 5):** amigo dela, só em pessoa (cabelo curto castanho, camisa verde e bermuda laranja); nunca vira robô e fica encolhido com Isa e Kaynã.
- Controles: A/D ou setas andam; W/Espaço/seta pra cima pulam (pulo duplo no ar); clique, X ou J atira; Enter/Espaço/clique avançam o diálogo.

## Fases

### Fase 1: 2020, O primeiro encontro (FEITA em 2D)
- Cenário: cinema drive-in à noite. Carros e van como plataformas, barraquinha de pipoca, telona no fim.
- Robô gigante do drive-in sai do chão perto da telona, no meio de uma chuva de pedras e torrões, sem dizer nada; arma: pipoca. A luta segue sem pausa (não há cena de metade da vida).
- Abertura: "Foi num cinema de carros que nós fizemos nosso primeiro encontro. Eu lembro como se fosse hoje."
- Reação dela: "Você falou que ia ser um encontro tranquilo!"

### Fase 2: 2021, O pedido (FEITA em 2D)
- Fato real: jantar no dia 1º de maio de 2021, mas a conversa foi depois da meia-noite (dia 2). Na hora ELA combinou que valia dia 1; hoje ela jura que foi dia 2 (no jogo ela corrige: "O pedido foi depois da meia-noite, João, foi dia 2!"). Churrasqueira da casa da mãe do dono, à noite, no banco. Ele pediu em namoro, ela disse NÃO; depois de um silêncio, ELA perguntou se ele queria, e ele aceitou.
- Cenário de lado: casa (esquerda) → piscina (buraco para pular) → bancos + braseiro + mesa (direita). Fotos em `docs/referencias/fase2-*.jpg`.
- Taturana gigante (real: uma lagarta queimou ela em 2026 no mesmo lugar; a memória dele joga a lagarta na noite do pedido). Arma: espetinho. Piada recorrente: "dia 1" vs "dia 2".

### Fase 3: 2022, A volta do show (FEITA em 2D)
- Fato real: fomos a um show da Doja Cat e não planejamos a volta. Madrugada, na rua, sem transporte público, Uber passando de R$ 300. O amigo Agune foi buscar a gente. Na versão do jogo, uma gangue de bandidinhos aparece e ELA nos protege.
- Cenário de lado, noite urbana (100 colunas): a casa de show à esquerda, com letreiro neon "DOJA CAT", a placa de gato neon e um PALCO com a Doja Cat em cima (pele marrom, cabelo longo e volumoso, body rosa brilhante, botas prateadas, microfone, acenando; holofotes rosa, ciano e roxos) → rua com carros estacionados (plataformas) e um vão de 5 tiles que só o pulo duplo cruza por cima → poça de bueiro → carro azul + ponto de ônibus fechado (o teto é plataforma) → segunda poça → arena livre no fim. Prédios com janelas acesas ao fundo (parallax).
- Poucas piadas, o tom é de narração: a intro usa o passo `narrate` (caixa de diálogo sem nome, voz do narrador).
  - "2022. O show da Doja Cat acabou."
  - "Duas da manhã, sem ônibus, sem metrô, e o Uber custando mais de R$ 300."
  - "A única saída: ligar pro Agune e esperar."
- Bandidinhos (`bandit`, ids `bandido1` a `bandido5`): bandido de desenho animado do tamanho da jogadora, um pouco mais alto (gorro, máscara de olho, camisa listrada, saco com "$" nas costas), sem arma, fracos: morrem com 2 tiros e caem como a taturana. Chegam juntos, andando em paralelo; o `bandido1` diz "PASSA O CELULAR!" e o `eu` responde "Eu lembro bem como você salvou a gente deles!!".
- Arma da fase: `pistol` (pistolinha, tiro pequeno amarelo claro).
- Vitória: ela diz "Não tem jeito, eu sou foda...", a tela vai para o preto e volta; o carro verde do Agune (figurante desenhado, `carroAgune`) entra pela direita, dirigindo, e para perto deles; o Agune aparece ao lado da porta, anda até eles e diz "Chegou a carona!!"; os dois pulam de alegria ("Aeee!" do `eu` e depois dela).
- Mensagens: vitória "Salvos pela carona!" / "Chegamos em casa às 4h da manhã."; derrota "Levaram o celular..." / "Tenta de novo!".

### Fase 4: 2023, A Montanha Colorida (FEITA em 2D)
- Fato real: viagem ao Peru, subida da Vinicunca (Montanha Colorida), a 5.200 m de altitude. Perto do topo ela não conseguia respirar e sentou. Uma senhora do lugar ofereceu muña (erva andina); ela cheirou, a respiração voltou e ela chegou ao topo.
- Tom: poucas piadas, narração sóbria e carinhosa. Dia, céu azul forte (junto com a fase 5, as únicas de dia; as outras são de noite ou de entardecer).
- Cenário de lado (100 colunas): a trilha sobe em degraus, do chão baixo até um platô no topo. Ao fundo: nuvens, picos nevados (o Ausangate), a montanha de faixas coloridas (a Vinicunca) e morros verde-oliva da puna. Em cima do chão: alpacas com manta colorida, apachetas (pilhas de pedras com bandeirola) e a placa "VINICUNCA 5200 m" no topo. Entre as colunas 39 e 55 há duas pedras com um vão de 5 tiles que se cruza por cima com o pulo (opcional: dá para contornar pelo chão do vão). O platô final (colunas 72 a 99) é a arena.
- Arma da fase: `sling` (huaraca, a funda andina), com pedrinha cinza como tiro.
- Regra extra: ar rarefeito (`thinAir`). Enquanto joga, a vida dela cai devagar (0,5 por segundo) até um piso de 35, e nunca mais. Não acontece durante cutscene. Assim a luta com o Amaru é sempre contra o relógio da altitude, mas o ar sozinho nunca mata.
- Chefe: **Amaru**, serpente do arco-íris de duas cabeças (id `amaru1`, tipo `amaru`), escondido no fim do platô. Corpo em faixas de arco-íris, uma cabeça de cada lado, ele rasteja pelo chão como uma cobra, cada pedaço do corpo sobe e desce os degraus na sua vez. Vida de 20 tiros de funda (luta de uns 12 segundos), anda a 2,4 tiles/s, dano 5 com recarga de 1,4 s, derrota `fall`.
- Roteiro em quatro momentos:
  - `intro`: fade do preto, três narrações ("2023. Peru.", "Montanha Colorida: 5.200 metros de altitude.", "Quanto mais alto, menos ar."), a câmera passeia até o platô e volta a seguir.
  - gatilho `amaruEntrance` (ela chega ao platô, x = 74): narração ("Lá em cima vivia o Amaru, a serpente do arco-íris."), o Amaru aparece, diz "Aqui em cima, o ar é meu." e a luta começa.
  - gatilho `munaRescue` (o Amaru passa da metade da vida): a tela vai para o preto, ela fica sem ar e senta ("Não... consigo... respirar..."), o `eu` se desespera ("Amor?!"), a senhora chega ("Toma, cheira isso. É muña."), narração ("Ela cheirou com tudo. Sem pensar duas vezes."), a vida dela volta ao máximo (passo `restoreLife`), ela levanta ("Voltei!") e a senhora vai embora.
  - `victory`: espera a queda do Amaru, a câmera e os dois caminham até a placa; ela diz "Cheguei no topo!" e o `eu`, "Você conseguiu!"; a tela vai para o preto.
- Mensagens: vitória "Topo da Montanha Colorida!" / "5.200 metros, e ela subiu até o fim."; derrota "Faltou ar..." / "Cheira a muña e tenta de novo!".

### Fase 5: 2024, Praia da Baleia (FEITA em 2D)
- Fato real: viagem à Praia da Baleia (litoral norte de SP) com os amigos dela: Reinaldo, Isa, Kaynã, Rodrigo e Duda. Na versão do jogo, os dois descobrem que a **Duda e o Reinaldo são robôs**, brigam com eles e protegem a Isa, o Kaynã e o Rodrigo.
- Tom: carinhoso, poucas piadas. Dia de sol, praia normal.
- Cenário de lado (100 colunas, 14 linhas): areia clara, duas dunas de 1 tile e uma pedra de 2 tiles como plataforma opcional. Ao fundo, céu e nuvens de dia, morros verdes da mata atlântica e o mar azul com faixa de espuma. Guarda-sóis coloridos, coqueiros, canga, cadeira e um quiosque de palha logo antes da arena, no fim do mapa.
- Arma da fase: `waterGun` (pistola d'água, gota azul clara; dano e ritmo iguais aos da funda).
- Inimigos: três **caranguejos** vermelhos pelo caminho (`caranguejo1` a `caranguejo3`, tipo `crab`, 2 tiros, dano 6, devagar) e, na arena, os dois **robôs disfarçados** (`roboDuda1` e `roboReinaldo1`, escondidos até a revelação): corpo cinza, visor vermelho e o cabelo da pessoa que substituem; 6 tiros cada (12 no total), dano de contato 5.
- Roteiro em três momentos:
  - `intro`: fade do preto, duas narrações ("2024. Praia da Baleia." e "Sol, mar e os amigos dela: Reinaldo, Isa, Kaynã, Rodrigo e Duda."), com os cinco amigos parados perto do início, sem falas; a câmera passeia pela praia e volta a seguir ela.
  - gatilho `robotReveal` (ela chega à arena, x = 74): a tela vai para o preto e volta com os cinco amigos na arena (Isa, Kaynã e Rodrigo junto do quiosque, Duda e Reinaldo à direita). Duda e Reinaldo tremem e soltam faíscas, a narração diz "Tinha alguma coisa estranha com a Duda e o Reinaldo...", o `eu` diz "Eles são robôs!", os dois viram robôs no mesmo lugar, Isa, Kaynã e Rodrigo gritam juntos "Protege a gente!" (balão com o nome "Isa, Kaynã e Rodrigo") e se encolhem. A luta começa; a proteção é só narrativa.
  - `victory`: espera a queda dos robôs, a tela vai para o preto e volta com Isa e Kaynã de pé ao lado dos dois; Isa e Kaynã pulam de alegria e ela diz "Ninguém mexe com os meus amigos."; a tela vai para o preto.
- Mensagens: vitória "Praia da Baleia salva!" / "Isa e Kaynã a salvo, e o mar continua lindo."; derrota "Curto-circuito..." / "Tenta de novo, a maré tá subindo!".

### Fase 6: 2025, São Thomé das Letras (FEITA em 2D)
- Fato real: viagem com amigos a São Thomé das Letras (MG), cidade das cachoeiras, das ladeiras de pedra e das lendas de disco voador. Na versão do jogo a lenda é verdade.
- Tom: poucas piadas, narração leve. Entardecer: céu em degradê de azul a laranja, postes acesos.
- Cenário de lado (100 colunas, 16 linhas): começa numa cachoeira com poço (um buraco raso de 1 tile, a água é só desenho), com os quatro amigos parados ao lado. Depois sobe uma ladeira de pedra em degraus de até 2 tiles (casinhas e lojinhas coloridas, postes, lajes de quartzito, a igreja amarela de duas torres com cúpula branca no meio do caminho) até o morro final, plano, que é a arena, com a cruz do morro ao fundo e uma cruz grande em cima.
- Arma da fase: `quartzChip` (lasca de quartzito, tiro pequeno cinza claro; dano e ritmo iguais aos da funda).
- Inimigos: cinco **ETzinhos** (`etzinho1` a `etzinho5`, tipo `etzinho`) espalhados pela ladeira: ETs verdes pequenos, de olho preto, que morrem com 2 tiros, andam subindo e descendo os degraus (`followsGround`) e têm o dano do bandido. O chefe é o **ET** (`et1`, tipo `et`), cabeção verde de olhos pretos que anda pelo chão, escondido até a cena; morre com 20 tiros (luta de uns 12 s) e tem dano 5, como o Amaru. Nenhum dos dois fala.
- Roteiro em três momentos:
  - `intro`: fade do preto, duas narrações ("2025. São Thomé das Letras." e "Cachoeira, ladeira de pedra e os amigos de sempre."), o `eu` diz "Dizem que aqui já apareceu disco voador." e ela responde "É só lenda, amor."; a câmera passeia pela ladeira e volta a seguir ela.
  - gatilho `saucerEntrance` (ela chega ao morro, x = 74): a câmera vai para a arena, o disco voador (figurante desenhado, `discoVoador`, com luzes que piscam) desce do céu e para flutuando, o ET aparece embaixo dele, pula, e a narração diz "A lenda era verdade.".
  - `victory`: espera a queda do ET, o disco voador sobe e some, ela diz "Ele foi embora!", a tela vai para o preto e volta com os quatro amigos ao lado dos dois; o `eu` diz "Agora sim: o pôr do sol de São Thomé." e os amigos pulam de alegria; a tela vai para o preto.
- Mensagens: vitória "Pôr do sol em São Thomé!" / "Cachoeira, amigos e um disco voador a menos."; derrota "Abduzida..." / "Tenta de novo, a nave já tá voltando!".

### Fase 7: 2026, show da Sabrina Carpenter (FEITA em 2D)
- Fato real: o show da Sabrina Carpenter. Na versão do jogo a cantora e os dançarinos atacam o público. Tom: poucas falas e poucas piadas, narração leve; é a "irmã" da fase 3 (show da Doja Cat), desta vez com a volta planejada.
- Cenário de lado (100 colunas, 16 linhas), noite de festival: o mesmo desenho da fase 3 (duas poças com pulo duplo, vão de 5 tiles), com pilhas de cases e de caixas de som no lugar dos carros e um food truck cor-de-rosa no lugar do ponto de ônibus. O palco da Sabrina (estrutura branca de dois andares, torres de vidro, escada em caracol, letreiro "SC" de lâmpadas, luzes verdes e feixes de holofote) fica NO FIM do mapa, ao fundo da arena.
- Arma da fase: `pistol` (a pistolinha da fase 3).
- Inimigos: a **Sabrina** (`sabrina1`, loira de franja, conjunto verde-limão com franja prateada e microfone), com 6 tiros de vida e um ataque especial: pula em arco em cima da jogadora (`leap`); e quatro **dançarinos** (`dancarino1` a `dancarino4`, preto e rosa com brilho, dois visuais), com 2 tiros cada. Todos escondidos até a cena.
- Roteiro em três momentos:
  - `intro`: fade do preto, duas narrações ("2026. Show da Sabrina Carpenter." e "Dessa vez, até a volta tava planejada."), a câmera passeia até o palco, onde a Sabrina canta lá em cima, e volta a seguir ela.
  - gatilho `sabrinaEntrance` (ela chega à arena, x = 72): a câmera vai ao palco, a narração diz "...mas ninguém planejou isso.", a Sabrina diz "Please, please, please!", desce até o chão da arena e vira a inimiga, os dançarinos entram pelos lados do palco e a luta começa.
  - `victory`: espera a queda dos inimigos, ela diz "Melhor show da vida!", os dois pulam de alegria e a tela vai para o preto.
- Mensagens: vitória "Show salvo!" / "E dessa vez a volta pra casa foi tranquila."; derrota "Sem bis..." / "Tenta de novo, a Sabrina tá esperando!".

### Fase 8: hoje (PROPOSTA, a confirmar)
Sem inimigo: coletar "lembranças" e no final uma mensagem pessoal do dono. Alternativa: chefão final. Decisão pendente.

## Pendências gerais
- Roteiro da fase 8 ("hoje").
- Modo 2 jogadores no mesmo teclado (estilo Fogo e Água)? Pergunta em aberto.
- Sprites próprios dela e dele (refinar no fim).
- Nome da namorada (para textos personalizados).
- Mensagem final (dono escreve).
- Áudio/música: opcional, só se sobrar tempo.
- Hospedagem: Netlify ou GitHub Pages, mais zip local como plano B.
