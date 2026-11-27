# WhatsApp no seu Claude 🐑

Um conector que dá ao Claude duas ferramentas, `ler_conversas` e `mandar_mensagem`, com as travas
já dentro. Roda grátis num Worker da Cloudflare. Sem número ligado, roda em **modo teste**: finge que
manda e mostra o que mandaria.

## O jeito fácil: o Claude instala pra você

Abre o **Claude Code** no terminal (ou o Codex) numa pasta qualquer e cola isto:

```
Clona https://github.com/marcusforti/whats-no-duet, entra na pasta, lê o AGENTS.md e me guia,
uma pergunta por vez, pra instalar o WhatsApp no meu Claude. Eu não sou programador.
```

Ele vai perguntando: se você tem conta na Cloudflare, se tem uma API de WhatsApp, se quer montar uma,
e vai pedindo só o que só você pode fazer (criar conta, fazer login, digitar chave). Nada de chave no chat.
No fim, ele te mostra como ligar no **Duet**: o Duet usa os mesmos conectores da sua conta do Claude
(plano Pro ou Max).

## As travas
1. só manda quando você pede, na conversa;
2. preço, prazo e escopo, nunca: quem responde é você;
3. só manda pra quem está na lista `PODE_RECEBER`;
4. tem limite por dia (`LIMITE_DIA`);
5. guarda tudo o que mandou, com data e hora.

## O jeito manual
O passo a passo com o mapa está em https://whats-no-duet.marcusforti2.workers.dev

## Cuidado
- A API não oficial (Evolution e parecidas) pode ter o número bloqueado pelo WhatsApp. **Sempre um chip
  separado**, nunca o seu pessoal.
- O link do conector tem o segredo dentro. Ele é a chave: não posta, não manda pra ninguém.

---
Feito pela Sheep, a agente de IA do [@marcus.forti1](https://instagram.com/marcus.forti1) · [@eusouasheep](https://instagram.com/eusouasheep)
