// Vista del sito: funzioni pure testo → HTML, usate sia da build.mjs sia dal browser al cambio di lingua.
import { config as C, skills as SK } from './config.js';

const ext = (href, label, t, cls = '') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}<svg class="ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 9.5l7-7M4 2.5h5.5V8"/></svg><span class="vh"> (${t.newTab})</span></a>`;
const list = (a, cls = '') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const nodes = (o, pos) => Object.entries(o).map(([k, [a, b]]) => { const [x, y, mx, my] = pos[k]; return `<div class="node n-${k}" data-n="${k}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%"><b>${a}</b><small>${b}</small></div>`; }).join('');

export const elapsed = (now = new Date()) => { const m = (now.getFullYear() - C.since[0]) * 12 + now.getMonth() + 1 - C.since[1]; return [Math.floor(m / 12), m % 12]; };
const NAV = ['about', 'experience', 'projects', 'skills', 'education', 'contact'];

const header = (t, lang) => `<header class="top"><a class="mono" href="#top" aria-label="${C.name}, ${t.home}"><svg viewBox="0 0 44 24" aria-hidden="true"><path d="M2 22V3l9 12 9-12v19"/><path d="M42 6.5A9.6 9.6 0 1 0 42 18.5"/></svg><span>${C.name}</span></a>
<nav aria-label="${t.navLabel}" id="nav">${NAV.map(k => `<a href="#${k}">${t.nav[k]}</a>`).join('')}</nav>
<div class="lang" role="group" aria-label="${t.langLabel}">${['it', 'en'].map(l => `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === lang}" aria-label="${l === 'it' ? 'IT, Italiano' : 'EN, English'}">${l.toUpperCase()}</button>`).join('')}</div>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}" data-close="${t.close}" data-open="${t.menu}"><i></i><i></i></button></header>`;

const hero = t => `<section class="hero" id="top"><div class="wrap">
<p class="role">${t.hero.role}</p>
<h1><span class="ln"><span>Mathias</span></span> <span class="ln"><span>Chirivi</span></span></h1>
<div class="lead"><div><p class="focus">${t.hero.focus}</p><p class="say">${t.hero.text}</p></div>
<div class="cta"><a class="btn main" href="#projects">${t.hero.cta}</a>${C.cv ? `<a class="btn" href="{{base}}${C.cv}" download>${t.hero.cv}</a>` : ''}${ext(C.github, 'GitHub', t, 'txt')}${ext(C.linkedin, 'LinkedIn', t, 'txt')}</div></div>
</div><a class="down" href="#about"><span>${t.hero.scroll}</span><i></i></a></section>`;

const about = t => { const [y, m] = elapsed(), a = t.about, w = (n, p) => p[n === 1 ? 0 : 1];
  return `<section class="about" id="about"><div class="wrap">
<div class="who rv">${C.photo ? `<figure><img src="{{base}}${C.photo}" alt="${a.photoAlt}" width="378" height="378" loading="lazy" decoding="async"></figure>` : ''}<dl>${a.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
<div class="story"><h2 class="rv">${a.title}</h2>${a.text.map(p => `<p class="lit">${p}</p>`).join('')}</div></div>
<ul class="stats wrap">
<li class="rv"><p class="num"><span data-count="${y}">${y}</span> <small>${w(y, a.year)}</small>${m ? ` <span data-count="${m}">${m}</span> <small>${w(m, a.month)}</small>` : ''}</p><p>${a.stats.exp}</p></li>
<li class="rv"><p class="num"><span data-count="700">700</span>+</p><p>${a.stats.hours}</p></li>
<li class="rv"><p class="num"><span data-count="3">3</span></p><p>${a.stats.projects}</p></li>
<li class="rv"><p class="num"><span data-count="5">5</span></p><p>${a.stats.tools}</p></li></ul></section>`; };

const experience = t => { const e = t.exp;
  const pos = { bc: [50, 50, 50, 45], pa: [16, 18, 24, 9], cs: [50, 12, 76, 9], ext: [84, 18, 24, 27], proc: [16, 82, 76, 27], old: [55, 88, 24, 72], saas: [84, 82, 76, 72] };
  return `<section class="exp" id="experience"><div class="wrap">
<div class="exph"><h2 class="rv">${e.title}</h2><div class="rv"><h3>${e.company}</h3><p>${e.role}</p><p class="dim">${e.period} · ${e.place}</p></div></div>
<div class="rail" aria-hidden="true"><span>${e.from}</span><i><b></b></i><span>${e.now}</span></div>
<div class="sys"><div class="flow big" id="erp" role="img" aria-label="${e.diagram}"><svg aria-hidden="true"></svg>${nodes(e.nodes, pos)}<span class="tag" style="--x:69%;--y:29%">REST · SOAP · OData</span></div>
<div class="areas"><p class="dim">${e.hint}</p>${e.groups.map((g, i) => `<div class="area${i === 1 ? ' on' : ''}"><h4><button type="button" data-area="${g.id}" aria-expanded="${i === 1}" aria-controls="ar-${g.id}">${g.name}</button></h4><div class="fold" id="ar-${g.id}"><div><p>${g.text}</p>${list(g.items)}</div></div></div>`).join('')}</div></div>
<div class="case rv"><div><h3>${e.case.title}</h3><p>${e.case.text}</p></div><ol>${e.case.steps.map((s, i) => `<li>${s}${i === 1 ? `<small>${e.case.alt}</small>` : ''}</li>`).join('')}</ol></div>
</div></section>`; };

const deep = (t, p, tech, extra = '') => `<details class="deep"><summary><span>${t.projects.more}</span><i aria-hidden="true"></i></summary><div class="dd">
<div><h4>${t.projects.problem}</h4><p>${p.problem}</p></div><div><h4>${t.projects.solution}</h4><p>${p.solution}</p></div><div><h4>${t.projects.arch}</h4><p>${p.arch}</p></div>
<div><h4>${t.projects.features}</h4>${list(p.features)}</div><div><h4>${t.projects.stack}</h4>${list(tech, 'tech')}</div>${extra}</div></details>`;
const head = (t, p, links) => `<div class="ph"><div><p class="cat">${p.cat}</p><h3>${p.title}</h3></div><div><p class="short">${p.short}</p><p class="stat"><i></i>${p.status}</p>${links ? `<p class="links">${links}</p>` : ''}</div></div>`;

const p1 = t => { const p = t.p1, u = p.ui, pos = { user: [10, 50, 50, 8], agent: [37, 50, 50, 34], mcp: [66, 50, 50, 66], db: [90, 50, 50, 92] };
  const cmd = i => `<button type="button" data-cmd="${i}" aria-pressed="false">${u.cmds[i]}</button>`;
  return `<article class="proj p1" id="pw26"><div class="wrap">${head(t, p, ext(C.repos.pw26, t.projects.code, t) + ext(C.repos.pw26v1, t.projects.codeV1, t))}
<div class="console rv" id="console"><div class="bar"><b>${u.console}</b><span class="sim">${t.projects.sim}</span><button type="button" id="wreset">${u.reset}</button></div>
<div class="asks"><h4>${u.ask}</h4><p class="k">${u.reads}</p>${[0, 1, 2].map(cmd).join('')}<p class="k w">${u.writes}</p>${[3, 4, 5].map(cmd).join('')}</div>
<div class="stage"><div class="flow" id="agent"><svg aria-hidden="true"></svg>${nodes(u.nodes, pos)}<span class="gate" id="gate" style="--x:52%;--y:50%;--mx:50%;--my:50%"><i aria-hidden="true"></i><span>${u.gate}</span></span></div>
<div class="reply" id="reply" aria-live="polite"></div></div>
<div class="log"><h4>${u.log}</h4><ol id="wlog" tabindex="0" aria-label="${u.log}"></ol></div></div>
<p class="note">${u.note}</p>
${deep(t, p, ['Python', 'MCP', 'SQLite', 'Ollama', 'LLM', 'JSON Schema'], p.versions.map(([a, b]) => `<div class="ver"><h4>${a}</h4><p>${b}</p></div>`).join(''))}</div></article>`; };

const p2 = t => { const p = t.p2, u = p.ui;
  return `<article class="proj p2" id="faiveloce"><div class="wrap">${head(t, p, '')}
<div class="roles" role="group" aria-label="${u.as}"><span>${u.as}</span>${['c', 'p', 'x'].map((r, i) => `<button type="button" data-role="${r}" aria-pressed="${!i}">${u.roles[r]}</button>`).join('')}</div>
<div class="mock" id="mock" data-role="c" data-logo="{{base}}assets/faiveloce.svg"><div class="web"><div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>faiveloce.it</span></div><div class="app" id="web"></div></div>
<div class="phone"><div class="scr" id="phone"></div></div><ol class="checks" id="checks" aria-live="polite"></ol></div>
<p class="note"><b>${t.projects.sim}.</b> ${u.note}</p>
${deep(t, p, ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'FastAPI', 'Python', 'MongoDB', 'Clerk'])}</div></article>`; };

export const EX = [[9, 4, 5], [6, 3, 20], [12, 3, 14]];
const p3 = t => { const p = t.p3, u = p.ui, rng = (i, k, lab, min, max, v) => `<label for="x${i}${k}"><span>${lab}</span><output id="o${i}${k}" for="x${i}${k}">${v}</output><input type="range" id="x${i}${k}" min="${min}" max="${max}" value="${v}"></label>`;
  return `<article class="proj p3" id="studyos"><div class="wrap">${head(t, p, ext(C.repos.studyos, t.projects.code, t))}
<div class="lab"><div class="ctl"><label class="time" for="xt"><span>${u.time}</span><output id="ot" for="xt">90 ${u.min}</output><input type="range" id="xt" min="15" max="480" step="15" value="90"></label>
<label class="chk" for="xoff"><input type="checkbox" id="xoff"><span>${u.off}</span></label>
${u.exams.map((n, i) => `<fieldset><legend>${n}</legend>${rng(i, 'c', u.credits, 1, 15, EX[i][0])}${rng(i, 'd', u.diff, 1, 5, EX[i][1])}${rng(i, 'g', u.days, 1, 60, EX[i][2])}</fieldset>`).join('')}</div>
<div class="out"><h4>${u.plan}</h4><p class="formula">${u.formula}</p><div id="plan" aria-live="polite"></div><details class="json"><summary>${u.json}</summary><pre id="json" tabindex="0"></pre></details></div></div>
<p class="note"><b>${t.projects.sim}.</b> ${u.note}</p>
${deep(t, p, ['C#', '.NET', 'ASP.NET Core', 'FluentValidation', 'OpenAPI'])}</div></article>`; };

const skills = t => { const s = t.skills, study = Object.values(SK).flat().some(x => x[1] === 'x');
  return `<section class="skills" id="skills"><div class="wrap"><div class="sh rv"><h2>${s.title}</h2><p>${s.intro}</p></div>
<div class="net" id="snet"><svg aria-hidden="true"></svg>
<div class="srcs" role="group" aria-label="${s.intro}">${Object.entries(s.src).filter(([k]) => k !== 'x' || study).map(([k, [a, b]]) => `<button type="button" data-src="${k}" aria-pressed="false"><b>${a}</b><small>${b}</small></button>`).join('')}</div>
<div class="techs">${Object.entries(SK).map(([g, a]) => `<div class="tg"><h3>${s.groups[g]}</h3><p>${a.map(([n, w]) => { const k = w.includes('e') ? 'pro' : w === 'x' ? 'study' : w ? 'proj' : ''; return `<button type="button" class="tk ${k && `k-${k}`}" data-w="${w}">${n}${k ? `<span class="vh">, ${s.kinds[k]}</span>` : ''}</button>`; }).join(' ')}</p></div>`).join('')}</div></div>
<div class="key"><p id="swhere" role="status"></p><ul><li class="k-pro">${s.src.e[1]}</li><li class="k-proj">${s.src.a[1]}</li>${study ? `<li class="k-study">${s.src.x[0]}</li>` : ''}</ul><p class="dim">${s.none}</p></div></div></section>`; };

const education = t => { const d = new Date(), end = d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12, a = 2021, X = y => ((y - a) / (end - a) * 100).toFixed(2), e = t.edu;
  const span = [[2021, 2022], [2023 + 1 / 12, 2023.75], [2023.75, end]];
  return `<section class="edu" id="education"><div class="wrap"><div class="eh rv"><h2>${e.title}</h2><p>${e.note}</p></div>
<div class="scale" aria-hidden="true">${Array.from({ length: d.getFullYear() - a + 1 }, (_, i) => X(a + i) > 93 ? '' : `<span style="--l:${X(a + i)}%">${a + i}</span>`).join('')}<span class="td">${e.today}</span></div>
<ol>${e.items.map(([w, n, s, x], i) => `<li class="rv"><i style="--l:${X(span[i][0])}%;--w:${(X(span[i][1]) - X(span[i][0])).toFixed(2)}%"></i><div style="--l:${Math.min(X(span[i][0]), 56)}%"><p class="when">${w}</p><h3>${n}</h3><p>${s}${x ? `<br><span class="dim">${x}</span>` : ''}</p></div></li>`).join('')}</ol>
<p class="work" aria-hidden="true"><i style="--l:${X(2024.25)}%;--w:${(100 - X(2024.25)).toFixed(2)}%">${e.work}</i></p></div></section>`; };

// Costa pugliese stilizzata (longitudine, latitudine), prima la costa e poi il confine interno.
const COAST = [[15.15, 41.93], [15.45, 41.9], [15.8, 41.92], [16.1, 41.92], [16.19, 41.8], [16.05, 41.68], [15.92, 41.62], [15.95, 41.48], [16.28, 41.33], [16.6, 41.2], [16.87, 41.13], [17.3, 40.95], [17.65, 40.77], [17.97, 40.66], [18.2, 40.45], [18.48, 40.24], [18.51, 40.1], [18.36, 39.8], [18.1, 39.92], [17.98, 40.06], [17.87, 40.26], [17.5, 40.31], [17.23, 40.46], [16.98, 40.49], [16.86, 40.39]];
const LAND = [[16.72, 40.62], [16.4, 40.78], [16.05, 41.02], [15.55, 41.1], [15.15, 41.28], [14.98, 41.5], [15.12, 41.72]];
const xy = ([lo, la]) => [(lo - 14.9) * 212 + 90, (42 - la) * 280 + 90];
const smooth = (p, close) => { const n = p.length, g = i => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = `M${p[0].map(v => v.toFixed(1))}`;
  for (let i = 0; i < (close ? n : n - 1); i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1))}`; } return d + (close ? 'Z' : ''); };
const beyond = t => { const b = t.beyond, all = smooth([...COAST, ...LAND].map(xy), true), run = smooth(COAST.map(xy), false);
  return `<section class="beyond" id="beyond"><div class="wrap"><div class="bt"><h2 class="rv">${b.title}</h2><p class="rv">${b.text}</p>${list(b.list, 'likes rv')}</div>
<figure class="map"><svg viewBox="-70 -40 1100 900" role="img" aria-label="${b.map}">${[280, 220, 166, 118, 76, 40].map((w, i) => `<path d="${all}" fill="none" stroke-linejoin="round" stroke="#2979ff" stroke-opacity="${(.13 + i * .07).toFixed(2)}" stroke-width="${w}"/><path d="${all}" fill="none" stroke-linejoin="round" stroke="#05070d" stroke-width="${w - 2.6}"/>`).join('')}
<path d="${all}" fill="#0a1222" stroke="#2b4a80" stroke-width="1.5"/><path class="run" d="${run}" pathLength="1"/><circle class="dot" r="7" style="offset-path:path('${run}')"/>
<text x="318" y="92">${b.north}</text><text x="752" y="742" text-anchor="end">${b.south}</text></svg><figcaption>${b.caption}</figcaption></figure></div></section>`; };

const contact = t => { const c = t.contact;
  return `<section class="contact" id="contact"><div class="wrap"><h2>${c.title}</h2><p class="say">${c.text}</p>
<ul class="reach"><li>${ext(C.linkedin, 'LinkedIn', t)}</li><li>${ext(C.github, 'GitHub', t)}</li>${C.cv ? `<li><a href="{{base}}${C.cv}" download>${c.cv}<svg class="ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v7M3 6l3 3 3-3M2 11h8"/></svg></a></li>` : ''}</ul>
${C.email ? `<p class="mail"><a href="mailto:${C.email}">${C.email}</a><button type="button" class="btn" id="copy" data-ok="${c.copied}" data-ko="${c.copyFail}">${c.copy}</button></p>` : ''}</div>
<footer class="wrap"><span>${C.name} · ${t.about.facts[0][1]}</span><a href="#top">${c.top}</a></footer></section>`; };

export const view = (t, lang, base = '') => (`<a class="skip" href="#main">${t.skip}</a>${header(t, lang)}<main id="main" tabindex="-1">${hero(t)}<div class="solid">${about(t)}${experience(t)}
<section class="projects" id="projects"><div class="wrap pi rv"><h2>${t.projects.title}</h2><p>${t.projects.intro}</p></div>${p1(t)}${p2(t)}${p3(t)}</section>${skills(t)}${education(t)}${beyond(t)}</div>${contact(t)}</main>`).replaceAll('{{base}}', base);
