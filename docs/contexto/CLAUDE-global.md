# Instruções globais

## Front-end (Three.js + Vite)

Todo código de front-end neste computador segue a arquitetura de camadas definida na skill **`frontend-architecture`** (`~/.claude/skills/frontend-architecture/SKILL.md`).

- Antes de criar, alterar ou revisar qualquer código de front-end, carregue essa skill e siga-a.
- Camadas: config → main.js → screens/objects → controllers → repositories/connectors/mappers → models.
- Regra de negócio fica SOMENTE em `controllers/`. Código sempre simples, legível por um júnior.
- Código de front-end sem NENHUM comentário (`//`, `/* */`, JSDoc). Ele deve ser claro só pelos nomes de funções, variáveis e constantes.
- Time de agentes de front-end:
  - **`hesse`** (Sonnet): desenvolvedor principal. Use para implementar as tasks de front.
  - **`camus`** (Opus): desenvolvedor. Use SOMENTE quando o usuário pedir diretamente pelo camus.
  - **`machado`**: revisor e consultor de arquitetura. Use depois de toda implementação e para dúvidas de "onde coloco isso?".
  - **`asimov`**: organizador/tech lead. Roda como sessão principal (`claude --agent asimov`), divide o trabalho, delega e chama o revisor.
- Testes de front com Vitest em `tests/`, cobrindo controllers e mappers.
- O dono dos projetos é desenvolvedor back-end e não conhece front-end. Explique decisões de front em linguagem simples, fazendo analogia com as camadas do back-end (middleware, app.py, resource, controller, repository/connectors/DTO, models).

## Git

- É PROIBIDO usar git worktree: nada de `git worktree`, da ferramenta EnterWorktree nem de `isolation: "worktree"` ao chamar agentes. Trabalhe sempre no diretório atual do projeto.
