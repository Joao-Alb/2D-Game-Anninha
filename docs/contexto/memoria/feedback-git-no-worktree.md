---
name: feedback-git-no-worktree
description: NUNCA usar git worktree (nem isolation "worktree" em agentes); commits em branches diferentes são permitidos
metadata:
  type: feedback
---

NUNCA usar `git worktree` nem `isolation: "worktree"` ao chamar agentes. Pode commitar e criar branches livremente.

**Why:** pedido explícito do dono (2026-12-04).

**How to apply:** ao delegar para hesse/camus/machado, nunca passar isolation worktree; trabalhar sempre no diretório do projeto, usando branches comuns.
