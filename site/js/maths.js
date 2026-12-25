/* Coin Quest: the mathematics. Pure functions, no page access, tested in tests/maths.test.mjs. */
(function () {
  'use strict';
  const sum = a => a.reduce((x, y) => x + y, 0);
  const desc = a => [...a].sort((x, y) => y - x);
  function countWays(coins, T) { const w = Array(T + 1).fill(0); w[0] = 1; for (const d of coins) for (let t = d; t <= T; t++) w[t] += w[t - d]; return w; }
  function minCoins(coins, T) {
    const m = Array(T + 1).fill(Infinity), from = Array(T + 1).fill(-1); m[0] = 0;
    for (let t = 1; t <= T; t++) for (const d of coins) if (d <= t && m[t - d] + 1 < m[t]) { m[t] = m[t - d] + 1; from[t] = d; }
    if (m[T] === Infinity) return null;
    const p = []; for (let t = T; t > 0; t -= from[t]) p.push(from[t]);
    return desc(p);
  }
  function greedy(coins, T) {
    const c = desc(coins), path = []; let r = T;
    while (r > 0) { const d = c.find(x => x <= r); if (!d) return { path, stuck: true, left: r }; path.push(d); r -= d; }
    return { path, stuck: false, left: 0 };
  }
  /* every way, fewest coins first; the caller limits T so the list stays small */
  function allWays(coins, T, limit = 400) {
    const c = desc(coins), out = [];
    (function go(i, r, cur) {
      if (out.length >= limit) return;
      if (r === 0) { out.push(cur); return; }
      if (i >= c.length) return;
      for (let k = Math.floor(r / c[i]); k >= 0; k--) go(i + 1, r - k * c[i], cur.concat(Array(k).fill(c[i])));
    })(0, T, []);
    return out.sort((a, b) => a.length - b.length);
  }
  function partitions(n, max = n) { if (n === 0) return [[]]; const out = []; for (let k = Math.min(n, max); k >= 1; k--) for (const r of partitions(n - k, k)) out.push([k, ...r]); return out; }
  /* exact p(0..N) by Euler's pentagonal recurrence */
  function partsBig(N) {
    const p = [1n];
    for (let n = 1; n <= N; n++) {
      let s = 0n;
      for (let k = 1; ; k++) {
        const g1 = k * (3 * k - 1) / 2, g2 = k * (3 * k + 1) / 2; if (g1 > n) break;
        const sg = k % 2 ? 1n : -1n; s += sg * p[n - g1]; if (g2 <= n) s += sg * p[n - g2];
      }
      p.push(s);
    }
    return p;
  }
  const conjugate = p => Array.from({ length: p[0] || 0 }, (_, i) => p.filter(x => x > i).length);

  /* ways to pay each amount 0..n from the coins in the purse, identical coins counted once */
  function pays(coins, n) {
    let w = Array(n + 1).fill(0); w[0] = 1; const c = new Map(); coins.forEach(d => c.set(d, (c.get(d) || 0) + 1));
    c.forEach((k, d) => { w = w.map((_, t) => { let s = 0; for (let j = 0; j <= k && j * d <= t; j++) s += w[t - j * d]; return s; }); });
    return w;
  }
  const perfect = (p, n) => sum(p) === n && pays(p, n).slice(1).every(v => v === 1);
  /* every perfect purse of n, from the ordered factorisations of n + 1 */
  function solutions(n) {
    const out = []; (function go(m, unit, cur) { if (m === 1) { out.push(desc(cur)); return; } for (let f = 2; f <= m; f++) if (m % f === 0) go(m / f, unit * f, cur.concat(Array(f - 1).fill(unit))); })(n + 1, 1, []);
    return out.sort((a, b) => a.length - b.length);
  }

  /* a visitor's own puzzle: what is allowed, and the only link format that is accepted */
  const LIMIT = 400;
  function checkPuzzle(coins, T) {
    if (coins.length < 2 || coins.length > 5) return { msg: 'Enter two to five different coins.' };
    if (coins.some(d => !Number.isInteger(d) || d < 1 || d > 50)) return { msg: 'Each coin must be a whole number from 1 to 50.' };
    if (!Number.isInteger(T) || T < 2 || T > 100) return { msg: 'The target must be a whole number from 2 to 100.' };
    if (Math.max(...coins) > T) return { msg: 'The target must be at least as large as the largest coin.' };
    const n = countWays(coins, T)[T];
    if (!n) return { msg: `No combination of these coins makes ${T}.` };
    if (n > LIMIT) return { msg: `This puzzle has ${n.toLocaleString('en-US')} ways. The limit is ${LIMIT}, so that every way can be shown. Choose larger coins or a smaller target.` };
    return { ok: true, n, msg: `This puzzle has ${n} ${n === 1 ? 'way' : 'ways'}. The fewest coins possible: ${minCoins(coins, T).length}.` };
  }
  function puzzleFromHash(h) {
    if (!h.startsWith('#p=') || h.length > 21) return null;
    const m = /^#p=([1-9]\d?(?:\.[1-9]\d?){1,4})-([1-9]\d{0,2})$/.exec(h); if (!m) return null;
    const coins = m[1].split('.').map(Number), T = +m[2];
    if (coins.some((d, i) => i && d <= coins[i - 1])) return null;
    return checkPuzzle(coins, T).ok ? { coins, T } : null;
  }

  window.CQ = { sum, desc, countWays, minCoins, greedy, allWays, partitions, partsBig, conjugate, pays, perfect, solutions, checkPuzzle, puzzleFromHash };
})();
