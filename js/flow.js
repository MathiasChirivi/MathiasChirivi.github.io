// Collega nodi HTML con curve SVG e fa correre segnali luminosi lungo i collegamenti.
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function flow(el, links, sig) {
  const svg = el.querySelector('svg'), paths = {};
  svg.innerHTML = links.map(([a, b]) => `<path data-l="${a}-${b}"/>`).join('');
  const at = k => { const n = el.querySelector(`[data-n="${k}"]`); return [n.offsetLeft, n.offsetTop]; };
  const lay = () => { svg.setAttribute('viewBox', `0 0 ${el.clientWidth} ${el.clientHeight}`);
    links.forEach(([a, b]) => { const [x, y] = at(a), [u, v] = at(b), dx = u - x, dy = v - y, h = Math.abs(dx) > Math.abs(dy);
      const d = h ? `M${x} ${y}C${x + dx * .5} ${y} ${u - dx * .5} ${v} ${u} ${v}` : `M${x} ${y}C${x} ${y + dy * .5} ${u} ${v - dy * .5} ${u} ${v}`;
      const p = svg.querySelector(`[data-l="${a}-${b}"]`); p.setAttribute('d', d); paths[`${a}-${b}`] = [p, d]; }); };
  const ro = new ResizeObserver(lay); ro.observe(el); sig?.addEventListener('abort', () => ro.disconnect()); lay();
  return { path: k => paths[k][0],
    // from/to in percentuale del collegamento; al contrario se from > to
    pulse(k, { from = 0, to = 100, ms = 700, keep = false, warm = false } = {}) {
      const s = document.createElement('i'); s.className = `sig${warm ? ' warm' : ''}`; s.style.offsetPath = `path("${paths[k][1]}")`; s.style.offsetDistance = `${to}%`; el.append(s);
      if (calm) { if (!keep) s.remove(); return Promise.resolve(s); }
      return s.animate([{ offsetDistance: `${from}%` }, { offsetDistance: `${to}%` }], { duration: ms, easing: 'cubic-bezier(.45,.05,.35,1)' }).finished.then(() => { if (!keep) s.remove(); return s; }, () => { s.remove(); return s; }); },
    clear() { el.querySelectorAll('.sig').forEach(s => { s.getAnimations().forEach(a => a.cancel()); s.remove(); }); } };
}
