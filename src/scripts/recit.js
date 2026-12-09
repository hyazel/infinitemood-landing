/* ═══════════════════════════════════════════════════════════
   Le récit de l'accueil : 19 temps. Chaque temps allume un fragment de phrase et déplace le dot braise.
   Les textes viennent de la page (src/i18n), dans la langue de la page.
   ═══════════════════════════════════════════════════════════ */
const DATA = JSON.parse(document.getElementById('recit-data').textContent);
const GROUPS = DATA.groups;
// [groupe, fragment allumé, hauteur du texte sous le centre (en unités)]
const BEATS = [
  [null, 0, 0],
  ['app', 0, 22], ['app', 1, 25],
  ['hero', 0, 13], ['hero', 1, 13],
  ['usage', 0, 13], ['usage', 1, 15], ['usage', 2, 13],
  ['sans', 0, 14], ['sans', 1, 14], ['sans', 2, 14],
  ['sens', 0, 15], ['sens', 1, 23],
  ['duo', 0, 24], ['duo', 1, 37],
  ['perso', 0, 39],
  ['outro', 0, 18], ['outro', 1, 18],
  ['cta', 0, 12],
];
const LAST = BEATS.length - 1;

const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('stage'), dotEl = $('dot'), textEl = $('text'), els = [...stage.querySelectorAll('.el')];
els.forEach(el => { el._r = el.dataset.b.split(' ').map(s => s.split('-').map(Number)).map(([a, b]) => [a, b ?? a]); });
const inRange = (el, b) => el._r.some(([a, z]) => b >= a && b <= z);

let U = 7.2;                                       // valeur de --u en pixels
const measure = () => { U = $('probe').getBoundingClientRect().width / 100 || 7.2; };
const px = n => (n * U).toFixed(2) + 'px';

/* ═══════════════════════════════════════════════════════════
   Passage d'un temps à l'autre
   ═══════════════════════════════════════════════════════════ */
let beat = -1, group = null, textTimer = 0, beatAt = 0;

function pose(b) {                                 // tout ce qui se déplace, en unités depuis le centre
  return {
    '--mark-y': px(0),
    '--line-y': px(b === 1 ? 4 : b === 2 ? -14 : 0), '--line-w': '100vw',
    '--mag-x': px(0), '--mag-y': px(-3), '--mag-s': 1,
    '--orb-y': px(-8), '--ring-s': 1,
    '--text-y': px(BEATS[b][2]),
  };
}
function setText(b) {
  const [g, on] = BEATS[b], G = GROUPS[g];
  const light = () => { [...$('tPhr').children].forEach((s, i) => { s.classList.toggle('now', !!G.all || i === on); s.classList.toggle('past', !G.all && i < on); }); };
  if (g === group) { light(); return; }
  group = g; clearTimeout(textTimer);
  const fill = () => {
    $('tTitle').textContent = G?.title || ''; $('tTitle').style.display = G?.title ? '' : 'none';
    $('tPhr').innerHTML = (G?.phr || []).map(p => {           // une lettre = un élément, avec son propre retard
      const n = p.replace(/ /g, '').length, gap = Math.min(24, 1350 / n); let k = 0;   // 24 ms entre deux lettres, 1,35 s au plus pour une longue phrase
      return `<span class="f${G.inline ? ' il' : ''}">` + p.split(' ').map(w => '<span class="w">' + [...w].map(c => `<span class="l" style="--d:${Math.round(k++ * gap)}ms">${c}</span>`).join('') + '</span>').join(' ') + '</span>';
    }).join(' ');
    $('tExtra').innerHTML = G?.extra || '';
    if (G) { textEl.style.opacity = ''; void $('tPhr').offsetWidth; light(); }   // on laisse le navigateur poser l'état flou avant de lancer l'apparition
  };
  if (textEl.classList.contains('show') && !still) { textEl.style.opacity = 0; textTimer = setTimeout(fill, 420); } else fill();
}
/* La démo vidéo : l'approche, la boucle du calme, puis la prise des réglages — dans un même cadre, vu d'abord par un rond qui grandit jusqu'au plein écran. */
const demo = { asked:false, ready:false, intro:false, playingIntro:false, sound:true, p:0, anim:false, menu:false, raf:0 };
function demoGeom() {
  const W = innerWidth, H = innerHeight, c = Math.max(W / 2532, H / 1170), vw = 2532 * c, vh = 1170 * c, left = (W - vw) / 2, top = (H - vh) / 2;
  const px = 1578 * c, py = 585 * c, f = 46 * U / vh, ox = W / 2, oy = H / 2 - 11 * U, r0 = 23 * U;   // l'île dans l'image ; le rond
  return { W, H, vw, vh, left, top, ox, oy, r0, R:Math.hypot(W / 2, Math.max(oy, H - oy)) + 2,
    a:{ x:ox - left - f * px, y:oy - top - f * py, s:f },                       // dans le rond : l'île au centre
    z:{ x:clamp(W / 2 - left - px, W - vw - left, -left), y:0, s:1 },           // plein écran ; sur un écran étroit, on centre l'île
    m:Math.min(1, W / (1400 * c)) };                                            // échelle à laquelle le menu de l'app tient en largeur
}
const demoMix = (g, k) => ({ x:g.a.x + (g.z.x - g.a.x) * k, y:g.a.y + (g.z.y - g.a.y) * k, s:g.a.s + (g.z.s - g.a.s) * k });
const demoSetT = t => { $('demoIn').style.transform = `translate(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px) scale(${t.s.toFixed(4)})`; };
function demoCovers(g, t, r) {           // l'image remplit-elle tout le rond ?
  const L = g.left + t.x, T = g.top + t.y, Rt = L + g.vw * t.s, B = T + g.vh * t.s;
  return L <= Math.max(0, g.ox - r) && T <= Math.max(0, g.oy - r) && Rt >= Math.min(g.W, g.ox + r) && B >= Math.min(g.H, g.oy + r);
}
function demoFit(b) {                    // place la vidéo : île dans le rond (pages 13-14) ou image entière (pages 15-16)
  const g = demoGeom(), el = $('demoIn'); Object.assign(el.style, { left:g.left + 'px', top:g.top + 'px', width:g.vw + 'px', height:g.vh + 'px' });
  if (demo.anim) return;
  if (b === 15 && demo.menu && g.m < .97) demoSetT({ x:g.W / 2 - g.left - g.m * g.vw / 2, y:g.H / 2 - g.top - g.m * g.vh / 2, s:g.m });   // écran étroit : on recule pour voir tout le menu
  else demoSetT(demoMix(g, b >= 14 ? 1 : 0));
}
function demoStill() { cancelAnimationFrame(demo.raf); demo.anim = false; const d = $('demo'); d.style.clipPath = ''; d.style.transition = ''; }
function demoMorph(to) {                 // du rond au plein écran (et retour) : c'est le rond qui grandit, l'image suit pour toujours le remplir
  cancelAnimationFrame(demo.raf);
  const el = $('demoIn'), d = $('demo'), from = demo.p, t0 = performance.now(), dur = Math.max(1, 1900 * Math.abs(to - from));
  el.style.transition = 'none'; d.style.transition = 'opacity 1.2s ease'; demo.anim = true;
  const step = now => {
    const g = demoGeom(), q = Math.min(1, (now - t0) / dur), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    demo.p = from + (to - from) * e;
    const r = g.r0 + (g.R - g.r0) * demo.p; let k = demo.p;
    while (k < 1 && !demoCovers(g, demoMix(g, k), r)) k = Math.min(1, k + .01);
    demoSetT(demoMix(g, k)); d.style.clipPath = `circle(${r.toFixed(1)}px at 50% ${g.oy.toFixed(1)}px)`;
    if (q < 1) demo.raf = requestAnimationFrame(step);
    else { demoStill(); demoFit(beat); requestAnimationFrame(() => { el.style.transition = ''; }); }
  };
  demo.raf = requestAnimationFrame(step);
}
const MENU = [[2.6, 6.45], [16.4, 19.15], [28.5, 36.85]];   // moments où le menu de l'app est ouvert, dans la vidéo des réglages
function demoTick() {                    // écran étroit : on recule quand le menu s'ouvre, on revient avant qu'il se referme
  if (beat !== 15 || !document.body.classList.contains('set')) return;
  const t = $('demoSet').currentTime, menu = MENU.some(w => t >= w[0] && t < w[1]);
  if (menu !== demo.menu) { demo.menu = menu; demoFit(15); }
  requestAnimationFrame(demoTick);
}
function demoLoad() {
  if (demo.asked) return; demo.asked = true;
  const v = $('demoLoop'), a = $('demoIntro');
  v.addEventListener('canplay', () => { demo.ready = true; demoGo(beat, beat); }, { once:true });
  a.addEventListener('canplaythrough', () => { demo.intro = true; }, { once:true });
  a.addEventListener('ended', () => { demo.playingIntro = false; a.classList.remove('on'); if (beat >= 12 && beat <= 14) demoPlay(v); });
  const c = $('demoSet'); c.addEventListener('canplay', () => { demo.set = true; if (beat === 15) demoGo(15, 14); }, { once:true });
  c.src = `${DATA.video}/demo-reglages.mp4`; c.preload = 'auto'; c.load();
  v.src = `${DATA.video}/demo-boucle.mp4`; v.preload = 'auto'; v.load(); a.src = `${DATA.video}/demo-approche.mp4`; a.preload = 'auto'; a.load();
}
function demoPlay(v) {                   // avec le son si le navigateur l'accepte (il faut un geste du visiteur), sinon en muet
  v.muted = !demo.sound || beat < 15; v.volume = .9;   // muet jusqu'à la démo des réglages : le son n'arrive qu'avec elle
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
}
function demoGo(n, from) {
  const inside = n >= 12 && n <= 15;
  document.body.classList.toggle('inorb', n === 12 || n === 13); document.body.classList.toggle('full', n === 14 || n === 15);
  if (n >= 9) demoLoad();
  const st = n === 12 || n === 13 ? 0 : n === 14 || n === 15 ? 1 : -1, was = from === 12 || from === 13 ? 0 : from === 14 || from === 15 ? 1 : -1;
  if (n !== 15) demo.menu = false;
  if (st >= 0 && (demo.anim || (was >= 0 && was !== st))) demoMorph(st);
  else { demoStill(); if (st >= 0) demo.p = st; demoFit(n); }
  const v = $('demoLoop'), a = $('demoIntro');
  if (!demo.ready) return;
  if (n === 12 && from < 12 && demo.intro) { v.pause(); a.classList.add('on'); a.currentTime = 0; demo.playingIntro = true; demoPlay(a); }
  else if (!inside) { v.pause(); a.pause(); }
  else if (demo.playingIntro) demoPlay(a); else demoPlay(v);
  // page « personnalisable » : la vraie démo des réglages (menu, orage, musique) remplace la boucle du calme
  const c = $('demoSet'), onSet = n === 15 && demo.set;
  document.body.classList.toggle('set', onSet); clearTimeout(demo.quietT); document.body.classList.remove('quiet');
  if (onSet) {
    if (from !== 15) c.currentTime = 0;
    c.classList.add('on'); demoPlay(c); requestAnimationFrame(demoTick); v.pause(); a.pause(); a.classList.remove('on'); demo.playingIntro = false;
    demo.quietT = setTimeout(() => document.body.classList.add('quiet'), 1700);   // le titre s'efface juste avant que le menu de l'app s'ouvre
  } else { c.classList.remove('on'); c.pause(); }
}
function applyPose(b) { const p = pose(b); for (const k in p) stage.style.setProperty(k, p[k]); }

function go(n, instant) {
  n = clamp(n, 0, LAST); if (n === beat) return;
  const from = beat; beat = n; beatAt = T;
  document.body.classList.toggle('past', n >= 1);
  if (from >= 0) document.body.classList.add('moved');
  els.forEach(el => el.classList.toggle('show', inRange(el, n)));
  applyPose(n); setText(n);
  wordEls.forEach((w, i) => w.classList.toggle('cut', n >= 8 + i)); step = -1; dotEl.classList.toggle('knob', n === 2);
  $('rail').style.width = (n / LAST * 100) + '%';
  $('prev').disabled = n === 0; $('next').disabled = n === LAST;
  history.replaceState(null, '', '#' + (n + 1));
  demoGo(n, from);
  // le dot : il naît sur le « a » du mot, puis ne quitte plus la scène
  const visible = n >= 1;
  if (visible && (from < 1 || instant)) { const t = n === 1 && from === 0 ? emberPos() : dotTarget(n, 0); Object.assign(dot, { x:t.x, y:t.y, d:t.d ?? dot.d }); }
  dotEl.style.opacity = visible && !(n >= 12 && n <= 15) ? 1 : 0;   // pas de dot par-dessus la scène
}

/* ═══════════════════════════════════════════════════════════
   Le dot, la ligne, le battant : animés image par image
   ═══════════════════════════════════════════════════════════ */
const dot = { x:0, y:0, d:10 };
const origin = () => stage.getBoundingClientRect();
function emberPos() { const r = $('bigEmber').getBoundingClientRect(), o = origin(); return { x:r.left + r.width / 2 - o.left, y:r.top + r.height / 2 - o.top, d:r.width }; }
// la ligne : à la fois forme d'onde et ligne de crêtes
const line = { amp:1, phase:0 };
const hill = (xu, ph) => Math.sin(xu * .9 + ph) * 1.5 + Math.sin(xu * 2.1 + ph * 1.3) * .7 + Math.sin(xu * 4.3 - ph * .7) * .22;
const lineAt = xpx => -line.amp * U * hill(xpx / (U * 14), line.phase);   // hauteur de la ligne (px, vers le haut = négatif)
let swing = 0, step = -1, knob = .5;
const keyEls = [...document.querySelectorAll('.machine .key')], wordEls = [...document.querySelectorAll('.words .w')];
const SEQ = [2, 5, 7, 4, 9, 7, 5, 3, 6, 10, 8, 4], STEP = .52;                // une petite phrase qui tourne sur les touches
function playMachine(t) {                                                    // le bouton tourne : l'onde de l'écran et le paysage au-dessus suivent
  const turn = still ? 40 : Math.sin(t * .62) * 128 + Math.sin(t * 1.7) * 8;
  knob = clamp((turn + 128) / 256); dotEl.style.setProperty('--turn', turn.toFixed(1) + 'deg');
  const A = 3.5 + knob * 9, f = .11 + knob * .3; let d = '';
  for (let x = 17; x <= 77; x += 1.5) d += (x > 17 ? 'L' : 'M') + x + ' ' + (31 + Math.sin(x * f + t * 2.2) * A * Math.sin((x - 17) / 60 * Math.PI)).toFixed(2);
  $('screenWave').setAttribute('d', d);
  if (still) return;
  const i = Math.floor(t / STEP);
  if (i !== step) { step = i; const k = keyEls[SEQ[i % SEQ.length]]; k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 260); }
}
function dotTarget(b, t) {
  const orbY = b >= 15 ? -13 : -8, k = (b >= 15 ? 40 : 46) / 40;
  if (b === 0) return { ...emberPos() };
  if (b === 1) return { x:0, y:(-9 + Math.sin(t * .8) * 1) * U, d:2.6 * U };       // tombé du « a », dans le téléphone, au-dessus du paysage
  if (b === 2) { const r = $('knobSeat').getBoundingClientRect(), o = origin(); return { x:r.left + r.width / 2 - o.left, y:r.top + r.height / 2 - o.top, d:r.width * .8, ride:true }; }   // le quatrième bouton de la machine
  if (b <= 4 || b === 6) return { x:0, y:lineAt(0) - 1.3 * U, d:2.6 * U, ride:true };   // posé sur la ligne, il suit ses crêtes
  if (b === 5) return { x:0, y:-1.3 * U, d:2.6 * U };
  if (b === 7) return { x:0, y:(-13 + Math.sin(t * .8) * 1.1) * U, d:2.6 * U };
  if (b <= 10) {                                                                    // le dot raye le mot, de gauche à droite
    const r = wordEls[b - 8].getBoundingClientRect(), o = origin(), pad = r.height * .14;
    const q = clamp((T - beatAt - .35) / .9), w = still ? 1 : q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    return { x:lerp(r.left - pad, r.right + pad, w) - o.left, y:r.top + r.height * .56 - o.top - (w - .5) * r.width * .024, d:1.7 * U, fast:true };
  }
  if (b === 11) { const a = swing * Math.PI / 180, L = 11.05 * U; return { x:-Math.sin(a) * L, y:-16.05 * U + Math.cos(a) * L, d:4.25 * U, ride:true }; }   // le battant, au bout du fil
  if (b <= 15) return { x:0, y:orbY * U, d:3 * k * U };                            // le dot s'efface au centre de la sphère : c'est lui qui s'ouvre sur la scène
  if (b <= 17) return { x:2.1 * U, y:2.5 * U, d:4.7 * U };                              // serti dans le magatama
  return { x:0, y:-6 * U, d:3 * U };
}
function drawEnso(a1, a2) {
  const at = a => [40 + 26 * Math.cos(a * Math.PI / 180), 40 + 26 * Math.sin(a * Math.PI / 180)], [x1, y1] = at(a1), [x2, y2] = at(a2);
  $('ensoArc').setAttribute('d', `M${x1.toFixed(2)} ${y1.toFixed(2)} A26 26 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`);
}
function drawLine() {
  const W = innerWidth, svg = $('lineSvg'), H = svg.clientHeight || 1; let d = '';
  for (let x = 0; x <= W + 12; x += 12) d += (x ? 'L' : 'M') + x + ' ' + (H / 2 + lineAt(x - W / 2)).toFixed(1);
  $('linePath').setAttribute('d', d);
}
const ring = { amp:0 };
function drawRing(t) {
  let d = '';
  for (let i = 0; i <= 180; i++) {
    const a = i / 180 * Math.PI * 2, r = 78 + ring.amp * (Math.sin(a * 8 + t * 1.6) * 2.4 + Math.sin(a * 13 - t * 1.1) * 1.5 + Math.sin(a * 21 + t * 2.3) * .9);
    d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2);
  }
  $('ringPath').setAttribute('d', d + 'Z');
}
let last = performance.now(), T = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .1); last = now; T += dt;
  const e = k => still ? 1 : 1 - Math.exp(-dt * k);
  const amp = { 1:.9, 2:.3 + knob * 2, 3:1.3, 4:1.3, 5:0, 6:2.5, 7:.45 }[beat];
  if (amp !== undefined) {
    line.amp = lerp(line.amp, amp, e(2.4));
    if (!still && beat !== 3) line.phase += dt * (beat === 5 ? .05 : .22);   // « Composés pour durer » : la ligne se met à couler, sans fin
    drawLine();
  }
  if (beat === 2) playMachine(Math.max(T - beatAt - 1.2, 0));
  const music = beat === 13 ? 1 : 0;                 // l'anneau autour du rond : la musique qui vibre
  if (beat === 13 || ring.amp > .01) { ring.amp = lerp(ring.amp, music, e(2)); drawRing(T); }
  if (beat === 11) {
    const q = still ? 1 : clamp((T - beatAt - .5) / 2.8), k = q * q * (3 - 2 * q);
    swing = still ? 12 : Math.sin(T * 2.4) * 22 * (.35 + .65 * k); $('pend').style.setProperty('--swing', swing.toFixed(2) + 'deg');
    drawEnso(125, 125 + lerp(190, 346, k) + (still ? 0 : Math.sin(T * .8) * 2));   // de l'arc (Silence) au cercle presque fermé (Complète)
  }
  if (beat >= 1) {
    const g = dotTarget(beat, T), grip = clamp((T - beatAt) / 1.4), k = g.fast ? e(13) : g.ride ? lerp(e(4.2), e(16), grip * grip) : e(4.2);
    dot.x = lerp(dot.x, g.x, k); dot.y = lerp(dot.y, g.y, k); dot.d = lerp(dot.d, g.d, e(4.2));
    dotEl.style.width = dotEl.style.height = dot.d.toFixed(2) + 'px';   // taille réelle, pas un agrandissement : sinon le navigateur étire un dessin de 10 px
    dotEl.style.transform = `translate(${(dot.x - dot.d / 2).toFixed(2)}px, ${(dot.y - dot.d / 2).toFixed(2)}px)`;
  }
  requestAnimationFrame(frame);
}

/* ═══════════════════════════════════════════════════════════
   Navigation : flèches, espace, clic, molette, glissé
   ═══════════════════════════════════════════════════════════ */
const next = () => go(beat + 1), prev = () => go(beat - 1);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onControl = e.target.closest?.('a, button');
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (!onControl && [' ', 'Enter'].includes(e.key))) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(LAST);
});
addEventListener('click', e => { if (!e.target.closest('a, button')) next(); });
$('next').addEventListener('click', next); $('prev').addEventListener('click', prev);
let wheelLock = 0;
addEventListener('wheel', e => { const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, now = performance.now(); if (Math.abs(d) < 14 || now < wheelLock) return; wheelLock = now + 750; d > 0 ? next() : prev(); }, { passive:true });
let touch = null;
addEventListener('touchstart', e => { touch = { x:e.touches[0].clientX, y:e.touches[0].clientY }; }, { passive:true });
addEventListener('touchend', e => {
  if (!touch) return; const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y; touch = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
  (Math.abs(dx) > Math.abs(dy) ? dx < 0 : dy < 0) ? next() : prev();
}, { passive:true });
addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n) go(n - 1, true); });
addEventListener('resize', () => { measure(); applyPose(Math.max(beat, 0)); demoFit(Math.max(beat, 0)); });
$('sound').addEventListener('click', () => { demo.sound = !demo.sound; $('sound').setAttribute('aria-pressed', demo.sound); $('demoLoop').muted = $('demoIntro').muted = $('demoSet').muted = !demo.sound || beat < 15; });

/* ═══════════════════════════════════════════════════════════ */
measure();
const startAt = parseInt(location.hash.slice(1), 10);
document.fonts?.ready.then(() => { measure(); if (beat >= 0) applyPose(beat); });
go(startAt ? startAt - 1 : 0, true);
requestAnimationFrame(frame);
window.__recit = { go, get beat() { return beat; } };   // pour tester depuis la console
