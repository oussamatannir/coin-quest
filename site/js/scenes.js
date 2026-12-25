/* Coin Quest: the small moving scene behind each level. Decoration only: it holds no information and stops with the motion switch. */
(function () {
  'use strict';
  const { $, html, color, onDark } = CQ;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cloud = (x, y, w, s) => `<svg class="cloud" viewBox="0 0 60 28" data-s="left:${x}%;top:${y}%;width:${w}rem;animation-duration:${s}s"><path d="M14 27a10 10 0 0 1-1-20 15 15 0 0 1 28-2 11 11 0 0 1 7 22z"/></svg>`;
  const plane = (y, s, wait) => `<svg class="plane" viewBox="0 0 40 32" data-s="top:${y}%;animation-duration:${s}s;animation-delay:-${wait}s"><path d="M1 14 39 1 27 31 18 20z"/><path d="M39 1 18 20v10l5-7"/></svg>`;
  /* coins of the level itself, falling slowly */
  const rain = L => times(7, i => { const d = L.coins[i % L.coins.length], k = CQ.tone(L, d); return `<i class="fall" data-s="left:${6 + i * 14}%;background:${color(k)};color:${onDark(k) ? '#fff' : '#14213A'};animation-duration:${9 + i % 3 * 2}s;animation-delay:-${i * 2.3}s">${d}</i>`; });
  const lamps = `<span class="lamps">${times(16, i => `<i data-s="animation-delay:${i % 4 * .3}s;background:${color([0, 3, 1, 4][i % 4])}"></i>`)}</span>`;

  const SCENE = {
    vend: L => lamps + rain(L), trap: rain, dollar: rain, own: rain,
    ware: () => '<i class="sun"></i>' + cloud(12, 6, 4.6, 26) + cloud(48, 16, 3.4, 34) + cloud(74, 4, 5, 30) + '<i class="road"></i>',
    stamp: () => cloud(18, 4, 4, 32) + cloud(64, 14, 5, 28) + plane(8, 11, 2) + plane(20, 15, 9) + '<i class="mail"></i>',
    cloud: () => cloud(8, 6, 5, 30) + cloud(40, 2, 3.6, 24) + cloud(70, 10, 4.8, 36) + times(3, i => `<span class="wire" data-s="top:${12 + i * 9}%"><i data-s="animation-delay:-${i * 1.1}s;animation-duration:${3.6 + i}s;background:${color([2, 4, 3][i])}"></i></span>`),
    event: () => `<svg class="string" viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 2Q50 26 100 4T200 4T300 4T400 2"/></svg><span class="bulbs">${times(13, i => `<i data-s="top:${[4, 14, 17, 12][i % 4] * .075}rem;animation-delay:${i % 3 * .45}s;background:${color([3, 0, 6, 1][i % 4])}"></i>`)}</span>` + times(6, i => `<i class="petal" data-s="left:${8 + i * 16}%;background:${color([3, 6, 1][i % 3])};animation-delay:-${i * 1.7}s"></i>`),
    batch: () => times(9, i => `<i class="bub" data-s="left:${4 + i * 11}%;width:${.5 + i % 3 * .3}rem;height:${.5 + i % 3 * .3}rem;animation-duration:${5 + i % 4}s;animation-delay:-${i * 1.3}s"></i>`)
  };
  CQ.scene = L => html($('#scene'), (SCENE[L.id] || rain)(L));
})();
