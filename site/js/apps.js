/* Coin Quest: the same mathematics in eight settings. */
(function () {
  'use strict';
  const { $, countWays, minCoins, greedy, rod, html } = CQ, box = $('#ledger');
  CQ.LEVELS.forEach(l => {
    const W = countWays(l.coins, l.T)[l.T], b = minCoins(l.coins, l.T), g = greedy(l.coins, l.T), a = document.createElement('article'); a.className = 'entry';
    const v = g.stuck ? ['bad', 'Biggest first gets stuck here'] : g.path.length === b.length ? ['good', 'Biggest first works here'] : ['bad', `Biggest first uses ${g.path.length}, the best is ${b.length}`];
    html(a, `<div class="tray mini k-${l.kind}" role="img" aria-label="Best plan: ${b.join(' + ')}"></div>
      <div><h3>${l.app}</h3><p>${l.story}</p><dl><div><dt>${l.labels[0]}</dt><dd>${l.coins.join(', ')}</dd></div><div><dt>${l.labels[1]}</dt><dd>${l.T}${l.unit === ' mg' ? '' : l.unit}</dd></div><div><dt>Ways</dt><dd>${W}</dd></div><div><dt>Fewest</dt><dd>${b.length}</dd></div></dl><span class="verdict ${v[0]}">${v[1]}</span></div>
      <button class="btn" type="button">Play<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></button>`);
    const t = a.firstElementChild; b.forEach(d => { const r = rod(l, d, d / l.T * 420); r.style.width = d / l.T * 100 + '%'; t.append(r); });
    const btn = a.querySelector('button'); btn.setAttribute('aria-label', `Play ${l.title}`); btn.onclick = () => CQ.goLevel(l);
    box.append(a);
  });
})();
