# Planner 2027 — Dr. Robson Dieyson

**Propósito. Disciplina. Evolução.**
Marca institucional: Dr. Robson Dieyson — Saúde • Propósito • Vida Plena

Planner pessoal de vida e metas, instalável na tela de início (PWA), com sincronização na nuvem pelo Supabase.

## Estrutura

```
index.html             aplicativo completo (sem build)
config.js              endereço e chave pública do Supabase
sw.js                  funcionamento offline, avisos e badge
manifest.webmanifest   dados do app instalável
brand/                 logotipo oficial e símbolo dourado
icons/                 ícones do app (32 a 512 px, maskable, Apple)
supabase/schema.sql    tabela e regras de segurança (RLS) do banco
vercel.json            hospedagem na Vercel e horários dos lembretes
api/push.js            envio dos lembretes push
supabase/push.sql      tabela dos aparelhos para os lembretes
netlify.toml           configuração antiga do Netlify (sem uso)
```

## Colocar no ar (uma vez)

### 1. Supabase (banco de dados — plano gratuito)
1. Crie uma conta em https://supabase.com e um projeto novo (região: São Paulo).
2. Abra **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e toque em **Run**.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
4. Coloque as duas em `config.js`. Nunca use a chave `service_role`.

### 2. Netlify (hospedagem)
1. Em https://app.netlify.com → **Add new site → Import an existing project → GitHub** → escolha `planner-2027`.
2. Não precisa de comando de build. Publique.
3. Volte ao Supabase em **Authentication → URL Configuration** e coloque o endereço do Netlify em **Site URL** (para os e-mails de confirmação e de nova senha abrirem o app).

### 3. Instalar
- **iPhone:** abra o endereço no Safari → Compartilhar → **Adicionar à Tela de Início**.
- **Android / computador (Chrome ou Edge):** Ajustes do planner → **Instalar aplicativo**.

Entre com o mesmo e-mail e senha em todos os aparelhos para ver os mesmos dados.

## Como a sincronização funciona
- Tudo é salvo primeiro no aparelho (funciona sem internet) e enviado ao Supabase em seguida.
- Ao voltar para o app, ele busca as alterações feitas nos outros aparelhos.
- Cada pessoa só acessa os próprios dados (Row Level Security).
- Plano gratuito do Supabase: 500 MB de banco; projetos sem uso por 7 dias são pausados (basta abrir o painel para reativar).

## Versão no Claude
https://claude.ai/artifact/Khs6PMVDbTjwCQXeSYdbLe — dentro do Claude, sincroniza pela conta Claude e tem o Mentor de IA.

## Limitações
| Recurso | Situação |
|---|---|
| Mentor de IA | Só na versão do Claude (no app instalado precisa de uma função de servidor com chave de IA) |
| Google Agenda, pagamentos, contas de mentor | Não implementados; use exportar/importar .ics |
| Notificações push | Lembretes com o app fechado (07h, 12h, 18h e 21h30) enviados por `api/push.js` na Vercel + número vermelho no ícone. No iPhone, só no app instalado na Tela de Início. Requer rodar `supabase/push.sql` uma vez. |
| LGPD | Sem alegação de conformidade; revisão jurídica antes de uso comercial |

© Dr. Robson Dieyson. Logotipo e marca de uso exclusivo.
