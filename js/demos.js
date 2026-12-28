import { flow, calm } from './flow.js';
import { skills as SK } from './config.js';
import { EX } from './view.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const press = (els, on) => els.forEach(b => b.setAttribute('aria-pressed', b === on));
export const onSee = (el, fn, sig, o = { threshold: .35 }) => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, o); io.observe(el); sig.addEventListener('abort', () => io.disconnect()); };

// ---------------------------------------------------------------- Agente di magazzino
// Dati generati dal repository con scripts/popola_db.py --seme 42 --oggi 2026-11-24.
// La sequenza dei controlli e i nomi degli eventi sono quelli di harness/agente.py.
const LOW = [['AB-103', 0, 59, 8], ['AB-104', 170, 82, 8], ['CA-101', 150, 45, 9], ['CA-106', 0, 110, 9], ['CH-113', 8, 24, 4], ['FE-108', 0, 62, 5], ['FE-112', 66, 38, 5], ['NS-102', 9, 72, 7], ['NS-103', 55, 67, 7], ['UT-113', 0, 28, 6]];
const MOVES = [['2026-11-16', 10, 2199], ['2026-11-21', 8, 2248]];
export function warehouse(t, sig) {
  const u = t.p1.ui, root = $('#console'), reply = $('#reply'), log = $('#wlog'), gate = $('#gate'), btns = $$('[data-cmd]', root);
  const f = flow($('#agent'), [['user', 'agent'], ['agent', 'mcp'], ['mcp', 'db']], sig);
  let run = 0, n, stock, orders; const reset = () => { stock = 90; orders = 40; };
  const table = (h, rows) => `<div class="tb"><table><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const ev = (type, data, cls = '') => { const li = document.createElement('li'); li.className = cls; li.innerHTML = `<b>${type}</b><span></span>`; li.lastChild.textContent = data ? JSON.stringify(data).replace(/([:,])(?=\S)/g, '$1 ') : ''; log.append(li); log.scrollTop = log.scrollHeight; n++; };
  const lit = (...k) => $$('.node', root).forEach(x => x.classList.toggle('on', k.includes(x.dataset.n)));
  const say = (txt, extra = '', cls = '') => { reply.className = `reply ${cls}`; reply.innerHTML = `<p>${txt}</p>${extra}`; };
  const CMD = [
    { tool: 'giacenza_articolo', args: { ricerca: 'viti autofilettanti 4x40' }, do: () => [u.stock({ name: u.items['VI-103'], qty: 22, um: u.um.conf, min: 20 }), '', { trovati: 1, giacenza: 22 }] },
    { tool: 'articoli_sotto_scorta', args: {}, do: () => [u.low(LOW.length, new Set(LOW.map(x => x[3])).size), table([u.cols.code, u.cols.item, u.cols.qty, u.cols.miss], LOW.map(([c, q, m]) => [c, u.items[c], q, m])), { totale: 10 }] },
    { tool: 'movimenti_articolo', args: { codice: 'TA-103' }, do: () => [u.moves, table([u.cols.date, u.cols.type, u.cols.n, u.cols.ref], MOVES.map(([d, q, r]) => [d, u.issue, q, `${u.customer} ${r}`])), { totale_scarichi: 18, giacenza_attuale: 25 }] },
    { w: 1, tool: 'registra_movimento', args: { codice: 'FE-102', tipo: 'scarico', quantita: 20, riferimento: '1043' }, do: () => issue(20) },
    { w: 1, tool: 'crea_ordine_fornitore', args: { id_fornitore: 7, righe: [{ codice: 'NS-102', quantita: 72 }] }, do: () => { orders++; return [u.order(orders), '', { id_ordine: orders, stato: 'creato' }]; } },
    { w: 1, tool: 'registra_movimento', args: { codice: 'FE-102', tipo: 'scarico', quantita: 500 }, do: () => issue(500) }];
  const issue = q => { if (q > stock) return [u.refuse(q, stock), '', { isError: true }]; const b = stock; stock -= q; return [u.out(q, b, stock), '', { giacenza_attuale: stock }]; };
  const invoke = async (c, me) => {
    gate.className = 'gate open'; f.clear(); ev('invocazione_tool', { tool: c.tool }); lit('agent', 'mcp');
    await f.pulse('agent-mcp', { from: c.w ? 50 : 0 }); if (me !== run) return; lit('mcp', 'db');
    await f.pulse('mcp-db', { ms: 500 }); if (me !== run) return; await wait(180); if (me !== run) return;
    const [txt, extra, res] = c.do(), bad = res.isError; ev('risultato_tool', res, bad ? 'bad' : 'good');
    await f.pulse('mcp-db', { from: 100, to: 0, ms: 420, warm: bad }); if (me !== run) return; await f.pulse('agent-mcp', { from: 100, to: 0, ms: 480, warm: bad }); if (me !== run) return;
    lit('agent', 'user'); await f.pulse('user-agent', { from: 100, to: 0, ms: 420 }); if (me !== run) return;
    say(txt, extra, bad ? 'bad' : ''); ev('fine_turno', { motivo: 'risposta_finale' }); lit(); };
  const go = async i => { const c = CMD[i], me = ++run; n = 0; press(btns, btns.find(b => +b.dataset.cmd === i)); f.clear(); log.innerHTML = ''; gate.className = 'gate';
    say(u.thinking, '', 'wait'); ev('richiesta_utente', { testo: u.cmds[i] }); lit('user', 'agent'); await f.pulse('user-agent', { ms: 520 }); if (me !== run) return;
    ev('risposta_modello', { tool: c.tool, parametri: c.args }); await wait(420); if (me !== run) return;
    if (!c.w) return invoke(c, me);
    ev('richiesta_conferma', { tool: c.tool }, 'ask'); await f.pulse('agent-mcp', { to: 50, ms: 380, keep: true, warm: true }); if (me !== run) return; gate.className = 'gate ask';
    say('', `<div class="hold"><b>${u.waiting}</b><p>${u.waitText}</p><pre tabindex="0">${c.tool}(${JSON.stringify(c.args, null, 1).replace(/\n\s*/g, ' ')})</pre><div><button type="button" class="yes">${u.ok}</button><button type="button" class="nope">${u.no}</button></div></div>`, 'ask');
    reply.firstChild.remove();
    const end = async ok => { if (me !== run) return; const back = reply.contains(document.activeElement); ev('conferma', { approvata: ok }, ok ? 'good' : 'bad'); say(u.thinking, '', 'wait'); if (back) btns[i].focus({ preventScroll: true });
      if (ok) return invoke(c, me); f.clear(); gate.className = 'gate'; lit('agent', 'user'); await f.pulse('user-agent', { from: 100, to: 0, ms: 420, warm: true }); if (me !== run) return; say(u.denied, '', 'bad'); ev('fine_turno', { motivo: 'risposta_finale' }); lit(); };
    $('.yes', reply).onclick = () => end(true); $('.nope', reply).onclick = () => end(false); };
  btns.forEach(b => b.onclick = () => { go(+b.dataset.cmd); const s = $('.stage', root); if (s.getBoundingClientRect().top > innerHeight * .55) s.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); });
  $('#wreset').onclick = () => { reset(); go(0); };
  reset(); say(u.stock({ name: u.items['VI-103'], qty: 22, um: u.um.conf, min: 20 })); press(btns, btns[0]);
  onSee(root, () => { if (!run) go(0); }, sig);
  sig.addEventListener('abort', () => run++);
}

// ---------------------------------------------------------------- FaiVeloce
export function platform(t) {
  const u = t.p2.ui, btns = $$('[data-role]', $('.roles')), logo = `<img src="${$('#mock').dataset.logo}" alt="" width="30" height="30">`;
  const lock = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const card = ([n, k, p, w], own, i = 0) => `<div class="prop" style="--i:${i}"><div><b>${own ? u.mine : n}</b><em class="${i ? 'amb' : ''}">${k}</em></div><strong class="${i ? 'txtp' : ''}">${p}</strong><small>${w}</small>${own ? '' : `<p><span class="out">${u.write}</span><span class="go">${u.choose}</span></p>`}</div>`;
  const show = r => { const x = r === 'x', own = r === 'c';
    const no = m => `<div class="lock">${lock}<b>${m}</b><span>${u.noneText}</span></div>`;
    const sum = `<div class="sum"><h4>${u.req}</h4><div class="chips"><span class="pill">${u.open}</span><span class="ring"><i></i>${u.left}</span></div><p class="mut">${u.place}</p><p>${u.reqText}</p>${own ? `<p class="adr">${lock}${u.addr} <span class="mut">${u.only}</span></p>` : `<p class="mut sm">${u.priv}</p>`}</div>`;
    $('#mock').dataset.role = r;
    $('#web').innerHTML = `<div class="hd">${logo}<b>FaiVeloce.it</b>${u.nav.map(n => `<span>${n}</span>`).join('')}${x ? '' : `<em>${u.roles[r]}</em>`}</div><div class="body">${x ? no(u.none) : sum + (own ? `<h5>${u.got}</h5><div class="props">${u.props.map((p, i) => card(p, false, i)).join('')}</div>` : `<div class="props">${card(u.props[0], true)}<div class="done"><b>${u.done}</b><span>${u.doneText}</span></div></div>`)}</div>`;
    $('#phone').innerHTML = x ? no(u.noChat) : `<div class="pt"><b>${u.who[r]}</b><small>${u.req.split(' · ')[1]} · ${u.sub}</small></div><div class="ms">${u.msgs.map(([a, m], i) => `<p class="${a === r ? 'me' : ''}" style="--i:${i}">${m}</p>`).join('')}</div><div class="wr"><span>${u.ph}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg></div>`;
    $('#checks').innerHTML = u.checks.map((c, i) => { const ok = u.can[r][i]; return `<li class="${ok ? 'ok' : 'ko'}" style="--i:${i}"><span>${c}</span><b>${ok ? u.yes : u.no}</b></li>`; }).join(''); };
  btns.forEach(b => b.onclick = () => { press(btns, b); show(b.dataset.role); }); show('c');
}

// ---------------------------------------------------------------- StudyOS
// Porta fedele di StudyOS.Domain/Planning/StudyPlanEngine.cs
export function studyPlan(exams, minutes, dayOff) {
  if (!exams.length || dayOff) return [];
  const ranked = exams.map(e => ({ ...e, score: e.credits * e.difficulty / Math.max(e.days, 1) })).sort((a, b) => b.score - a.score);
  const tasks = []; let left = minutes;
  for (const e of ranked.slice(0, 2)) { const m = Math.floor(left / (2 - tasks.length)); if (m <= 0) break; tasks.push({ subject: e.subject, minutes: m, priority: Math.ceil(e.score) }); left -= m; }
  return tasks;
}
export function study(t, lang) {
  const u = t.p3.ui, v = id => +$(`#${id}`).value, num = x => x.toLocaleString(lang, { maximumFractionDigits: 1 });
  const up = () => { const min = v('xt'), off = $('#xoff').checked; $('#ot').textContent = `${min} ${u.min}`;
    const ex = u.exams.map((subject, i) => { ['c', 'd', 'g'].forEach(k => $(`#o${i}${k}`).textContent = v(`x${i}${k}`)); return { subject, credits: v(`x${i}c`), difficulty: v(`x${i}d`), days: v(`x${i}g`) }; });
    const plan = studyPlan(ex, min, off), top = Math.max(...ex.map(e => e.credits * e.difficulty / e.days));
    $('#plan').innerHTML = off ? `<p class="none">${u.empty}</p>` : ex.map(e => ({ ...e, s: e.credits * e.difficulty / e.days, k: plan.find(p => p.subject === e.subject) })).sort((a, b) => b.s - a.s)
      .map(e => `<div class="task${e.k ? '' : ' no'}"><p><b>${e.subject}</b>${e.k ? `<strong>${e.k.minutes}<small> ${u.min}</small></strong>` : `<span>${u.out}</span>`}</p><i style="--w:${Math.max(2, e.s / top * 100).toFixed(1)}%"></i><p class="calc">${e.credits} × ${e.difficulty} ÷ ${e.days} = ${num(e.s)}${e.k ? ` · ${u.prio} ${e.k.priority}` : ''}</p></div>`).join('');
    const d = new Date(), p = x => String(x).padStart(2, '0');
    $('#json').textContent = JSON.stringify({ date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tasks: plan, totalMinutes: plan.reduce((a, x) => a + x.minutes, 0) }, null, 2); };
  $('.lab').oninput = up; up();
}

// ---------------------------------------------------------------- Esperienza
export function erp(sig) {
  const el = $('#erp'), L = [['pa', 'bc'], ['cs', 'bc'], ['bc', 'ext'], ['proc', 'bc'], ['old', 'bc'], ['bc', 'saas']], f = flow(el, L, sig);
  const AREA = { build: ['proc-bc'], link: ['pa-bc', 'cs-bc', 'bc-ext'], move: ['old-bc', 'bc-saas'] }; let on = 'link', live = false, timer;
  const paint = () => { const k = AREA[on]; $$('path', el).forEach(p => p.classList.toggle('on', k.includes(p.dataset.l))); $$('.node', el).forEach(n => n.classList.toggle('on', k.some(x => x.split('-').includes(n.dataset.n)))); el.dataset.area = on; };
  let i = 0; const tick = () => { if (!live || document.hidden) return; const k = AREA[on], back = on !== 'move' && i % 3 === 2; f.pulse(k[i++ % k.length], back ? { from: 100, to: 0, ms: 1500 } : { ms: 1500 }); };
  const btns = $$('[data-area]'); btns.forEach(b => b.onclick = () => { on = b.dataset.area; btns.forEach(x => { const o = x === b; x.setAttribute('aria-expanded', o); x.closest('.area').classList.toggle('on', o); }); f.clear(); paint(); i = 0; tick(); });
  paint(); if (calm) return;
  const io = new IntersectionObserver(e => { live = e[0].isIntersecting; clearInterval(timer); if (live) timer = setInterval(tick, 620); }); io.observe(el);
  sig.addEventListener('abort', () => { io.disconnect(); clearInterval(timer); });
}

// ---------------------------------------------------------------- Competenze
export function stack(t, sig) {
  const s = t.skills, net = $('#snet'), svg = $('svg', net), src = $$('[data-src]', net), tk = $$('.tk', net), out = $('#swhere'); let sel = null;
  let pairs = [], raf = 0;
  // La colonna a sinistra è fissa durante lo scroll: le curve si ricalcolano per restare agganciate.
  const place = () => { raf = 0; if (!pairs.length) return; const o = net.getBoundingClientRect(); if (o.bottom < 0 || o.top > innerHeight) return;
    const P = pairs.map(([a, b]) => { const p = a.getBoundingClientRect(), q = b.querySelector('h3').getBoundingClientRect(), x = p.right - o.left, y = p.top + p.height / 2 - o.top, u = q.left - o.left - 10, v = q.bottom - 9 - o.top; return `M${x} ${y}C${x + (u - x) * .5} ${y} ${u - (u - x) * .4} ${v} ${u} ${v}`; });
    svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); [...svg.children].forEach((e, i) => e.setAttribute('d', P[i])); };
  const link = list => { pairs = getComputedStyle(svg).display === 'none' ? [] : list; svg.innerHTML = pairs.map((_, i) => `<path pathLength="1" style="--i:${i}"/>`).join(''); place(); };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(place); }, { passive: true, signal: sig });
  const paint = () => { const isSrc = sel?.dataset.src, w = sel?.dataset.w;
    const T = isSrc ? tk.filter(b => b.dataset.w.includes(isSrc)) : sel ? [sel] : [], S = isSrc ? [sel] : src.filter(b => w?.includes(b.dataset.src));
    net.classList.toggle('sel', !!sel); tk.forEach(b => { b.classList.toggle('on', T.includes(b)); b.setAttribute('aria-pressed', b === sel); }); src.forEach(b => { b.classList.toggle('on', S.includes(b)); b.setAttribute('aria-pressed', b === sel); });
    const G = [...new Set(T.map(b => b.closest('.tg')))]; link(S.flatMap(a => G.map(b => [a, b])));
    out.textContent = isSrc ? `${s.src[isSrc][0]}: ${[...new Set(T.map(b => b.firstChild.textContent))].join(', ')}.` : sel ? `${sel.firstChild.textContent}: ${w ? [...w].map(k => s.src[k][0]).join(', ') + '.' : s.base}` : ''; };
  [...src, ...tk].forEach(b => b.onclick = () => { sel = sel === b ? null : b; paint(); });
  onSee(net, () => { if (!sel) { sel = src[0]; paint(); } }, sig, { threshold: .2 });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; paint(); } }, { signal: sig });
}
