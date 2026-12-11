// Planner 2027 — envia os lembretes push (chamado pelos agendamentos da Vercel).
const webpush = require('web-push');

const SUPA_URL = process.env.SUPABASE_URL || 'https://vqwgibebmoedpwbzqyrb.supabase.co';
const SUPA_ANON = process.env.SUPABASE_ANON_KEY;
const PUSH_SECRET = process.env.PUSH_SECRET;

async function rpc(name, body) {
  const r = await fetch(`${SUPA_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: SUPA_ANON, Authorization: `Bearer ${SUPA_ANON}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error(`${name}: ${r.status} ${await r.text()}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// ---- datas no fuso da pessoa (mesmas regras do app) ----
const todayIn = tz => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dow = s => (parse(s).getDay() + 6) % 7;
const list = v => (v && Array.isArray(v.list)) ? v.list : (Array.isArray(v) ? v : []);

function eventsOn(E, d) {
  return E.filter(e => {
    if (!e.date) return false;
    if (e.date === d) return true;
    if (!e.rec || e.rec === 'none' || d < e.date || (e.until && d > e.until)) return false;
    if (e.rec === 'daily') return true;
    if (e.rec === 'weekly') return dow(d) === dow(e.date);
    if (e.rec === 'monthly') return d.slice(8) === e.date.slice(8);
    if (e.rec === 'yearly') return d.slice(5) === e.date.slice(5);
    return false;
  });
}
function habitScheduled(h, d) {
  if (h.created && d < h.created) return false;
  if (h.paused && h.paused[d]) return false;
  if (h.pausedFrom && d >= h.pausedFrom) return false;
  return h.freq === 'daily' || !!(h.days || [])[dow(d)];
}
const habitDone = (h, d) => ((h.log || {})[d] || 0) >= (h.kind === 'quant' ? (h.target || 1) : 1);

function summary(state, tz) {
  const d = todayIn(tz);
  const T = list(state.tasks), E = list(state.events), H = list(state.habits), P = list(state.pend);
  const overdue = T.filter(t => !t.done && t.date && t.date < d).length;
  const tasksToday = T.filter(t => !t.done && t.date === d).length;
  const habits = H.filter(h => !h.archived && habitScheduled(h, d) && !habitDone(h, d)).length;
  const events = eventsOn(E, d).length;
  const pend = P.filter(p => !p.done && p.due && p.due <= d).length;
  const name = ((state.core && state.core.profile && state.core.profile.name) || '').trim().split(/\s+/)[0] || '';
  return { overdue, tasksToday, habits, events, pend, name, badge: overdue + tasksToday + habits + pend };
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
function joinPt(parts) { return parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' e ' + parts[parts.length - 1]; }

function message(slot, s) {
  const pend = [];
  if (s.tasksToday) pend.push(plural(s.tasksToday, 'tarefa', 'tarefas'));
  if (s.habits) pend.push(plural(s.habits, 'hábito', 'hábitos'));
  if (s.overdue) pend.push(plural(s.overdue, 'item atrasado', 'itens atrasados'));
  if (s.pend) pend.push(plural(s.pend, 'pendência', 'pendências'));
  const hi = s.name ? `, ${s.name}` : '';
  if (slot === 'manha') {
    const hoje = [];
    if (s.events) hoje.push(plural(s.events, 'compromisso', 'compromissos'));
    if (s.tasksToday) hoje.push(plural(s.tasksToday, 'tarefa', 'tarefas'));
    if (s.habits) hoje.push(plural(s.habits, 'hábito', 'hábitos'));
    if (s.pend) hoje.push(plural(s.pend, 'pendência', 'pendências'));
    let body = hoje.length ? `Hoje: ${joinPt(hoje)}. Comece pelo que mais importa.` : 'Seu dia está livre no planner. Defina as 3 prioridades de hoje.';
    if (s.overdue) body += ` Há ${plural(s.overdue, 'item atrasado', 'itens atrasados')}.`;
    return { title: `Bom dia${hi}`, body, tag: 'planner-manha', url: '/#inicio' };
  }
  if (!pend.length) return null; // nada pendente: não incomoda
  if (slot === 'meio') return { title: 'Planner 2027', body: `Ainda falta: ${joinPt(pend)}. Um passo agora já faz diferença.`, tag: 'planner-pend', url: '/#inicio' };
  if (slot === 'tarde') return { title: 'Antes de encerrar o dia', body: `Falta: ${joinPt(pend)}. Que tal resolver um agora?`, tag: 'planner-pend', url: '/#inicio' };
  if (slot === 'noite') {
    if (!s.habits && !s.tasksToday) return null;
    const p = [];
    if (s.tasksToday) p.push(plural(s.tasksToday, 'tarefa', 'tarefas'));
    if (s.habits) p.push(plural(s.habits, 'hábito', 'hábitos'));
    return { title: 'Fechando o dia', body: `Ainda dá tempo: ${joinPt(p)} de hoje. Pequenas vitórias contam.`, tag: 'planner-noite', url: '/#habitos' };
  }
  return null;
}

module.exports = async (req, res) => {
  const auth = req.headers.authorization || '';
  const key = (req.query && req.query.key) || '';
  if (!process.env.CRON_SECRET || (auth !== `Bearer ${process.env.CRON_SECRET}` && key !== process.env.CRON_SECRET)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:planner@drrobsondieyson.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
    const slot = (req.query && req.query.slot) || 'meio';
    const test = req.query && req.query.test === '1';
    const rows = await rpc('planner_push_targets', { p_secret: PUSH_SECRET }) || [];
    if (req.query && req.query.check === '1') {
      res.status(200).json({ ok: true, devices: rows.length, withData: rows.filter(r => r.state).length });
      return;
    }
    let sent = 0, skipped = 0, removed = 0, failed = 0;
    for (const r of rows) {
      const s = summary(r.state || {}, r.tz || 'America/Sao_Paulo');
      let msg = message(slot, s);
      if (test) msg = { title: 'Planner 2027', body: 'Teste de notificação: está funcionando.', tag: 'planner-teste', url: '/#inicio' };
      if (!msg) { skipped++; continue; }
      try {
        await webpush.sendNotification(r.sub, JSON.stringify({ ...msg, badge: s.badge }), { TTL: 6 * 3600, urgency: 'normal' });
        sent++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) { await rpc('planner_push_remove', { p_secret: PUSH_SECRET, p_endpoint: r.endpoint }).catch(() => {}); removed++; }
        else failed++;
      }
    }
    res.status(200).json({ slot, devices: rows.length, sent, skipped, removed, failed });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
