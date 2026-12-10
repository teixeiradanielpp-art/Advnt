# Calendário Roquikoques — créditos no servidor

Esta versão mantém os ficheiros visuais e o funcionamento do calendário original, mas passa o login, os créditos, os prémios diários, o limite do mini-jogo e as compras para uma Netlify Function com Netlify Blobs.

## O que foi alterado

- As contas e palavras-passe deixaram de estar no `script.js` público.
- Login e sessão usam um cookie `HttpOnly`, `Secure` e `SameSite=Lax`.
- O saldo, os dias já premiados, as compras e o limite diário do arcade ficam no Netlify Blobs.
- Cada conta começa com **0 créditos**, sem importar saldos antigos do `localStorage`.
- O prémio de 50 créditos por ornamento é atribuído uma única vez por conta.
- O arcade inicia uma partida no servidor e só aceita o resultado uma vez, depois de uma duração mínima. O servidor aplica 0,1 crédito por ponto e o limite de 20 créditos/dia.
- As compras são validadas e debitadas no servidor.
- `window.RQ` deixou de disponibilizar funções para aumentar/diminuir o saldo a partir do navegador.
- Os dados antigos de créditos em `localStorage` são ignorados. Visitas, desejos e recordes locais mantêm-se no navegador, como no site original.

## Publicar no Netlify

1. Descarrega e descompacta o ZIP.
2. Publica o projeto através de um repositório Git ligado ao Netlify (recomendado) ou pela Netlify CLI. O simples arrastar dos ficheiros para o Netlify Drop não é suficiente para publicar as Functions.
3. Em **Site configuration → Environment variables**, cria estas duas variáveis para o contexto de produção:

### `SESSION_SECRET`

Uma chave aleatória com pelo menos 32 caracteres. Podes gerar uma com:

```bash
openssl rand -base64 48
```

### `ACCOUNTS_JSON`

Um JSON com as cinco contas. Substitui cada valor `TROCAR_POR_UMA_PASSWORD_NOVA` por uma palavra-passe diferente e forte, escolhida por ti:

```json
{
  "ruth":   { "name": "Ruth",   "password": "TROCAR_POR_UMA_PASSWORD_NOVA" },
  "oscar":  { "name": "Oscar",  "password": "TROCAR_POR_UMA_PASSWORD_NOVA" },
  "daniel": { "name": "Daniel", "password": "TROCAR_POR_UMA_PASSWORD_NOVA" },
  "celina": { "name": "Celina", "password": "TROCAR_POR_UMA_PASSWORD_NOVA" },
  "negra":  { "name": "Negra",  "password": "TROCAR_POR_UMA_PASSWORD_NOVA" }
}
```

**Importante:** as palavras-passe antigas estavam no JavaScript público do site. Não as reutilizes. Guarda as novas apenas nas variáveis privadas do Netlify; não as coloques em `script.js`, HTML ou neste ZIP.

4. Guarda as variáveis e faz **Deploy → Trigger deploy → Clear cache and deploy site**.
5. Se publicares pela CLI, a partir da pasta do projeto executa:

```bash
npm install
npx netlify-cli deploy --prod --dir=. --functions=netlify/functions
```

6. Abre o site publicado, entra com cada conta e confirma que o saldo inicial é `0`.

## Testes depois do deploy

- Login com cada uma das cinco contas.
- Atualizar a página: a sessão deve continuar ativa.
- Sair e voltar a entrar: o saldo deve manter-se.
- Abrir um ornamento desbloqueado: deve atribuir 50 créditos só na primeira vez.
- Jogar uma partida completa com sessão iniciada: o servidor valida a partida e limita o ganho a 20 créditos por dia.
- Confirmar que o saldo e as compras continuam iguais noutro dispositivo.

## Loja

A loja continua com a configuração original (`LOJA_ATIVA = false`), portanto o botão permanece desativado/oculto na prática. Quando quiseres disponibilizá-la, altera essa constante para `true` no `script.js` e publica novamente. Os preços validados pelo servidor são: Arequipe 50, Foto secreta 100 e Desejo extra 150 créditos.

## Notas de segurança e limitações

- O servidor limita a pontuação do arcade a 225 pontos por partida e exige uma partida iniciada no servidor com pelo menos 40 segundos. Como o jogo e a física continuam a correr no navegador, isto reduz abuso simples, mas não torna a pontuação impossível de falsificar por alguém tecnicamente avançado. Para validação anti-batota forte, a lógica do jogo teria de ser executada no servidor.
- Netlify Blobs não oferece transações atómicas para operações financeiras concorrentes. Para um pequeno calendário com utilização normal é uma solução simples; se várias compras/recompensas simultâneas precisarem de consistência financeira rigorosa, migrar o saldo para uma base de dados transacional (por exemplo, Postgres/Supabase) é a opção correta.
- O prémio de cada ornamento é pedido apenas quando o próprio calendário permite abrir esse ornamento. Em dezembro, a API também recusa prémios de dias futuros.
- A loja permanece desligada por opção do projeto original; a API de compra já está implementada.

## Fotos das casinhas (Supabase)

Variáveis de ambiente no Netlify: `SUPABASE_URL` (ex. https://xxxx.supabase.co), `SUPABASE_SECRET_KEY` (service_role, só no servidor) e opcional `SUPABASE_BUCKET` (por defeito `recuerdos`).
No Supabase: Storage > New bucket `recuerdos` marcado como **Public**. Ações da API: `casa-list` (GET), `casa-upload`, `casa-delete` (POST). Ficheiros em `casa-N/<utilizador>.jpg` (1 foto por pessoa e casa).

### Arquivo das fotos
Foto ativa: `casa-N/<utilizador>/<data>_<hora>.jpg` (o site mostra a última do dia). Ao trocar ou quitar, a anterior é movida (não apagada) para `arquivo/casa-N/<utilizador>/`.
