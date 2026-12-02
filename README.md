# Planner 2027 — Dr. Robson Dieyson

**Propósito. Disciplina. Evolução.**
Marca institucional: Dr. Robson Dieyson — Saúde • Propósito • Vida Plena

Planner pessoal de vida e metas: Hoje, Agenda, Metas (com plano de ações e distribuição automática na agenda), Hábitos, Revisões e PDCA, Roda da Vida, Diário, Relatórios, Mentor Estratégico (IA) e módulos opcionais (Finanças, Saúde, Equilíbrio Emocional, Propósito, Sonhos, Jornada, Mentorias).

## Estrutura

```
index.html          aplicativo completo (HTML + CSS + JavaScript, sem build)
brand/logo.webp     logotipo oficial (símbolo + nome), fundo transparente
brand/symbol.webp   símbolo dourado isolado (ícone, cabeçalho no celular)
```

## Como rodar

Abra `index.html` em qualquer servidor estático, por exemplo:

```bash
npx serve .
```

Fora do Claude, o app funciona com salvamento **local** (no navegador). Sincronização na nuvem, Mentor de IA e download de arquivos usam recursos da hospedagem no Claude e ficam indisponíveis — o app mostra isso claramente.

## Versão publicada

https://claude.ai/artifact/Khs6PMVDbTjwCQXeSYdbLe

## Status

| Recurso | Situação |
|---|---|
| Hoje, Agenda, Metas, Hábitos, Revisões/PDCA, Roda da Vida, Diário, Relatórios | Funcionando |
| Distribuição automática de ações (limite diário, feriados, fins de semana, dependências) | Funcionando |
| Calendário de qualquer ano com feriados nacionais (2027 = 365 dias) | Funcionando |
| Exportação JSON, CSV, ICS e relatório para impressão | Funcionando |
| Sincronização na nuvem e Mentor IA | Funcionando dentro do Claude |
| PWA instalável, login próprio, Google Agenda, pagamentos, contas de mentor | Requer deploy próprio (ex.: Vercel + Supabase) |

Não há alegação de conformidade com a LGPD; revisão jurídica e de segurança é necessária antes de uso comercial.

© Dr. Robson Dieyson. Logotipo e marca de uso exclusivo.
