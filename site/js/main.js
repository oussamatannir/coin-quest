/* Coin Quest: start-up, navigation, and the quote with its slow wall of rods. */
(function () {
  'use strict';
  const { $, $$, RM, color, whenSeen } = CQ;
  CQ.initMinds();
  if (!CQ.openHash(true)) CQ.start();

  /* ---------- navigation ---------- */
  const nav = $('#menu'), btn = $('#menuBtn'), shut = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); if (o) $('a', nav).focus({ preventScroll: true }); };
  nav.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); btn.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.bar')) shut(); });
  const links = $$('a', nav), alias = { models: 'minds' };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const id = alias[e.target.id] || e.target.id; links.forEach(a => { if (a.dataset.s === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => io.observe(s));

  /* ---------- quote ---------- */
  const q = $('#qtext');
  if (!RM && 'IntersectionObserver' in window) { $$('span', q).forEach((s, i) => { s.style.transitionDelay = i * .09 + 's'; }); q.classList.add('wait'); whenSeen(q, () => q.classList.remove('wait'), .3); }

  /* random partitions of 40, stacked and drifting upward */
  const cv = $('#loom'), cx = cv.getContext('2d'); let W, H, rows = [], off = 0, on = false, last = 0; const RH = 30, SET = [1, 2, 3, 4, 5, 6, 8, 9, 10, 20, 25];
  const make = () => { const p = []; let r = 40; while (r > 0) { const o = SET.filter(d => d <= r), d = o[Math.floor(Math.pow(Math.random(), .75) * o.length)]; p.push(d); r -= d; } return p.sort((a, b) => b - a); };
  function size() { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); while (rows.length < Math.ceil(H / RH) + 2) rows.push(make()); }
  function paint() { cx.clearRect(0, 0, W, H); rows.forEach((p, i) => { const y = i * RH - off; let x = 0; p.forEach(d => { const w = d / 40 * W; cx.fillStyle = color(d); cx.beginPath(); cx.roundRect(x + 1, y, w - 2, RH - 4, 4); cx.fill(); x += w; }); }); }
  function tick(t) { if (!on) return; off += Math.min(50, t - last) * .011; last = t; if (off >= RH) { off -= RH; rows.shift(); rows.push(make()); } paint(); requestAnimationFrame(tick); }
  size(); paint(); addEventListener('resize', () => { size(); paint(); });
  if (!RM) new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(cv);
})();
