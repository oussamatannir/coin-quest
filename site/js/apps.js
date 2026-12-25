/* Coin Quest: the same mathematics in eight settings. The list stays in view and one setting is open. */
(function () {
  'use strict';
  const { $, $$, countWays, minCoins, greedy, rod, html, icon } = CQ, list = $('#lifeList'), box = $('#lifeOne');
  CQ.LEVELS.forEach(l => { const li = document.createElement('li'); li.innerHTML = `<a href="#life/${l.id}">${l.app}<small>${l.goal}</small></a>`; list.append(li); });
  let open = CQ.LEVELS[0].id;
  function show(id) {
    const l = CQ.LEVELS.find(x => x.id === id) || CQ.LEVELS[0]; open = l.id;
    $$('a', list).forEach((a, i) => { if (CQ.LEVELS[i] === l) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const W = countWays(l.coins, l.T)[l.T], b = minCoins(l.coins, l.T), g = greedy(l.coins, l.T);
    const v = g.stuck ? 'Taking the biggest first gets stuck here.' : g.path.length === b.length ? 'Taking the biggest first works here.' : `Taking the biggest first uses ${g.path.length}. The best plan uses ${b.length}.`;
    html(box, `<h2>${l.app}</h2><p>${l.story}</p>
      <dl class="figures"><div><dt>${l.labels[0]}</dt><dd>${l.coins.join(', ')}</dd></div><div><dt>${l.labels[1]}</dt><dd>${l.T}${l.unit === ' mg' ? '' : l.unit}</dd></div><div><dt>Ways</dt><dd>${W}</dd></div><div><dt>Fewest</dt><dd>${b.length}</dd></div></dl>
      <h3>The best plan</h3><div class="tray k-${l.kind}" role="img" aria-label="Best plan: ${b.join(' + ')}"></div>
      <p class="verdict">${v}</p><button class="btn main" type="button">Play this puzzle${icon('arrow')}</button>`);
    const t = $('.tray', box), w = t.clientWidth || 500; b.forEach(d => { const r = rod(l, d, d / l.T * w); r.style.width = d / l.T * 100 + '%'; t.append(r); });
    $('button', box).onclick = () => CQ.goLevel(l);
  }
  CQ.shown.life = item => show(item || open);
})();
