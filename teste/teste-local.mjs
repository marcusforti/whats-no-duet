// Teste do conector sem internet e sem WhatsApp: node teste/teste-local.mjs
// Roda as travas em modo teste e depois com uma ponte de mentira (nada sai de verdade).
import conector from "../worker/whats-mcp.js";

let falhas = 0;
const confere = (nome, ok, detalhe) => {
  console.log(`${ok ? "ok   " : "FALHA"} ${nome}${ok ? "" : "  →  " + detalhe}`);
  if (!ok) falhas++;
};

const novoKV = () => {
  const m = new Map();
  return { get: async (k) => m.get(k) ?? null, put: async (k, v) => m.set(k, v), _m: m };
};

async function chama(env, name, args) {
  const r = await conector.fetch(new Request("https://teste.dev/mcp/" + env.SEGREDO, {
    method: "POST",
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  }), env);
  return (await r.json()).result.content[0].text;
}

// 1. modo teste
const env = { SEGREDO: "s3gr3do", PODE_RECEBER: "5511999990000", LIMITE_DIA: "2", LOG: novoKV() };
confere("ler em modo teste", (await chama(env, "ler_conversas", {})).startsWith("MODO TESTE"));
const a = await chama(env, "mandar_mensagem", { numero: "5511999990000", texto: "oi" });
confere("manda pro próprio número (finge)", a.startsWith("MODO TESTE: eu mandaria"), a);
confere("recusa número fora da lista", (await chama(env, "mandar_mensagem", { numero: "5511888887777", texto: "oi" })).includes("não está na lista"));
confere("recusa preço", (await chama(env, "mandar_mensagem", { numero: "5511999990000", texto: "fica R$ 50" })).includes("preço"));
confere("recusa prazo", (await chama(env, "mandar_mensagem", { numero: "5511999990000", texto: "o prazo é sexta" })).includes("preço"));
await chama(env, "mandar_mensagem", { numero: "5511999990000", texto: "segunda" });
confere("respeita o limite do dia", (await chama(env, "mandar_mensagem", { numero: "5511999990000", texto: "terceira" })).includes("limite"));
const errado = await conector.fetch(new Request("https://teste.dev/mcp/outro", { method: "POST", body: "{}" }), env);
confere("link com segredo errado não abre", errado.status === 404, errado.status);
const semLog = await chama({ ...env, LOG: undefined }, "mandar_mensagem", { numero: "5511999990000", texto: "oi" });
confere("sem o KV LOG não manda", semLog.includes("LOG"), semLog);

// 2. ponte de mentira (Evolution falsa)
const pedidos = [];
const fetchReal = globalThis.fetch;
globalThis.fetch = async (url, op) => {
  pedidos.push({ url: String(url), corpo: JSON.parse(op.body) });
  if (String(url).includes("/chat/findChats")) {
    return Response.json([{ remoteJid: "5511999990000@s.whatsapp.net", pushName: "Fulano", lastMessage: { message: { conversation: "bom dia" } } },
                          { remoteJid: "123@g.us", pushName: "grupo" }]);
  }
  return Response.json({ ok: true });
};
const env2 = { ...env, LOG: novoKV(), EVOLUTION_URL: "https://evo.exemplo.dev/", EVOLUTION_CHAVE: "x", INSTANCIA: "teste" };
const lidas = await chama(env2, "ler_conversas", {});
confere("lê conversas pela ponte (sem grupo)", lidas.includes("Fulano") && !lidas.includes("grupo"), lidas);
const m = await chama(env2, "mandar_mensagem", { numero: "+55 (11) 99999-0000", texto: "oi de verdade" });
confere("manda pela ponte", m.startsWith("Mandei") && pedidos.some((p) => p.url.endsWith("/message/sendText/teste")), m);
pedidos.length = 0;
await chama(env2, "mandar_mensagem", { numero: "5511888887777", texto: "oi" });
confere("trava vale com a ponte ligada", pedidos.length === 0);
globalThis.fetch = fetchReal;

console.log(falhas ? `\n${falhas} falha(s). Não publique.` : "\nTudo certo. Pode publicar.");
process.exit(falhas ? 1 : 0);
