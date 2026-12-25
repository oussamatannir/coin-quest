/* Coin Quest: shared helpers for the page. */
(function () {
  'use strict';
  const CQ = window.CQ;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.16,1,.3,1)';

  /* The security policy forbids style="" in markup, so templates carry data-s
     and the styles are applied through the DOM instead. */
  function style(root) {
    $$('[data-s]', root).forEach(e => { e.style.cssText = e.getAttribute('data-s'); e.removeAttribute('data-s'); });
    return root;
  }
  function html(el, markup) { el.innerHTML = markup; return style(el); }
  function add(el, markup) { const t = document.createElement('template'); t.innerHTML = markup; style(t.content); el.append(t.content); return el.lastElementChild; }
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const fmt = v => v.toLocaleString('en-US');
  const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

  const NS = 'http://www.w3.org/2000/svg';
  function S(tag, a, parent) { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] !== undefined) e.setAttribute(k, a[k]); if (parent) parent.append(e); return e; }
  function drawIn(path, ms = 1400) {
    if (RM) return;
    const n = path.getTotalLength();
    path.style.strokeDasharray = n;
    path.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, easing: EASE }).onfinish = () => { path.style.strokeDasharray = ''; };
  }
  function countUp(el, to, ms = 800) {
    if (RM) { el.textContent = fmt(to); el.dataset.v = to; return; }
    const from = +(el.dataset.v || 0), t0 = performance.now(), id = (el._run = (el._run || 0) + 1);
    el.dataset.v = to;
    (function f(t) {
      if (el._run !== id) return;
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  function whenSeen(el, fn, threshold = .35) {
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold }).observe(el);
  }
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---- progress, kept only on this device ---- */
  const SLOT = 'coin-quest-v1';
  let saved = {}, ok = true;
  try {
    localStorage.setItem(SLOT + '-test', '1'); localStorage.removeItem(SLOT + '-test');
    const raw = localStorage.getItem(SLOT), v = raw && raw.length < 65536 ? JSON.parse(raw) : null;
    if (v && typeof v === 'object' && !Array.isArray(v)) saved = v;
  } catch (e) { ok = e instanceof SyntaxError; }
  const store = {
    get ok() { return ok; },
    get: k => (Object.prototype.hasOwnProperty.call(saved, k) ? saved[k] : undefined),
    set(k, v) { saved[k] = v; try { localStorage.setItem(SLOT, JSON.stringify(saved)); } catch (e) { ok = false; } },
    clear() { saved = {}; try { localStorage.removeItem(SLOT); } catch (e) { ok = false; } }
  };


  /* one colour per value everywhere on the site, following the classic number-rod code for 1 to 10 */
  const COL = { 1: ['#FAFAF5', 0], 2: ['#CB3A2E', 1], 3: ['#93C24A', 0], 4: ['#8A5BB0', 1], 5: ['#F0BE2C', 0], 6: ['#23754A', 1], 7: ['#1A7584', 1], 8: ['#8A5A38', 1], 9: ['#3674B9', 1], 10: ['#C94913', 1], 20: ['#E08FB0', 0], 25: ['#2A5DB0', 1], 50: ['#6A2A5C', 1] };
  const color = d => (COL[d] || COL[((d - 1) % 9) + 2])[0];
  const onDark = d => (COL[d] || COL[((d - 1) % 9) + 2])[1];
  /* a visitor's own puzzle colours its coins by rank, so any set stays distinct */
  const RANK = [1, 5, 10, 25, 6];
  const tone = (L, d) => (L.own ? RANK[L.coins.indexOf(d)] : d);

  /* one rod. w is the width in pixels it will have, used to decide whether a number fits */
  function rod(L, d, w, tag = 'div') {
    const e = document.createElement(tag), k = tone(L, d), num = document.createElement('b');
    e.className = 'rod' + (onDark(k) ? '' : ' lt') + (w < (d > 9 ? 25 : 15) ? ' nr' : w < 58 ? ' sm' : '');
    e.style.setProperty('--c', color(k)); e.style.setProperty('--t', onDark(k) ? '#fff' : '#10292B');
    num.textContent = d; e.append(num);
    if (L.kind === 'server') { const l = document.createElement('span'); l.className = 'leds'; for (let i = 0; i < d; i++) l.append(document.createElement('i')); e.append(l); }
    if (L.kind === 'table') for (const side of ['u', 'd']) { const s = document.createElement('span'); s.className = 'seats ' + side; for (let i = 0; i < d / 2; i++) s.append(document.createElement('i')); e.append(s); }
    return e;
  }
  const waysText = w => w.join(' + ');
  /* short form: 2 × 10 + 4 × 5 */
  function shortText(w) { const n = new Map(); w.forEach(d => n.set(d, (n.get(d) || 0) + 1)); return [...n].map(([d, k]) => (k > 1 ? `${k} × ${d}` : `${d}`)).join(' + '); }

  Object.assign(CQ, { $, $$, RM, EASE, html, add, icon, fmt, sleep, plural, S, drawIn, countUp, whenSeen, toast, store, color, onDark, tone, rod, waysText, shortText });
})();
