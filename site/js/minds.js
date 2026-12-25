/* Coin Quest: eight moments in the history of partitions, each with a working model. */
(function () {
  'use strict';
  const { $, $$, S, EASE, html, icon, fmt, sleep, plural, drawIn, countUp, whenSeen, minCoins, greedy, countWays, partitions, partsBig, shortText, rod, color } = CQ;
  /* first series, second series, the wrong ones */
  const MAIN = '#1B7F72', SOFT = '#A294DB', WRONG = '#C84E36', ROW = [2, 3, 4, 5, 6, 7, 0, 8].map(color);
  const PB = partsBig(2000), PN = PB.slice(0, 201).map(Number);

  /* ---- mathematics markup ---- */
  const mi = t => `<mi>${t}</mi>`, mn = t => `<mn>${t}</mn>`, mo = t => `<mo>${t}</mo>`, row = (...a) => `<mrow>${a.join('')}</mrow>`;
  const sup = (a, b) => `<msup>${a}${b}</msup>`, sub = (a, b) => `<msub>${a}${b}</msub>`, frac = (a, b) => `<mfrac>${a}${b}</mfrac>`, sqrt = (...a) => `<msqrt>${a.join('')}</msqrt>`;
  const pa = c => `<mo stretchy="false" lspace="0" rspace="0">${c}</mo>`, fn = (f, ...a) => row(mi(f), pa('('), ...a, pa(')')), gap = '<mspace width="1em"/>', M = (...a) => `<math display="block">${a.join('')}</math>`;
  const under = (o, a, b) => (b ? `<munderover>${mo(o)}${a}${b}</munderover>` : `<munder>${mo(o)}${a}</munder>`);
  const oneMinus = d => row(mn(1), mo('−'), d === 1 ? mi('x') : sup(mi('x'), typeof d === 'number' ? mn(d) : mi(d)));

  /* ---- chart helpers ---- */
  function frame(svg, W, H, p) { svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.textContent = ''; return { x0: p[3], x1: W - p[1], y0: H - p[2], y1: p[0] }; }
  function axes(svg, f, xt, yt, xs, ys) {
    yt.forEach(([v, lab]) => { const y = ys(v); S('line', { class: 'gl', x1: f.x0, y1: y, x2: f.x1, y2: y }, svg); S('text', { x: f.x0 - 8, y: y + 4, 'text-anchor': 'end' }, svg).textContent = lab; });
    S('line', { class: 'ax', x1: f.x0, y1: f.y0, x2: f.x1, y2: f.y0 }, svg);
    xt.forEach(v => { const x = xs(v); S('line', { class: 'ax', x1: x, y1: f.y0, x2: x, y2: f.y0 + 5 }, svg); S('text', { x, y: f.y0 + 20, 'text-anchor': 'middle' }, svg).textContent = v; });
  }
  const move = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
  const small = () => innerWidth < 760;

  const MINDS = [
    { id: 'leibniz', who: ['leibniz', 'jbernoulli'], name: 'Leibniz and Bernoulli', yr: '1674', idea: 'The first person to count partitions',
      plain: 'In a manuscript of 1674 Leibniz counted by hand how many ways 3, 4, 5 and 6 split into smaller whole numbers, and found 3, 5, 7 and 11. In a letter of 1699 he asked Johann Bernoulli about these counts. He called a partition a “divulsio”.',
      formal: `<span>The number of ways to write <i>n</i> as a sum of positive integers, order ignored, is <i>p</i>(<i>n</i>).</span>${[[3, 3, 4, 5], [5, 7, 6, 11]].map(([a, b, c, d]) => M(fn('p', mn(a)), mo('='), mn(b), mo(','), '<mspace width=".7em"/>', fn('p', mn(c)), mo('='), mn(d))).join('')}`,
      remember: ['Order does not matter: 2 + 1 and 1 + 2 are the same partition.', 'Each partition can be drawn as rows of dots, longest row on top. This is a Ferrers diagram.', '<i>p</i>(<i>n</i>) grows fast: <i>p</i>(8) is already 22.'],
      lab: 'Pick <i>n</i>, and every partition of <i>n</i> appears as a picture made of dots. The chart shows how the count grows.',
      init(el) {
        html(el, `<div class="row2 sp"><div class="seg" id="lzSeg" role="group" aria-label="Choose n"></div><div class="readout"><b id="lzP">7</b><span>partitions</span></div></div><div class="split"><div class="ferrers" id="lzF" tabindex="0" role="region" aria-label="Partitions as dots"></div><svg class="chart" id="lzBars" role="img" aria-label="Bar chart of p(n) for n from 1 to 8"></svg></div><div class="leg2"><span><i data-s="--k:${MAIN}"></i>counted by Leibniz, 1674</span><span><i data-s="--k:${SOFT}"></i>other values</span></div>`);
        const P8 = PN.slice(0, 9);
        for (let n = 1; n <= 8; n++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => show(n); $('#lzSeg').append(b); }
        function bars(sel) {
          const svg = $('#lzBars'), f = frame(svg, 420, 250, [22, 4, 28, 30]), bw = (f.x1 - f.x0) / 8, ys = v => f.y0 - v / 22 * (f.y0 - f.y1); axes(svg, f, [], [[0, '0'], [11, '11'], [22, '22']], null, ys);
          for (let n = 1; n <= 8; n++) {
            const x = f.x0 + (n - 1) * bw + bw * .16, h = f.y0 - ys(P8[n]), r = S('rect', { x, y: f.y0 - h, width: bw * .68, height: h, rx: 3, fill: n >= 3 && n <= 6 ? MAIN : SOFT, opacity: n === sel ? 1 : .7 }, svg);
            if (!CQ.RM) { r.style.transformOrigin = `0 ${f.y0}px`; r.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 700, delay: n * 45, easing: EASE, fill: 'backwards' }); }
            const c = n === sel ? 'hi' : ''; S('text', { x: x + bw * .34, y: f.y0 - h - 7, 'text-anchor': 'middle', class: c }, svg).textContent = P8[n]; S('text', { x: x + bw * .34, y: f.y0 + 19, 'text-anchor': 'middle', class: c }, svg).textContent = n;
          }
        }
        function show(n) {
          $$('#lzSeg button').forEach(b => b.setAttribute('aria-pressed', String(+b.textContent === n))); const ps = partitions(n); countUp($('#lzP'), ps.length, 500);
          html($('#lzF'), ps.map((p, i) => `<div class="fd" data-s="animation-delay:${i * .04}s">${p.map((k, r) => `<div class="r" data-s="--k:${ROW[r]}">${'<i></i>'.repeat(k)}</div>`).join('')}${p.join(' + ')}</div>`).join('')); bars(n);
        }
        show(6);
      } },
    { id: 'euler', who: ['euler'], name: 'Euler', yr: '1748', idea: 'Turn counting into multiplying',
      plain: 'In 1740 Philippe Naudé asked Euler in a letter how many ways 50 can be written as a sum of 7 different numbers. To answer, Euler multiplied power series, and in his book of 1748 he wrote the partition generating function as a product. Multiplying the factors <span class="nb">1 − <i>x<sup>k</sup></i></span> themselves gives a surprise: almost every coefficient cancels.',
      formal: M(under('∑', row(mi('n'), mo('≥'), mn(0))), fn('p', mi('n')), sup(mi('x'), mi('n')), mo('='), under('∏', row(mi('k'), mo('≥'), mn(1))), frac(mn(1), oneMinus('k'))) + M(under('∏', row(mi('k'), mo('≥'), mn(1))), pa('('), oneMinus('k'), pa(')'), mo('='), mn(1), mo('−'), mi('x'), mo('−'), sup(mi('x'), mn(2)), mo('+'), sup(mi('x'), mn(5)), mo('+'), sup(mi('x'), mn(7)), mo('−'), mo('…')),
      remember: ['The product of 1/(1 − <i>x<sup>k</sup></i>) generates <i>p</i>(<i>n</i>): read the coefficient of <i>x<sup>n</sup></i>.', 'The product of 1 − <i>x<sup>k</sup></i> keeps only the exponents 1, 2, 5, 7, 12, 15 and so on, the pentagonal numbers.', 'The signs come in pairs: − −, + +, − −, and so on.'],
      lab: 'Multiply (1 − <i>x</i>)(1 − <i>x</i><sup>2</sup>)(1 − <i>x</i><sup>3</sup>)… one factor at a time. Shaded columns can no longer change. Watch the bars cancel.',
      init(el) {
        const N = 40;
        html(el, `<div class="row2 sp"><button class="btn main" id="euGo" type="button">${icon('play')}Multiply the factors</button><div class="readout"><b id="euK">0</b><span>of ${N} factors</span></div></div><div class="row2 sp"><p class="note" id="euF">1</p><span class="leg2"><span><i data-s="--k:${MAIN}"></i>positive</span><span><i data-s="--k:${WRONG}"></i>negative</span></span></div><div class="pcols" id="euC" role="img" aria-label="Coefficients of the product, from x to the power 0 to 40">${Array.from({ length: N + 1 }, (_, i) => `<div class="pcol"><div class="u"><i></i></div><div class="d"><i></i></div><span class="lb">${i}</span></div>`).join('')}</div>
          <p class="note" id="euN" aria-live="polite">No factors multiplied yet.</p>
          <div class="naude"><div class="readout"><b id="nuC">0</b><span>ways, for Naudé</span></div><div><p class="note"><b>50 as a sum of 7 different numbers.</b> Euler’s method gives 522.</p><div class="chips" id="nuChips" role="img" aria-label="Example"></div><button class="btn" id="nuGo" type="button">${icon('shuffle')}Show another one</button></div></div>`);
        const cols = $('#euC'), st = []; let c = Array(N + 1).fill(0); c[0] = 1; st.push([...c]); for (let k = 1; k <= N; k++) { for (let t = N; t >= k; t--) c[t] -= c[t - k]; st.push([...c]); }
        const mx = Math.max(...st.flat().map(Math.abs)), x = k => (k === 1 ? '<i>x</i>' : `<i>x</i><sup>${k}</sup>`);
        const paint = k => {
          const s = st[k]; [...cols.children].forEach((q, i) => { const v = s[i]; $('.u i', q).style.height = (v > 0 ? v / mx * 100 : 0) + '%'; $('.d i', q).style.height = (v < 0 ? -v / mx * 100 : 0) + '%'; q.classList.toggle('settled', i <= k); q.classList.toggle('pent', k === N && v !== 0); }); cols.classList.toggle('done', k === N);
          $('#euK').textContent = k; $('#euF').innerHTML = !k ? '1' : k <= 3 ? Array.from({ length: k }, (_, j) => `(1 − ${x(j + 1)})`).join('') : `(1 − <i>x</i>)(1 − <i>x</i><sup>2</sup>)…(1 − ${x(k)})`;
        };
        paint(0);
        $('#euGo').onclick = async () => {
          const go = $('#euGo'); go.disabled = true;
          for (let k = 1; k <= N; k++) { if (!go.isConnected) return; paint(k); await sleep(k < 6 ? 420 : 170); }
          if (!go.isConnected) return; const ex = st[N].map((v, i) => (v ? i : null)).filter(v => v !== null);
          $('#euN').innerHTML = `Only <b>${ex.length}</b> terms survive: 0 and the pentagonal numbers.`; go.disabled = false;
        };
        const nd = []; (function g(n, k, min, cur) { if (k === 0) { if (n === 0) nd.push([...cur]); return; } for (let a = min; a <= n; a++) { if (a * k + k * (k - 1) / 2 > n) break; cur.push(a); g(n - a, k - 1, a + 1, cur); cur.pop(); } })(50, 7, 1, []);
        whenSeen($('#nuC'), () => countUp($('#nuC'), nd.length, 1300), .1);
        const ex = () => { const p = [...nd[Math.floor(Math.random() * nd.length)]].reverse(), b = $('#nuChips'), W = b.clientWidth || 400; b.textContent = ''; b.setAttribute('aria-label', p.join(' + ') + ' = 50'); p.forEach((v, i) => { const r = rod({ kind: 'plain' }, v, v / 50 * W); r.style.width = v * 2 + '%'; if (!CQ.RM) r.animate([{ transform: 'translateY(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 50, easing: EASE, fill: 'backwards' }); b.append(r); }); };
        $('#nuGo').onclick = ex; ex();
      } },
    { id: 'hardy', who: ['hardy', 'ramanujan'], name: 'Hardy and Ramanujan', yr: '1918', idea: 'The size of <i>p</i>(<i>n</i>), without counting',
      plain: 'In 1918 Hardy and Ramanujan found how large <i>p</i>(<i>n</i>) is without listing anything. They also gave a series of correction terms, close enough to round to the exact value. In 1937 Rademacher found a version of the series that converges. Add its terms one by one for <i>p</i>(200) and watch the error collapse.',
      formal: M(fn('p', mi('n')), mo('∼'), frac(mn(1), row(mn(4), mi('n'), sqrt(mn(3)))), sup(mi('e'), row(mi('π'), sqrt(mn(2), mi('n'), mo('/'), mn(3)))), gap, '<mtext>as</mtext><mspace width=".35em"/>', mi('n'), mo('→'), mi('∞')),
      remember: ['The sign ∼ means that the ratio tends to 1, not that the values are equal.', 'The simple formula is a little too large: about 3% at <i>n</i>&nbsp;=&nbsp;200.', 'Rademacher’s series of 1937 gives <i>p</i>(<i>n</i>) exactly.'],
      lab: 'First chart: exact <i>p</i>(<i>n</i>) as dots against the formula of 1918 as a line, on a logarithmic scale. Then add the terms of the exact series for <i>p</i>(200).',
      init(el) {
        html(el, `<div class="split"><div><svg class="chart" id="hrC" role="img" aria-label="p(n) and the formula of 1918 on a logarithmic scale"></svg><div class="lab-range"><label for="hrN"><i>n</i> = <b id="hrNv">100</b></label><input type="range" id="hrN" min="1" max="200" value="100"></div><p class="note" id="hrR"></p></div><div><p class="note">Exact <i>p</i>(200) = <b>${fmt(PN[200])}</b></p><div class="terms" id="hrT"></div><button class="btn main" id="hrGo" type="button">${icon('plus')}Add the next term</button><p class="note" id="hrM" aria-live="polite">No terms added yet.</p></div></div><div class="leg2"><span><i class="dot" data-s="--k:${MAIN}"></i><span>exact <i>p</i>(<i>n</i>)</span></span><span><i data-s="--k:${SOFT}"></i>formula of 1918</span></div>`);
        const asy = n => Math.exp(Math.PI * Math.sqrt(2 * n / 3)) / (4 * n * Math.sqrt(3)), svg = $('#hrC'), f = frame(svg, 420, 290, [10, 8, 28, 42]), xs = n => f.x0 + (n - 1) / 199 * (f.x1 - f.x0), ys = v => f.y0 - Math.log10(v) / 13 * (f.y0 - f.y1);
        axes(svg, f, [1, 50, 100, 150, 200], [[1, '1'], [1e4, '10⁴'], [1e8, '10⁸'], [1e12, '10¹²']], xs, ys);
        let d = ''; for (let n = 1; n <= 200; n++) d += (n > 1 ? 'L' : 'M') + xs(n).toFixed(1) + ' ' + ys(asy(n)).toFixed(1);
        const line = S('path', { d, fill: 'none', stroke: SOFT, 'stroke-width': 2.4 }, svg), g = S('g', {}, svg); for (let n = 1; n <= 200; n += n < 20 ? 1 : 4) S('circle', { cx: xs(n), cy: ys(PN[n]), r: 2.4, fill: MAIN }, g);
        const v = S('line', { y1: f.y1, y2: f.y0, stroke: '#14213A', 'stroke-dasharray': '3 4', opacity: .7 }, svg), dot = S('circle', { class: 'beat', r: 6, fill: MAIN, stroke: '#fff', 'stroke-width': 2 }, svg);
        whenSeen(svg, () => drawIn(line)); const sl = $('#hrN');
        const upd = () => { const n = +sl.value, a = asy(n), p = PN[n]; $('#hrNv').textContent = n; move(v, { x1: xs(n), x2: xs(n) }); move(dot, { cx: xs(n), cy: ys(p) }); $('#hrR').innerHTML = `<i>p</i>(${n}) = <b>${fmt(p)}</b>. The formula gives <b>${fmt(Math.round(a))}</b>, a ratio of <b>${(a / p).toFixed(4)}</b>.`; }; sl.oninput = upd; upd();
        /* Rademacher's series for p(200) */
        const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
        const ds = (h, k) => { let r = 0; for (let j = 1; j < k; j++) { const m = h * j % k; r += (j / k - .5) * (m ? m / k - .5 : 0); } return r; };
        const A = (k, n) => { let s = 0; for (let h = 0; h < k; h++) if (gcd(h, k) === 1) s += Math.cos(Math.PI * ds(h, k) - 2 * Math.PI * n * h / k); return s; };
        const n = 200, C = Math.PI * Math.sqrt(2 / 3), l = Math.sqrt(n - 1 / 24), parts = []; let acc = 0;
        for (let k = 1; k <= 10; k++) { const x = C * l / k; acc += A(k, n) * Math.sqrt(k) * (((C / k) * Math.cosh(x) / l - Math.sinh(x) / (l * l)) / (2 * l)) / (Math.PI * Math.SQRT2); parts.push(acc); }
        const first = parts.findIndex((_, i) => parts.slice(i).every(v => Math.round(v) === PN[200])) + 1, maxE = Math.log10(Math.abs(parts[0] - PN[200]) + 1); let k = 0;
        $('#hrGo').onclick = () => {
          const v = parts[k++], e = v - PN[200], ok = Math.round(v) === PN[200], w = Math.max(3, Math.log10(Math.abs(e) + 1) / maxE * 90), T = $('#hrT');
          T.insertAdjacentHTML('beforeend', `<div class="term${ok ? ' ok' : ''}"><b>${k}</b><span>${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><small><i></i>error ${e >= 0 ? '+' : '−'}${Math.abs(e) < 1 ? Math.abs(e).toFixed(3) : fmt(Math.abs(Math.round(e)))}</small></div>`);
          const b = $('i', T.lastElementChild); b.style.width = '0'; requestAnimationFrame(() => { b.style.width = w + 'px'; }); T.scrollTop = T.scrollHeight;
          $('#hrM').innerHTML = k >= first ? `From term <b>${first}</b> on, rounding the sum gives <i>p</i>(200) exactly.` : `After ${plural(k, 'term')} the sum is off by ${fmt(Math.abs(Math.round(e)))}.`; if (k >= 10) $('#hrGo').disabled = true;
        };
      } },
    { id: 'macmahon', who: ['macmahon', 'ramanujan'], name: 'MacMahon and Ramanujan', yr: '1919', idea: 'A table made by hand, and a hidden pattern',
      plain: 'MacMahon computed <i>p</i>(<i>n</i>) for every <i>n</i> up to 200 by hand. Hardy and Ramanujan tested their formula against his table. Looking at the same table, Ramanujan noticed that <i>p</i>(4), <i>p</i>(9), <i>p</i>(14), <i>p</i>(19) and so on are all divisible by 5. In 1919 he published this and two more patterns.',
      formal: M(fn('p', mn(5), mi('n'), mo('+'), mn(4)), mo('≡'), mn(0), '<mspace width=".5em"/><mtext>(mod 5)</mtext>') + M(fn('p', mn(7), mi('n'), mo('+'), mn(5)), mo('≡'), mn(0), '<mspace width=".5em"/><mtext>(mod 7)</mtext>') + M(fn('p', mn(11), mi('n'), mo('+'), mn(6)), mo('≡'), mn(0), '<mspace width=".5em"/><mtext>(mod 11)</mtext>'),
      remember: ['“≡ 0 (mod 5)” means “divisible by 5”.', '5<i>n</i> + 4 runs through 4, 9, 14, 19: every fifth number, starting at 4.', 'The last value in MacMahon’s table is <i>p</i>(200) = 3,972,999,029,388.'],
      lab: 'Fill the table for <i>n</i>&nbsp;=&nbsp;1 to 200, then switch on one of Ramanujan’s patterns. Press any cell to read its value.',
      init(el) {
        html(el, `<div class="row2"><button class="btn main" id="mmGo" type="button">${icon('play')}Fill the table</button><div class="seg" id="mmSeg" role="group" aria-label="Ramanujan’s patterns"><button type="button" data-m="5" data-r="4" disabled>5<i>n</i> + 4, by 5</button><button type="button" data-m="7" data-r="5" disabled>7<i>n</i> + 5, by 7</button><button type="button" data-m="11" data-r="6" disabled>11<i>n</i> + 6, by 11</button></div></div><div class="mgrid" id="mmG">${Array.from({ length: 200 }, (_, i) => `<button type="button" class="mc" data-n="${i + 1}" tabindex="${i ? -1 : 0}">${i + 1}</button>`).join('')}</div><div class="mread"><div><p class="note" id="mmL">Press the button to fill the table.</p><p class="val" id="mmV" aria-live="polite">&nbsp;</p></div><div class="readout"><b id="mmC">0</b><span>of 200 filled</span></div></div>`);
        const g = $('#mmG'), cs = [...g.children]; let filled = 0, m = 0, sel = 0;
        const tint = n => { const t = String(PN[n]).length / 13; return `rgb(${Math.round(226 - 92 * t)} ${Math.round(243 - 35 * t)} ${Math.round(240 - 55 * t)})`; };
        const read = n => { sel = n; cs.forEach(c => { const on = +c.dataset.n === n; c.classList.toggle('sel', on); c.tabIndex = on ? 0 : -1; }); if (n > filled) { $('#mmL').textContent = `n = ${n}`; $('#mmV').textContent = 'not filled yet'; return; } $('#mmL').innerHTML = `<i>p</i>(${n})` + (m ? `, remainder when divided by ${m}: <b>${PN[n] % m}</b>` : ''); $('#mmV').textContent = fmt(PN[n]); };
        cs.forEach(c => { c.onclick = () => read(+c.dataset.n); });
        g.addEventListener('keydown', e => { const per = getComputedStyle(g).gridTemplateColumns.split(' ').length, s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: per, ArrowUp: -per }[e.key]; if (!s) return; e.preventDefault(); const n = Math.min(200, Math.max(1, +e.target.dataset.n + s)); read(n); cs[n - 1].focus(); });
        $('#mmGo').onclick = async () => {
          const b = $('#mmGo'); b.disabled = true;
          for (let n = 1; n <= 200; n++) { cs[n - 1].style.background = tint(n); cs[n - 1].classList.add('lit'); filled = n; if (n % 4 === 0) { $('#mmC').textContent = n; read(n); await sleep(26); if (!b.isConnected) return; } }
          $$('#mmSeg button').forEach(x => { x.disabled = false; }); $('#mmL').innerHTML = 'MacMahon’s last value, <i>p</i>(200). Now try a pattern.'; b.disabled = false;
        };
        $$('#mmSeg button').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => {
          const on = b.getAttribute('aria-pressed') === 'true'; $$('#mmSeg button').forEach(x => x.setAttribute('aria-pressed', 'false'));
          if (on) { m = 0; g.classList.remove('filter'); cs.forEach(c => c.classList.remove('hit')); read(sel || 200); return; }
          b.setAttribute('aria-pressed', 'true'); m = +b.dataset.m; const r = +b.dataset.r; g.classList.add('filter'); let hits = 0, ok = 0;
          cs.forEach(c => { const n = +c.dataset.n, h = n % m === r; c.classList.toggle('hit', h); if (h) { hits++; if (PN[n] % m === 0) ok++; } });
          $('#mmL').innerHTML = `Highlighted values that are divisible by ${m}. Press one to check it.`; $('#mmV').textContent = `${ok} of ${hits}`;
        }; });
      } },
    { id: 'bellman', who: ['bellman'], name: 'Bellman', yr: '1952', idea: 'Never solve the same small problem twice',
      plain: 'Bellman developed dynamic programming at RAND, in a paper of 1952 and a book of 1957. He did not invent the coin-change problem, but his method is how computers solve it. Instead of listing every plan, fill a table in which each cell reuses two earlier cells.',
      formal: M(fn('C', mi('i'), mo(','), mi('t')), mo('='), fn('C', mi('i'), mo('−'), mn(1), mo(','), mi('t')), mo('+'), fn('C', mi('i'), mo(','), mi('t'), mo('−'), sub(mi('d'), mi('i')))) + '<span>Work: number of coins × (<i>T</i> + 1) cells.</span>',
      remember: ['Listing every plan costs at least one step per plan.', 'The table costs one step per cell.', 'The answer is the last cell.'],
      lab: 'Coins of 1, 5, 10, 25 and 50 cents. One curve counts the plans that a full list must write out, the other counts the cells of Bellman’s table.',
      init(el) {
        const sm = small(), Wd = sm ? 400 : 640;
        html(el, `<div class="row2 sp"><div class="lab-range"><label for="bmT"><i>T</i> = <b id="bmTv">300</b>¢</label><input type="range" id="bmT" min="5" max="500" step="5" value="300"></div><div class="readout"><b id="bmX">0</b><span id="bmXl">times fewer steps</span></div></div><svg class="chart" id="bmC" role="img" aria-label="Plans to list against table cells, on a logarithmic scale"></svg><p class="note" id="bmN"></p><div class="row2 sp"><a class="btn main" href="#table">Open Bellman’s table${icon('arrow')}</a><span class="leg2"><span><i data-s="--k:${MAIN}"></i>plans to list</span><span><i data-s="--k:${SOFT}"></i>table cells</span></span></div>`);
        const U = [1, 5, 10, 25, 50], W = countWays(U, 500), cells = t => U.length * (t + 1), svg = $('#bmC'), f = frame(svg, Wd, sm ? 260 : 200, [12, 12, 28, 42]), xs = t => f.x0 + t / 500 * (f.x1 - f.x0), top = Math.log10(W[500]) + .3, ys = v => f.y0 - Math.log10(Math.max(1, v)) / top * (f.y0 - f.y1);
        axes(svg, f, [0, 100, 200, 300, 400, 500], [[1, '1'], [100, '100'], [1e4, '10⁴']], xs, ys); let a = '', b = ''; for (let t = 0; t <= 500; t += 5) { const c = t ? 'L' : 'M'; a += c + xs(t).toFixed(1) + ' ' + ys(W[t]).toFixed(1); b += c + xs(t).toFixed(1) + ' ' + ys(cells(t)).toFixed(1); }
        const p1 = S('path', { d: a, fill: 'none', stroke: MAIN, 'stroke-width': 3 }, svg), p2 = S('path', { d: b, fill: 'none', stroke: SOFT, 'stroke-width': 3 }, svg), v = S('line', { y1: f.y1, y2: f.y0, stroke: '#14213A', 'stroke-dasharray': '3 4', opacity: .7 }, svg), m1 = S('circle', { class: 'beat', r: 6, fill: MAIN, stroke: '#fff', 'stroke-width': 2 }, svg), m2 = S('circle', { class: 'beat', r: 6, fill: SOFT, stroke: '#fff', 'stroke-width': 2 }, svg);
        whenSeen(svg, () => { drawIn(p1); drawIn(p2); }); const sl = $('#bmT');
        const upd = () => { const t = +sl.value, x = W[t] / cells(t); $('#bmTv').textContent = t; move(v, { x1: xs(t), x2: xs(t) }); move(m1, { cx: xs(t), cy: ys(W[t]) }); move(m2, { cx: xs(t), cy: ys(cells(t)) }); $('#bmX').textContent = x >= 10 ? Math.round(x) : x >= 1 ? x.toFixed(1) : 'None'; $('#bmXl').textContent = x >= 1 ? 'times fewer steps' : 'saved yet: listing is shorter'; $('#bmN').innerHTML = `To make <b>${t}¢</b> there are <b>${fmt(W[t])}</b> plans to list and <b>${fmt(cells(t))}</b> table cells to fill.`; }; sl.oninput = upd; upd();
      } },
    { id: 'polya', who: ['polya'], name: 'Pólya', yr: '1956', idea: 'Changing a dollar is one coefficient',
      plain: 'In “On picture-writing” (1956) Pólya showed that changing a dollar is Euler’s product with only five factors, one for each US coin. Multiplying the factors one by one gives exactly Bellman’s table, one row per coin. The answer is 292 ways.',
      formal: M(mo('['), sup(mi('x'), mn(100)), mo(']'), [1, 5, 10, 25, 50].map(d => '<mspace width=".3em"/>' + frac(mn(1), oneMinus(d))).join(''), mo('='), mn(292)),
      remember: ['[<i>x</i><sup>100</sup>] means “the coefficient of <i>x</i><sup>100</sup>”.', 'Each factor 1/(1 − <i>x<sup>d</sup></i>) means “use coin <i>d</i> any number of times”.', 'The count grows 1, 21, 121, 242, 292 as each coin joins.'],
      lab: 'Each curve shows the ways to make every amount from 0 to 100 cents after one more coin joins. The counter follows 100 cents.',
      init(el) {
        const PC = [1, 5, 10, 25, 50], COL = [0, 2, 3, 4, 8].map(color), sm = small();
        html(el, `<div class="row2 sp"><button class="btn main" id="poGo" type="button">${icon('play')}Multiply the factors</button><div class="readout"><b id="poC">0</b><span>ways to make 100¢</span></div></div><div class="gfs" id="poF">${PC.map((d, i) => `<span data-s="--k:${COL[i]};--kt:${i ? '#fff' : '#14213A'}"><math>${frac(mn(1), oneMinus(d))}</math></span>`).join('')}</div><svg class="chart" id="poS" role="img" aria-label="Ways to make each amount as coins are added"></svg><p class="note" id="poN" aria-live="polite">No coins multiplied yet.</p>`);
        const lay = []; let w = Array(101).fill(0); w[0] = 1; PC.forEach(d => { for (let t = d; t <= 100; t++) w[t] += w[t - d]; lay.push([...w]); });
        const svg = $('#poS'), f = frame(svg, sm ? 400 : 640, sm ? 270 : 200, [12, 12, 28, 38]), xs = t => f.x0 + t / 100 * (f.x1 - f.x0), ys = v => f.y0 - v / 292 * (f.y0 - f.y1); axes(svg, f, [0, 25, 50, 75, 100], [[0, '0'], [100, '100'], [200, '200'], [292, '292']], xs, ys); const G = S('g', {}, svg);
        $('#poGo').onclick = async () => {
          const go = $('#poGo'); go.disabled = true; G.textContent = ''; $('#poC').dataset.v = 0; $$('#poF span').forEach(s => s.classList.remove('on'));
          for (let k = 0; k < 5; k++) {
            let d = ''; for (let t = 0; t <= 100; t++) d += (t ? 'L' : 'M') + xs(t).toFixed(1) + ' ' + ys(lay[k][t]).toFixed(1);
            S('path', { d: d + `L${xs(100)} ${f.y0}L${xs(0)} ${f.y0}Z`, fill: COL[k], opacity: .1 }, G); drawIn(S('path', { d, fill: 'none', stroke: COL[k], 'stroke-width': 2.6 }, G)); S('circle', { cx: xs(100), cy: ys(lay[k][100]), r: 5, fill: COL[k], stroke: '#fff', 'stroke-width': 1.5 }, G);
            $('#poF').children[k].classList.add('on'); countUp($('#poC'), lay[k][100], 900); $('#poN').innerHTML = `With coins up to ${PC[k]}¢ there ${lay[k][100] === 1 ? 'is' : 'are'} <b>${plural(lay[k][100], 'way')}</b> to make 100¢.`; await sleep(1450); if (!go.isConnected) return;
          }
          $('#poN').innerHTML = 'There are <b>292 ways</b> to change a dollar, as Pólya wrote in 1956.'; go.disabled = false;
        };
      } },
    { id: 'kozen', who: ['kozen', 'zaks'], name: 'Kozen and Zaks', yr: '1994', idea: 'When does “biggest first” fail?',
      plain: 'The greedy cashier always takes the biggest coin that fits. For US coins that is always optimal, but not for every set of coins. Kozen and Zaks proved in 1994 that if greedy ever fails, it already fails below the sum of the two largest coins. So only a short range has to be checked.',
      formal: `<span>For coins 1 = <i>c</i><sub>1</sub> &lt; … &lt; <i>c<sub>m</sub></i>, if greedy is not always optimal, the smallest amount at which it fails satisfies</span>${M(mi('x'), mo('&lt;'), sub(mi('c'), row(mi('m'), mo('−'), mn(1))), mo('+'), sub(mi('c'), mi('m')))}`,
      remember: ['With 1, 3 and 4, greedy makes 6 as 4 + 1 + 1. The best is 3 + 3.', 'The range to check there is below 4 + 3 = 7, and 6 fails.', 'US coins pass the check, so greedy is always optimal for them.'],
      lab: 'Choose a set of coins. Bars show the fewest coins possible and dots show what greedy uses. Where greedy is worse or stuck, the column is marked.',
      init(el) {
        const PRE = [[1, 3, 4], [1, 5, 10, 25], [1, 7, 10], [1, 10, 25], [4, 6, 10]], sm = small();
        html(el, `<div class="row2"><div class="seg" id="kzP">${PRE.map((p, i) => `<button type="button" data-i="${i}">${p.join(', ')}</button>`).join('')}</div><input type="text" id="kzI" aria-label="Your own set of coins" placeholder="Yours: 1, 4, 6" maxlength="30" autocomplete="off"></div><svg class="chart" id="kzC" role="img" aria-label="Fewest coins and greedy count for each amount"></svg><p class="note" id="kzN" aria-live="polite"></p><div class="leg2"><span><i data-s="--k:${SOFT}"></i>fewest coins</span><span><i class="dot ring"></i>greedy agrees</span><span><i class="dot" data-s="--k:${WRONG}"></i>greedy uses more</span><span><b>×</b>greedy is stuck</span><span><i data-s="--k:#D5E0F0"></i>range to check</span></div>`);
        $$('#kzP button').forEach(b => { b.onclick = () => { $('#kzI').value = ''; draw(PRE[+b.dataset.i]); }; });
        $('#kzI').onchange = e => { const c = [...new Set(e.target.value.split(/[^0-9]+/).map(Number).filter(x => x > 0 && x <= 40))].sort((a, b) => a - b).slice(0, 8); if (c.length) draw(c); else $('#kzN').textContent = 'Type whole numbers from 1 to 40, separated by commas.'; };
        function draw(c) {
          $$('#kzP button').forEach(b => b.setAttribute('aria-pressed', String(PRE[+b.dataset.i].join() === c.join())));
          const m = c.length, bound = m > 1 ? c[m - 1] + c[m - 2] : c[0] * 2, N = Math.max(30, bound + 5), opt = [], gr = []; for (let t = 1; t <= N; t++) { const o = minCoins(c, t), g = greedy(c, t); opt.push(o ? o.length : null); gr.push(g.stuck ? null : g.path.length); }
          const top = Math.max(4, ...opt.filter(v => v !== null), ...gr.filter(v => v !== null)), svg = $('#kzC'), f = frame(svg, sm ? 400 : 640, sm ? 250 : 190, [18, 8, 28, 28]), bw = (f.x1 - f.x0) / N, xs = t => f.x0 + (t - .5) * bw, ys = v => f.y0 - v / top * (f.y0 - f.y1); let first = null;
          if (c[0] === 1 && m > 1) S('rect', { x: f.x0, y: f.y1, width: (bound - 1) * bw, height: f.y0 - f.y1, fill: 'rgba(99,136,192,.16)' }, svg);
          axes(svg, f, [1, 10, 20, 30, 40, 50, 60, 70, 80].filter(v => v <= N), [[0, '0'], [Math.round(top / 2), String(Math.round(top / 2))], [top, String(top)]], xs, ys);
          for (let t = 1; t <= N; t++) {
            const o = opt[t - 1], g = gr[t - 1], bad = o !== null && (g === null || g > o); if (bad && !first) first = t; if (bad) S('rect', { x: xs(t) - bw / 2, y: f.y1, width: bw, height: f.y0 - f.y1, fill: 'rgba(178,59,59,.13)' }, svg);
            if (o !== null) { const r = S('rect', { x: xs(t) - bw * .32, y: ys(o), width: bw * .64, height: f.y0 - ys(o), rx: Math.min(2, bw * .2), fill: SOFT }, svg); if (!CQ.RM) { r.style.transformOrigin = `0 ${f.y0}px`; r.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 500, delay: t * 8, easing: EASE, fill: 'backwards' }); } }
            if (g !== null && o !== null) S('circle', { cx: xs(t), cy: ys(g), r: Math.min(4.5, bw * .34), fill: g > o ? WRONG : '#fff', stroke: g > o ? '#fff' : '#14213A', 'stroke-width': 1.2 }, svg); if (bad && g === null) S('text', { x: xs(t), y: f.y1 - 4, 'text-anchor': 'middle', class: 'hi' }, svg).textContent = '×';
          }
          const nt = $('#kzN');
          if (first) { const g = greedy(c, first), o = minCoins(c, first); nt.innerHTML = `First failure at <b>${first}</b>. Greedy ${g.stuck ? `takes ${shortText(g.path) || 'nothing'} and is <b>stuck</b> with ${g.left} left` : `uses <b>${shortText(g.path)}</b>, which is ${plural(g.path.length, 'coin')}`}, but <b>${shortText(o)}</b> needs only ${o.length}.` + (c[0] === 1 ? ` The range to check is below ${bound}.` : ' There is no coin 1 here, so the theorem does not apply.'); }
          else nt.innerHTML = `Greedy is optimal for every amount up to ${N}.` + (c[0] === 1 && m > 2 ? ` That covers the whole range to check, below ${bound}, so by the theorem greedy is always optimal for ${c.join(', ')}.` : '');
        }
        draw(PRE[0]);
      } },
    { id: 'ono', who: ['ono'], name: 'Ono', yr: '2011', idea: 'A finite formula for <i>p</i>(<i>n</i>)',
      plain: 'Rademacher’s exact formula is an infinite sum. In 2011 Jan Bruinier and Ken Ono announced that <i>p</i>(<i>n</i>) is a finite sum of algebraic numbers, so no infinite series is needed. It matters because <i>p</i>(<i>n</i>) becomes enormous and listing partitions is hopeless. Slide <i>n</i> and see how large it gets.',
      formal: '<span><i>p</i>(<i>n</i>) is a finite sum of algebraic numbers. Announced by Bruinier and Ono in 2011, published in 2013.</span>',
      remember: ['<i>p</i>(100) = 190,569,292.', '<i>p</i>(1000) has 32 digits.', 'The number of digits grows roughly like √<i>n</i>.'],
      lab: 'Exact <i>p</i>(<i>n</i>) for any <i>n</i> up to 2000, computed in your browser with Euler’s pentagonal recurrence. The chart counts its digits.',
      init(el) {
        const sm = small();
        html(el, `<div class="row2 sp"><div class="lab-range"><label for="onN"><i>n</i> = <b id="onNv">1000</b></label><input type="range" id="onN" min="1" max="2000" value="1000"></div><div class="readout"><b id="onD">32</b><span>digits</span></div></div><p class="big-n" id="onV"></p><svg class="chart" id="onC" role="img" aria-label="Number of digits of p(n) for n up to 2000"></svg>`);
        const dg = PB.map(v => v.toString().length), svg = $('#onC'), f = frame(svg, sm ? 400 : 640, 230, [10, 14, 28, 34]), xs = n => f.x0 + n / 2000 * (f.x1 - f.x0), ys = v => f.y0 - v / dg[2000] * (f.y0 - f.y1); axes(svg, f, [0, 500, 1000, 1500, 2000], [[0, '0'], [20, '20'], [dg[2000], String(dg[2000])]], xs, ys);
        let d = ''; for (let n = 1; n <= 2000; n += 5) d += (n > 1 ? 'L' : 'M') + xs(n).toFixed(1) + ' ' + ys(dg[n]).toFixed(1); const p = S('path', { d, fill: 'none', stroke: MAIN, 'stroke-width': 3 }, svg), k = S('circle', { class: 'beat', r: 7, fill: MAIN, stroke: '#fff', 'stroke-width': 2 }, svg); whenSeen(svg, () => drawIn(p));
        const sl = $('#onN'), v = $('#onV'); let raf = 0;
        const upd = () => { const n = +sl.value, s = PB[n].toLocaleString('en-US'); $('#onNv').textContent = n; $('#onD').textContent = dg[n]; move(k, { cx: xs(n), cy: ys(dg[n]) }); cancelAnimationFrame(raf); if (CQ.RM) { v.textContent = `p(${n}) = ${s}`; return; } let i = 0; (function f() { i += 3; v.textContent = `p(${n}) = ` + s.replace(/\d/g, (c, j) => (j < i ? c : '0123456789'[Math.random() * 10 | 0])); if (i < s.length) raf = requestAnimationFrame(f); })(); }; sl.oninput = upd; upd();
      } }
  ];

  const bar = $('#moments'), ex = $('#exhibit');
  MINDS.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.id = 'tab-' + m.id; b.dataset.id = m.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'exhibit'); b.innerHTML = `<b>${m.yr}</b>${m.name}`; b.onclick = () => go(m.id); bar.append(b); });
  bar.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const i = (MINDS.findIndex(m => m.id === e.target.dataset.id) + s + MINDS.length) % MINDS.length; go(MINDS[i].id); bar.children[i].focus(); });
  let open = '';
  function openMind(id) {
    const m = MINDS.find(x => x.id === id) || MINDS[0]; if (m.id === open) return; open = m.id;
    $$('button', bar).forEach(b => { const on = b.dataset.id === open; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.clientWidth / 2, behavior: CQ.RM ? 'auto' : 'smooth' }); });
    ex.setAttribute('aria-labelledby', 'tab-' + open);
    html(ex, `<div class="exhibit"><article class="plate"><div class="who">${m.who.map(w => `<a href="#minds/${w}" aria-label="Biography of ${CQ.PEOPLE[w].name}">${CQ.pic(w, 'face')}</a>`).join('')}<h2>${m.idea}</h2></div><p>${m.plain}</p><div class="formal f-${m.id}">${m.formal}</div><ul class="remember">${m.remember.map(r => `<li>${r}</li>`).join('')}</ul></article><div class="lab"><p class="hint"><b>Try it.</b> ${m.lab}</p><div class="lab-body" id="labBody"></div></div></div>`);
    m.init($('#labBody'));
  }
  /* the address follows the open discovery, so it can be shared and the back button works */
  const go = id => { location.hash = '#ideas/' + id; };
  CQ.shown.ideas = item => openMind(item || open || 'leibniz');
  CQ.MINDS = MINDS;
})();
