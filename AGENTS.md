# WhatsApp no Claude (conector com travas)

Este repositório instala um conector MCP que deixa o Claude ler conversas e mandar mensagem no WhatsApp,
num Worker grátis da Cloudflare, com travas: só manda quando o dono pede, só para quem está na lista,
nunca fala preço/prazo/escopo, tem limite por dia e guarda tudo o que mandou.

**Se a pessoa pediu para instalar, siga `.claude/skills/instalar-whats/SKILL.md` do começo ao fim.**
Vale para Claude Code, Codex e qualquer agente. Uma pergunta por vez, em português simples.

## Mapa
- `worker/whats-mcp.js` · o conector (um arquivo só). As travas ficam fora de `PONTES`; outra API de
  WhatsApp é só outra entrada em `PONTES`.
- `worker/wrangler.jsonc` · configuração do Worker (sem segredo dentro).
- `teste/teste-local.mjs` · `npm run teste`, sem internet e sem WhatsApp. Rode antes de cada deploy.
- `referencias/evolution-na-vps.md` · montar a Evolution numa VPS paga.
- `referencias/outra-api.md` · ligar uma API de WhatsApp paga no lugar da Evolution.

## Regras
- Nunca criar conta, assinar ou pagar pela pessoa. Nunca pedir chave no chat (vai por `wrangler secret put`,
  digitada por ela).
- Nunca ligar a ponte no número pessoal. Sempre um chip separado.
- Nunca tirar as travas do conector. Pode mudar valores (limite, lista), não remover a regra.
- `MEU-LINK.txt` é a chave do conector: nunca vai para o git nem para o chat.
