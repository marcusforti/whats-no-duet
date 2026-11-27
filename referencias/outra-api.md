# Ligar outra API de WhatsApp (paga) no lugar da Evolution

O conector separa **a ponte** (quem conversa com a API) **das travas** (lista, limite, preço/prazo/escopo,
registro). Outra API é só outra entrada no objeto `PONTES` do `worker/whats-mcp.js`. As travas não mudam.

## Como escrever a entrada
1. Leia a documentação **oficial** da API que a pessoa assinou. Ache três coisas: como autentica
   (header, token na URL), a rota que **lista conversas** e a rota que **manda texto**.
2. Escreva a entrada com o mesmo formato da `evolution`:

```js
nome_da_api: {
  pronta: (env) => Boolean(env.API_URL && env.API_CHAVE),          // o que precisa existir
  async ler(env, n) {                                               // → [{ nome, numero, ultima }]
    // chame a rota de conversas e devolva no máximo n, só contatos (sem grupo)
  },
  async mandar(env, numero, texto) {                                // numero chega só com dígitos
    // chame a rota de mandar texto; se a resposta não for ok, lance um Error
  },
},
```

3. Ponha `PONTE` = `"nome_da_api"` em `vars`. Endereço em `vars`; chave por `wrangler secret put`,
   digitada pela pessoa.
4. Acrescente no `teste/teste-local.mjs` um bloco com `fetch` falso para essa API, igual ao da Evolution,
   e rode `npm run teste`. Só suba se der "Tudo certo".

## Regras
- **Não mexa** em `mandar_mensagem` além de chamar `ponte(env).mandar`. As travas vêm antes da ponte.
- Se a API não lista conversas, `ler` devolve `[]` e você avisa a pessoa que só o envio funciona.
- **API oficial da Meta (WhatsApp Cloud API):** ela não lista conversas (só chega mensagem por webhook) e
  fora da janela de 24 h só manda modelo aprovado. Dá para ligar só o `mandar`, e avise isso antes.
- Se a documentação não estiver clara, diga isso à pessoa em vez de adivinhar a rota.
