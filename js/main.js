import { config as C } from './config.js';
import { content } from './content.js';
import { view } from './view.js';
import { calm } from './flow.js';
import { warehouse, platform, study, erp, stack, onSee } from './demos.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, base = root.dataset.base || '', store = { get: () => { try { return localStorage.getItem('lang'); } catch { return null; } }, set: v => { try { localStorage.setItem('lang', v); } catch { } } };
let lang = root.lang, life, net;

function meta(t) {
  root.lang = lang; document.title = t.meta.title;
  $('meta[name=description]').content = $('meta[property="og:description"]').content = $('meta[name="twitter:description"]').content = t.meta.desc;
  $('meta[property="og:title"]').content = $('meta[name="twitter:title"]').content = t.meta.title; $('meta[property="og:locale"]').content = t.meta.locale;
}
function swap(to) {
  if (to === lang) return; const id = current(), old = id && $(`#${id}`), y = old ? old.getBoundingClientRect().top : 0;
  lang = to; store.set(to); const t = content[lang]; meta(t); $('#app').innerHTML = view(t, lang, base); root.classList.add('seen'); boot();
  const now = id && $(`#${id}`); if (now) scrollTo({ top: scrollY + now.getBoundingClientRect().top - y, behavior: 'instant' });
  $(`[data-lang=${lang}]`).focus({ preventScroll: true });
}
const current = () => $('#nav a[aria-current]')?.hash.slice(1) || 'top';

function boot() {
  life?.abort(); life = new AbortController(); const sig = life.signal, t = content[lang];
  $$('[data-lang]').forEach(b => b.onclick = () => swap(b.dataset.lang));
  // Navbar
  const top = $('.top'), burger = $('.burger'), menu = o => { root.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? burger.dataset.close : burger.dataset.open); };
  menu(false); burger.onclick = () => menu(!root.classList.contains('open'));
  $$('#nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); burger.focus(); } }, { signal: sig });
  matchMedia('(min-width:961px)').addEventListener('change', () => menu(false), { signal: sig });
  const links = $$('#nav a'), secs = links.map(a => $(a.hash)), hero = $('.hero'), rail = $('.rail b');
  let tick = 0; const scroll = () => { tick = 0; const y = scrollY, h = innerHeight; top.classList.toggle('solidbar', y > 24);
    const i = secs.findLastIndex(s => s.getBoundingClientRect().top < h * .42), end = y + h > root.scrollHeight - 4 ? secs.length - 1 : i;
    links.forEach((a, k) => k === end ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (y < h * 1.1) { net?.set({ scroll: Math.min(1, y / h) }); if (!calm) hero.style.setProperty('--p', Math.min(1, y / h).toFixed(3)); } };
  addEventListener('scroll', () => { tick ||= requestAnimationFrame(scroll); }, { passive: true, signal: sig }); scroll();
  // Comparse progressive, testo che si illumina, contatori
  if (!calm) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(e => io.observe(e)); sig.addEventListener('abort', () => io.disconnect());
    $$('.lit').forEach(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); }); const W = $$('.lit span'), box = $('.story');
    const lit = () => { const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const k = (innerHeight * .8 - $('.lit').getBoundingClientRect().top) / ((r.height + innerHeight * .1) * .8); W.forEach((w, i) => w.classList.toggle('on', i / W.length < k)); };
    addEventListener('scroll', lit, { passive: true, signal: sig }); lit();
    $$('[data-count]').forEach(el => onSee(el, () => { const to = +el.dataset.count, s = performance.now(); const f = n => { const k = Math.min(1, (n - s) / 1100); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && !sig.aborted) requestAnimationFrame(f); }; requestAnimationFrame(f); }, sig));
  }
  onSee($('.rail'), () => rail.classList.add('go'), sig); onSee($('.case'), () => $('.case').classList.add('go'), sig); onSee($('.scale'), () => $('.edu').classList.add('go'), sig, {});
  const m = $('.map'), mo = new IntersectionObserver(e => m.classList.toggle('go', e[0].isIntersecting), { threshold: .2 }); mo.observe(m); sig.addEventListener('abort', () => mo.disconnect());
  erp(sig); warehouse(t, sig); platform(t); study(t, lang); stack(t, sig);
  const cp = $('#copy'); if (cp) cp.onclick = async () => { const s = cp.textContent; try { await navigator.clipboard.writeText(C.email); cp.textContent = cp.dataset.ok; } catch { cp.textContent = cp.dataset.ko; } cp.setAttribute('role', 'status'); setTimeout(() => cp.textContent = s, 2200); };
  // La rete neurale vive dietro la hero e torna nella sezione contatti
  const vis = new Map(), no = new IntersectionObserver(es => { es.forEach(e => vis.set(e.target, e.isIntersecting)); const c = vis.get($('.contact')), h = vis.get(hero); net?.set({ mode: c && !h ? 1 : 0, shown: !!(c || h) }); }); [hero, $('.contact')].forEach(e => no.observe(e)); sig.addEventListener('abort', () => no.disconnect()); life.net = no;
}

const want = store.get(); if (want && want !== lang && content[want] && !base) { lang = want; meta(content[lang]); $('#app').innerHTML = view(content[lang], lang, base); }
else if ($('.stats')) { const s = document.createElement('template'); s.innerHTML = view(content[lang], lang, base); $('.stats').replaceWith(s.content.querySelector('.stats')); }
root.classList.remove('wait'); boot();
if (location.hash) $(location.hash.replace(/[^#\w-]/g, ''))?.scrollIntoView({ behavior: 'instant' });

// La grafica 3D parte solo a pagina pronta, così non rallenta il primo caricamento.
const later = window.requestIdleCallback || (f => setTimeout(f, 200));
const gl = () => later(async () => { try { const { startNet } = await import('./net.js'); net = startNet($('#net'), { calm }); } catch { net = null; }
  root.classList.add(net ? 'gl' : 'no-gl'); if (net) { const r = $('.hero').getBoundingClientRect(), c = $('.contact').getBoundingClientRect(), h = r.bottom > 0, k = c.top < innerHeight; net.set({ scroll: Math.min(1, scrollY / innerHeight), mode: k && !h ? 1 : 0, shown: h || k }); } }, { timeout: 1200 });
document.readyState === 'complete' ? gl() : addEventListener('load', gl);
