// Rete neurale 3D in WebGL puro: gusci concentrici attorno a un nucleo, segnali che
// corrono sulle connessioni, luce volumetrica simulata. Nessuna libreria.
const COMMON = `
precision highp float;
uniform float uT,uIn,uScale,uAsp,uDpr,uDim;uniform vec2 uOff,uM,uRot;uniform float uCam;
vec3 live(vec3 p){
  p+=.04*vec3(sin(uT*.5+p.y*4.),sin(uT*.42+p.z*4.),sin(uT*.46+p.x*4.));
  p*=mix(.08,1.,uIn);
  float a=uRot.x,b=uRot.y,c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;c=cos(b);s=sin(b);p.yz=mat2(c,-s,s,c)*p.yz;
  return p;
}
vec4 view(vec3 p,out float z){
  z=uCam-p.z;float w=max(z,.05);vec2 q=p.xy*uScale*2.6/w;
  q.x/=uAsp;q+=uOff;vec2 d=(q-uM)*vec2(uAsp,1.);q+=d*.10*exp(-dot(d,d)*9.);
  return vec4(q*w,0.,w);
}`;
const NODE_V = COMMON + `
attribute vec4 aP;attribute float aS;varying float vB,vA,vH;
void main(){float z;vec3 p=live(aP.xyz);gl_Position=view(p,z);
  vec2 s=gl_Position.xy/gl_Position.w;vec2 d=(s-uM)*vec2(uAsp,1.);float near=exp(-dot(d,d)*14.);
  float r=length(aP.xyz);float wave=exp(-pow((r-mod(uT*.42,3.4))*5.,2.));
  float foc=abs(z-uCam+.7);vB=clamp(foc*.55,0.,1.);
  float tw=.65+.35*sin(uT*1.6+aS*40.);
  vH=clamp(wave+near*.8+aP.w*.5,0.,1.);
  vA=(.30+.5*tw)*(1.+wave*1.3+near)*smoothstep(uCam+2.4,uCam-1.2,z)*smoothstep(.1,.7,z);
  gl_PointSize=min((3.2+aP.w*7.+wave*2.5)*(1.+vB*2.4)*uScale*uDpr*3.4/max(z,.2),90.*uDpr);
}`;
const NODE_F = `precision highp float;varying float vB,vA,vH;uniform float uDim;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
  float core=smoothstep(mix(.42,1.,vB),mix(.22,.1,vB),r),halo=pow(1.-r,2.6)*.55;
  vec3 c=mix(vec3(.10,.40,1.),vec3(.0,.76,1.),vH);c=mix(c,vec3(.92,.98,1.),core*(.35+.6*vH)*(1.-vB));
  float a=(core*mix(1.,.20,vB)+halo)*vA*uDim;gl_FragColor=vec4(c*a,a);}`;
const LINE_V = COMMON + `
attribute vec3 aP;attribute vec3 aL;varying float vT,vS,vA,vR;
void main(){float z;vec3 p=live(aP);gl_Position=view(p,z);vT=aL.x;vS=aL.y;vR=aL.z;
  vec2 s=gl_Position.xy/gl_Position.w;vec2 d=(s-uM)*vec2(uAsp,1.);
  vA=smoothstep(uCam+1.9,uCam-1.5,z)*smoothstep(.15,.9,z)*(1.+1.8*exp(-dot(d,d)*12.));}`;
const LINE_F = `precision highp float;varying float vT,vS,vA,vR;uniform float uT,uDim,uIn;
void main(){float h=fract(uT*(.10+.16*fract(vS*7.))+vS)*1.5-.25;
  float pulse=vR*exp(-pow((vT-h)*7.,2.));
  vec3 c=vec3(.12,.36,.92)*.24+vec3(.25,.82,1.)*pulse*1.25;gl_FragColor=vec4(c*vA*uDim*uIn,0.);}`;
const GLOW_V = `attribute vec2 aP;varying vec2 v;void main(){v=aP;gl_Position=vec4(aP,0.,1.);}`;
const GLOW_F = `precision highp float;varying vec2 v;uniform float uT,uAsp,uDim,uIn,uScale;uniform vec2 uOff;
float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=(v-uOff)*vec2(uAsp,1.)/uScale;float r=length(p),a=atan(p.y,p.x);
  float ray=.5+.22*sin(a*3.+uT*.11)+.17*sin(a*7.-uT*.17+1.3)+.11*sin(a*13.+uT*.07);
  float g=exp(-r*2.1)*.30+exp(-r*7.)*.42+exp(-r*1.15)*ray*ray*.20;
  vec3 c=mix(vec3(.04,.17,.62),vec3(.05,.52,.95),exp(-r*2.6))*g*uIn*uDim;
  c+=(n(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,0.);}`;

function geometry(small) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const shells = small ? [[.3, 8], [.72, 34], [1.12, 74], [1.55, 110]] : [[.3, 12], [.7, 56], [1.1, 130], [1.55, 230]];
  const P = [], by = [];
  shells.forEach(([r, n], k) => { by[k] = [];
    for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996 + k, j = r * (.88 + .24 * rnd());
      by[k].push(P.length); P.push([Math.cos(a) * q * j * 1.12, y * j * .94, Math.sin(a) * q * j, rnd() < .07 ? 1 : 0]); } });
  P.push([0, 0, 0, 1]); const core = P.length - 1, E = [];
  const d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]);
  const near = (i, set, n) => set.filter(j => j !== i).map(j => [d(i, j), j]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  by.forEach((set, k) => set.forEach(i => {
    if (k === 0) E.push([core, i]); else near(i, by[k - 1], k === 3 ? 1 : 2).forEach(j => E.push([j, i]));
    near(i, set, 2).forEach(j => { if (j > i) E.push([i, j]); }); }));
  const nodes = [], lines = [];
  P.forEach(p => nodes.push(...p, rnd()));
  for (let i = 0; i < (small ? 90 : 260); i++) { const r = 2 + rnd() * 2.2, y = 1 - 2 * rnd(), q = Math.sqrt(1 - y * y), a = rnd() * 6.283; nodes.push(Math.cos(a) * q * r, y * r * .8, Math.sin(a) * q * r, 0, rnd()); }
  E.forEach(([a, b]) => { const sd = rnd(), on = rnd() < .42 ? 1 : 0; lines.push(...P[a].slice(0, 3), 0, sd, on, ...P[b].slice(0, 3), 1, sd, on); });
  return { nodes: new Float32Array(nodes), lines: new Float32Array(lines) };
}

export function startNet(canvas, { calm }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
  if (!gl) return null; // niente WebGL, o solo emulato dal processore: resta l'immagine statica
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return null;
  const small = innerWidth < 760, geo = geometry(small);
  const prog = (v, f) => { const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, src]) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  let sets;
  try {
    sets = [
      { ...prog(GLOW_V, GLOW_F), b: buf(new Float32Array([-1, -1, 3, -1, -1, 3])), at: [['aP', 2]], n: 3, m: gl.TRIANGLES },
      { ...prog(LINE_V, LINE_F), b: buf(geo.lines), at: [['aP', 3], ['aL', 3]], n: geo.lines.length / 6, m: gl.LINES },
      { ...prog(NODE_V, NODE_F), b: buf(geo.nodes), at: [['aP', 4], ['aS', 1]], n: geo.nodes.length / 5, m: gl.POINTS }];
  } catch (e) { return null; }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(.0196, .0275, .051, 1);

  let dpr = Math.min(devicePixelRatio || 1, small ? 1.4 : 1.75), W, H, t = 0, last = 0, raf = 0, born = 0;
  let mode = 0, cur = 0, scroll = 0, shown = true, frozen = false, acc = 0, cnt = 0;
  const m = [9, 9], mt = [9, 9], tilt = [0, 0];
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  const draw = () => {
    const wide = W / H > 1.05, mix = (a, b) => a + (b - a) * cur, inn = calm ? 1 : 1 - Math.pow(1 - Math.min(born / 2.4, 1), 4);
    const v = { uT: t, uIn: inn, uAsp: W / H, uDpr: dpr, uCam: mix(4.2, 2.5) - scroll * 1.1, uScale: mix(wide ? 1.02 : .62, wide ? 1.15 : .8),
      uDim: mix(1, .62) * (cur > .5 ? 1 : 1 - scroll * .75), uOff: [mix(wide ? .42 : .12, 0), mix(wide ? .04 : .42, 0)], uM: m, uRot: [t * .07 + tilt[0], .28 + tilt[1] + scroll * .5] };
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const s of sets) { gl.useProgram(s.p); for (const k in s.u) { const x = v[k]; if (Array.isArray(x)) gl.uniform2f(s.u[k], x[0], x[1]); else gl.uniform1f(s.u[k], x); }
      gl.bindBuffer(gl.ARRAY_BUFFER, s.b); const st = s.at.reduce((a, x) => a + x[1], 0) * 4; let o = 0;
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      for (const [n, c] of s.at) { const l = gl.getAttribLocation(s.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, st, o); o += c * 4; }
      gl.drawArrays(s.m, 0, s.n); }
  };
  const loop = now => {
    raf = 0; const raw = last ? now - last : 16, dt = Math.min(raw, 50) / 1000; last = now; t += dt; born += dt;
    cur += (mode - cur) * Math.min(1, dt * 5);
    m[0] += (mt[0] - m[0]) * .08; m[1] += (mt[1] - m[1]) * .08;
    if (mt[0] < 5) { tilt[0] += (mt[0] * .16 - tilt[0]) * .04; tilt[1] += (-mt[1] * .12 - tilt[1]) * .04; }
    draw();
    // Qualità adattiva: prima meno risoluzione, poi immagine ferma sui dispositivi troppo lenti.
    if (raw < 1000) { acc += raw; cnt++; }
    if (cnt === (dpr > .8 ? 12 : 24)) { const avg = acc / cnt; acc = cnt = 0; if (avg > 30) { if (dpr > .8) { dpr = Math.max(.75, dpr * .65); size(); } if (avg > 60) { frozen = true; born = 9; cur = mode; draw(); canvas.dataset.state = 'frozen'; } } }
    run();
  };
  const run = () => { if (!raf && shown && !frozen && !calm && !document.hidden) raf = requestAnimationFrame(loop); };
  const still = () => { cur = mode; draw(); };
  size(); if (calm) { born = 9; t = 6; still(); } else run();
  addEventListener('resize', () => { size(); if (calm || frozen) still(); });
  document.addEventListener('visibilitychange', () => { last = 0; run(); });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { const x = e.clientX / W * 2 - 1, y = 1 - e.clientY / H * 2; mt[0] = x; mt[1] = y; if (m[0] > 5) { m[0] = x; m[1] = y; } }, { passive: true });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); frozen = true; document.documentElement.classList.add('no-gl'); });
  canvas.dataset.state = 'on';
  return { set(o) { if ('mode' in o) mode = o.mode; if ('scroll' in o) scroll = o.scroll; if ('shown' in o && o.shown !== shown) { shown = o.shown; last = 0; }
    if (calm || frozen) { if (shown) still(); } else run(); } };
}
