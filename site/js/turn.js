/* Coin Quest: conjugation, a proof the visitor carries out by turning a Ferrers diagram. */
(function () {
  'use strict';
  const { $, $$, S, partitions, conjugate, plural, color } = CQ;
  let n = 6, m = 3, A = [], B = [], sel = null, turned = false;
  /* a dot keeps the colour of the row it started in, so after a turn the rows can be seen standing as columns */
  const hue = r => color([2, 3, 4, 5, 6, 7, 0, 8][r % 8]);
  const id = p => p.join(' + ');

  function dots(p, size, side) {
    const w = p[0], h = p.length, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', `0 0 ${w * 10} ${h * 10}`); s.setAttribute('width', w * size); s.setAttribute('height', h * size); s.setAttribute('aria-hidden', 'true');
    p.forEach((k, r) => { for (let c = 0; c < k; c++) S('circle', { cx: c * 10 + 5, cy: r * 10 + 5, r: 4, fill: hue(side === 'B' ? c : r) }, s); }); return s;
  }
  function card(p, box, side) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fcard'; b.dataset.p = id(p); b.append(dots(p, 8, side)); const t = document.createElement('span'); t.textContent = id(p); b.append(t);
    b.setAttribute('aria-label', `${id(p)}, ${plural(p.length, 'part')}, largest part ${p[0]}`); b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(p, side); box.append(b);
  }
  const svg = $('#tBig'), CELL = 28;
  function big(p, animate) {
    svg.textContent = ''; const k = Math.max(p[0], p.length), cell = CELL, side = Math.max(k, 5) * cell, g = S('g', {}, svg), from = animate ? conjugate(p) : p, o = [];
    svg.setAttribute('viewBox', `0 0 ${side} ${side}`);
    S('path', { d: `M0 0 L${side} ${side}`, stroke: '#6388C0', 'stroke-width': 1.5, 'stroke-dasharray': '4 5', opacity: .7 }, g);
    from.forEach((len, r) => { for (let c = 0; c < len; c++) o.push([r, c]); });
    o.forEach(([r, c]) => {
      const el = S('circle', { r: cell * .39, fill: hue(sel && (sel.side === 'B') !== turned ? c : r) }, g), a = [c, r], b = animate ? [r, c] : a, at = ([x, y]) => `translate(${(x + .5) * cell}px,${(y + .5) * cell}px)`;
      el.style.transform = at(b); if (animate && !CQ.RM) el.animate([{ transform: at(a) }, { transform: at(b) }], { duration: 620, easing: 'cubic-bezier(.3,0,.1,1)', delay: (r + c) * 18, fill: 'backwards' });
    });
    svg.setAttribute('aria-label', `Diagram of ${id(p)}`);
  }
  function choose(p, side) {
    sel = { p, side }; turned = false; numbers(false); big(p); marks(); $('#tSay').textContent = `${id(p)} has ${plural(p.length, 'part')} and its largest part is ${p[0]}.`;
  }
  function marks() {
    const c = sel && conjugate(sel.p);
    [['A', '#tA'], ['B', '#tB']].forEach(([s, q]) => $$('.fcard', $(q)).forEach(b => { b.setAttribute('aria-pressed', String(!!sel && sel.side === s && b.dataset.p === id(sel.p))); b.classList.toggle('mate', !!sel && turned && sel.side !== s && b.dataset.p === id(c)); }));
  }
  function flip() {
    const p = sel.p, c = conjugate(p); turned = !turned; if (turned) big(c, true); else big(p, false), CQ.RM || big2(p);
    marks(); $('#tSay').textContent = turned ? (id(p) === id(c) ? `${id(p)}: this diagram is its own partner.` : `${id(p)} becomes ${id(c)}.`) : `Turned back. ${id(p)} is restored.`;
  }
  function big2(p) { big(p, true); }
  function numbers(on) {
    $$('.fcard em').forEach(e => e.remove()); $('#tAll').textContent = on ? 'Hide the pairs' : 'Match all pairs'; $('#tAll').dataset.on = on ? '1' : '';
    if (on) A.forEach((p, i) => { [['#tA', id(p)], ['#tB', id(conjugate(p))]].forEach(([q, k]) => { const e = document.createElement('em'); e.textContent = i + 1; $$('.fcard', $(q)).find(b => b.dataset.p === k).append(e); }); });
  }
  function build() {
    const all = partitions(n); A = all.filter(p => p.length <= m); B = all.filter(p => p[0] <= m);
    $$('.tn').forEach(e => { e.textContent = n; }); $$('.tm').forEach(e => { e.textContent = m; }); $('#tnV').textContent = n; $('#tmV').textContent = m;
    $('#tnD').disabled = n <= 4; $('#tnU').disabled = n >= 8; $('#tmD').disabled = m <= 1; $('#tmU').disabled = m >= n;
    $('#tAH').textContent = `At most ${plural(m, 'part')}: ${A.length}`; $('#tBH').textContent = `Largest part at most ${m}: ${B.length}`;
    $('#tA').textContent = $('#tB').textContent = ''; A.forEach(p => card(p, $('#tA'), 'A')); B.forEach(p => card(p, $('#tB'), 'B'));
    choose(A[Math.min(1, A.length - 1)], 'A');
  }
  const set = (a, b) => { n = a; m = Math.min(b, n); build(); };
  $('#tnD').onclick = () => set(n - 1, m); $('#tnU').onclick = () => set(n + 1, m); $('#tmD').onclick = () => set(n, m - 1); $('#tmU').onclick = () => set(n, m + 1);
  $('#tGo').onclick = flip; $('#tAll').onclick = () => numbers(!$('#tAll').dataset.on);
  build();
})();
