# Montar a Evolution API numa VPS (paga)

Leia isto inteiro antes de começar. **Confira cada comando na documentação oficial atual**
(https://doc.evolution-api.com e o repositório oficial da Evolution no GitHub): nome da imagem Docker,
variáveis e rotas mudam entre versões. O que está aqui é o roteiro, não a verdade da versão do dia.

## 0. O que a pessoa precisa ter
- Uma VPS paga com Ubuntu 22.04 ou 24.04 e 2 GB de memória ou mais, o IP e o usuário (geralmente `root`).
- Um **chip separado** com WhatsApp, num celular à mão, para ler o QR code.

## 1. Acesso por chave, sem senha no chat
1. Você gera a chave local: `ssh-keygen -t ed25519 -f ~/.ssh/whats_vps -N ""`.
2. **Ela** roda, numa janela de terminal dela: `ssh-copy-id -i ~/.ssh/whats_vps.pub USUARIO@IP` e digita a
   senha da VPS ali. A senha nunca passa por você.
3. Você confere: `ssh -i ~/.ssh/whats_vps USUARIO@IP 'uname -a'`.

## 2. Docker
Instale pelo script oficial do Docker e confira `docker compose version`. Abra só as portas 22, 80 e 443
no firewall (`ufw allow OpenSSH`, `ufw allow 80`, `ufw allow 443`, `ufw enable`). A porta da Evolution
(8080) **não** fica aberta para fora: só o Caddy fala com ela.

## 3. A Evolution
Numa pasta `~/evolution` da VPS, use o `docker-compose` e o `.env` de exemplo **do repositório oficial**
(Evolution v2, com Postgres e Redis). Antes de subir:
- gere a chave **na própria VPS**: `openssl rand -hex 32`, e ponha em `AUTHENTICATION_API_KEY` no `.env`.
  Ela nunca aparece no chat nem no seu terminal;
- `SERVER_URL` = o endereço HTTPS do passo 4;
- deixe a Evolution escutando só em `127.0.0.1:8080`.

`docker compose up -d` e confira os logs (`docker compose logs --tail 50`).

## 4. HTTPS (o Worker não chama IP puro)
Sem domínio, use o sslip.io: o IP `203.0.113.5` vira `evo.203-0-113-5.sslip.io`, que já aponta para a VPS.
Com domínio próprio, crie um registro A apontando para o IP e use ele.

Suba um Caddy (pacote oficial ou container) com:
```
evo.203-0-113-5.sslip.io {
  reverse_proxy 127.0.0.1:8080
}
```
O Caddy pega o certificado sozinho. Confira: `curl -s https://evo.203-0-113-5.sslip.io` responde.

## 5. A instância e o QR code
Com a chave lida **na VPS** (nunca impressa):
- crie a instância (rota de criar instância da documentação, com `qrcode: true`), nome sugerido `empresa`;
- busque o QR (rota de conectar instância), salve o base64 como `qr.png` **na máquina dela** e abra
  (`open qr.png` no Mac). Ela lê com o celular do **chip separado**: WhatsApp → Aparelhos conectados.
- confira o estado da conexão (rota de estado da instância) até dar `open`. Apague o `qr.png`.

## 6. Ligar no Worker sem a chave passar por você
```bash
ssh -i ~/.ssh/whats_vps USUARIO@IP "grep '^AUTHENTICATION_API_KEY=' ~/evolution/.env | cut -d= -f2-" \
  | (cd worker && npx wrangler secret put EVOLUTION_CHAVE)
```
`EVOLUTION_URL` = `https://evo.203-0-113-5.sslip.io` e `INSTANCIA` = `empresa`, em `vars` no
`wrangler.jsonc`. Volte para o passo 5 da skill.

## Se der errado
- Certificado não sai: a porta 80 precisa estar aberta e o nome tem que apontar para o IP certo.
- QR expira rápido: busque de novo e leia na hora.
- O WhatsApp desconectou o número: pode ser bloqueio da API não oficial. É por isso que o chip é separado.
