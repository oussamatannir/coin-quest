/* Coin Quest: perfect partitions, played as a purse that pays every amount in exactly one way. */
(function () {
  'use strict';
  const { $, $$, sum, desc, plural, rod, store, pays, perfect, solutions } = CQ, TOTALS = [5, 7, 11, 15], L = { kind: 'plain', coins: [] };
  let n = 7, purse = [], found = {}, was = [];

  const factor = p => { const c = new Map(); p.forEach(d => c.set(d, (c.get(d) || 0) + 1)); return [...c.values()].map(k => k + 1).join(' × '); };
  const SOL = Object.fromEntries(TOTALS.map(t => [t, solutions(t)]));

  TOTALS.forEach(t => {
    const raw = store.get('purse'), ok = new Set(SOL[t].map(p => p.join(','))), list = raw && typeof raw === 'object' && Array.isArray(raw[t]) ? raw[t] : [];
    found[t] = new Set(list.filter(x => typeof x === 'string' && ok.has(x)));
  });
  const save = () => store.set('purse', Object.fromEntries(TOTALS.map(t => [t, [...found[t]]])));

  function draw(fresh, msg) {
    const s = sum(purse), W = $('#pTray').clientWidth || 600, w = pays(purse, n), tray = $('#pTray'); tray.textContent = '';
    purse.forEach((d, i) => { const r = rod(L, d, d / n * W, 'button'); r.type = 'button'; r.style.width = d / n * 100 + '%'; r.setAttribute('aria-label', `Remove coin ${d}`); if (fresh === i) r.classList.add('new'); r.onclick = () => { purse.splice(i, 1); draw(); const next = tray.children[Math.min(i, tray.children.length - 1)]; (next || $('#pCoins button')).focus(); }; tray.append(r); });
    $('#pCells').innerHTML = w.slice(1).map((v, i) => `<div class="${v === 1 ? 'one' : v ? 'many' : ''}${v && was[i + 1] !== v ? ' pop' : ''}"><b>${i + 1}</b>${v}<small>${v === 1 ? 'one way' : v ? 'several' : 'none'}</small></div>`).join(''); was = w;
    $('#pClear').disabled = !purse.length;
    let t = msg;
    if (!t && s === n) {
      if (perfect(purse, n)) {
        const k = desc(purse).join(','), again = found[n].has(k); found[n].add(k); save(); if (!again) CQ.confetti();
        t = `Perfect. Every amount from 1 to ${n} has exactly one payment.${again ? ' You already have this purse.' : ''}`;
      } else { const i = w.findIndex((v, i) => i && v !== 1); t = `Not yet: ${i} ${w[i] ? `can be paid in ${w[i]} ways` : 'cannot be paid'}.`; }
    }
    $('#pState').textContent = t || (s ? `Total ${s}. ${n - s} to go.` : `An empty purse. Tap a coin to put it in, tap it again to take it out.`);
    wall();
  }
  function wall() {
    const S = SOL[n], f = found[n]; $('#pFound').textContent = `${f.size} of ${plural(S.length, 'perfect purse')} found`;
    const box = $('#pWall'), W = box.clientWidth || 400; box.textContent = '';
    S.forEach(p => { const d = document.createElement('div'); d.className = 'slot'; if (f.has(p.join(','))) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', p.join(' + ')); p.forEach(c => { const r = rod(L, c, c / n * W); r.style.width = c / n * 100 + '%'; d.append(r); }); } box.append(d); });
    $('#pNote').textContent = f.size === S.length ? `You found them all. Mathematicians call these perfect partitions. They match the ordered factorisations of ${n + 1}: ${S.map(factor).join(', ')}.` : 'Hint: a purse of ones always works. What else does?';
  }
  function pick(t) {
    n = t; purse = []; $$('.pn').forEach(e => { e.textContent = n; }); $$('#pSeg button').forEach(b => b.setAttribute('aria-pressed', String(+b.textContent === n)));
    const box = $('#pCoins'); box.textContent = ''; box.style.flexWrap = 'wrap';
    for (let d = 1; d <= (n + 1) / 2; d++) { const b = rod(L, d, 60, 'button'); b.type = 'button'; b.style.width = 38 + d * 7 + 'px'; b.setAttribute('aria-label', `Add coin ${d}`); b.onclick = () => { if (sum(purse) + d > n) { draw(-1, `That coin would take the total above ${n}.`); return; } purse.push(d); purse.sort((a, b) => b - a); draw(purse.lastIndexOf(d)); }; box.append(b); }
    draw();
  }
  TOTALS.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `Total ${t}`); b.onclick = () => pick(t); $('#pSeg').append(b); });
  $('#pClear').onclick = () => { purse = []; draw(); };
  CQ.purseReset = () => { TOTALS.forEach(t => found[t].clear()); purse = []; draw(); };
  pick(7);
  CQ.shown.purse = () => draw();
})();
