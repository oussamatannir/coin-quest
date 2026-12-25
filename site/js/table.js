/* Coin Quest: Bellman's table, one cell at a time. */
(function () {
  'use strict';
  const { $, $$, plural, rod, html, color, tone } = CQ, L = { kind: 'plain', coins: [] };
  let queue = [], timer = null, cells = [], coins = [], T = 0;
  const wrap = $('#dpWrap'), bar = $('#dpRod');

  function setup() {
    coins = [...new Set($('#dpCoins').value.split(/[^0-9]+/).map(Number).filter(x => x > 0 && x <= 30))].sort((a, b) => a - b).slice(0, 8); if (!coins.length) coins = [1, 2, 5];
    L.coins = coins;
    T = Math.max(1, Math.min(30, Math.round(+$('#dpT').value) || 10)); $('#dpT').value = T; $('#dpCoins').value = coins.join(', ');
    const tb = $('#dpTable'), row = (h, f) => `<tr>${h}${Array.from({ length: T + 1 }, (_, t) => f(t)).join('')}</tr>`;
    tb.innerHTML = '<caption class="sr">Ways to make each amount t, adding one coin per row</caption>' + row('<th class="rh" scope="col">Coins</th>', t => `<th scope="col">${t}</th>`) + row('<th class="rh" scope="row">none</th>', t => `<td>${t ? 0 : 1}</td>`) + coins.map(() => row('<th class="rh" scope="row"></th>', () => '<td class="e"></td>')).join('');
    [...tb.rows].slice(2).forEach((r, i) => { const d = coins[i], e = rod(L, d, 60); r.style.setProperty('--r', color(tone(L, d))); e.style.setProperty('--w', Math.min(84, 34 + d * 5) + 'px'); r.cells[0].append(e);  });
    cells = [...tb.rows].slice(1).map(r => [...r.cells].slice(1));
    const C = [Array.from({ length: T + 1 }, (_, t) => (t ? 0 : 1))]; queue = [];
    coins.forEach((d, k) => { const i = k + 1; C[i] = []; for (let t = 0; t <= T; t++) { const up = C[i - 1][t], left = t >= d ? C[i][t - d] : 0; C[i][t] = up + left; queue.push({ i, t, d, up, left, v: C[i][t] }); } });
    bar.style.opacity = 0;
  }
  const say = t => html($('#dpSay'), t);
  const face = on => { $('#dpGo span').textContent = on ? 'Pause' : 'Fill the table'; $('#dpGo use').setAttribute('href', on ? '#i-pause' : '#i-play'); };
  function stop() { clearInterval(timer); timer = null; face(false); }
  function one() {
    $$('td', $('#dpTable')).forEach(c => c.classList.remove('cur', 'up', 'left'));
    const s = queue.shift(), who = CQ.guide.short;
    if (!s) {
      stop(); bar.style.opacity = 0; const a = cells[coins.length][T]; a.classList.add('ans'); CQ.burst(a, 18);
      say(`<b>${who}:</b> Done. There ${a.textContent === '1' ? 'is' : 'are'} <b>${plural(+a.textContent, 'way')}</b> to make ${T} with ${coins.join(', ')}. The last cell holds the answer.`); return;
    }
    const c = cells[s.i][s.t]; c.textContent = s.v; c.classList.remove('e'); c.classList.add('cur'); cells[s.i - 1][s.t].classList.add('up');
    if (s.t >= s.d) {
      const a = cells[s.i][s.t - s.d], b = cells[s.i][s.t - s.d + 1]; a.classList.add('left');
      bar.style.cssText = `opacity:1;top:${c.offsetTop + c.offsetHeight - 6}px;left:${b.offsetLeft}px;width:${c.offsetLeft + c.offsetWidth - b.offsetLeft}px`;
    } else bar.style.opacity = 0;
    const x = c.offsetLeft - wrap.clientWidth / 2; if (Math.abs(wrap.scrollLeft - x) > wrap.clientWidth / 3.2) wrap.scrollTo({ left: x, behavior: CQ.RM || timer ? 'auto' : 'smooth' });
    say(`<b>${who}:</b> To make <b>${s.t}</b> with coins up to <b>${s.d}</b>: skip the ${s.d}, <b>${plural(s.up, 'way')}</b>` + (s.t >= s.d ? `; use a ${s.d}, then <i>C</i>(${s.i}, ${s.t} − ${s.d}) = <b>${s.left}</b>. Total <b>${s.up} + ${s.left} = ${s.v}</b>.` : `. A ${s.d} does not fit into ${s.t}, so the cell stays <b>${s.v}</b>.`));
  }
  const speed = () => 960 - +$('#dpSpeed').value;
  $('#dpGo').onclick = () => {
    if (timer) { stop(); return; }
    if (!queue.length || queue.length === coins.length * (T + 1)) setup();
    if (CQ.RM) { while (queue.length) one(); one(); return; }
    timer = setInterval(one, speed()); face(true); one();
  };
  $('#dpStep').onclick = () => { stop(); if (!queue.length && $('.ans', $('#dpTable'))) setup(); one(); };
  $('#dpSpeed').oninput = () => { if (timer) { clearInterval(timer); timer = setInterval(one, speed()); } };
  $('#dpCoins').onchange = $('#dpT').onchange = () => { stop(); setup(); say('New table ready. Press <b>Fill the table</b> or <b>One step</b>.'); };
  setup();
})();
