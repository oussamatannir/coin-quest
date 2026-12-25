// Run with: node --test tests/
// Expected values come from the literature or from an independent brute-force count written here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const box = {}; box.window = box;
const load = f => vm.runInNewContext(fs.readFileSync(new URL(`../site/js/${f}`, import.meta.url), 'utf8'), box);
load('maths.js'); load('data.js');
const Q = box.window.CQ, plain = v => JSON.parse(JSON.stringify(v));
const eq = (a, b, m) => assert.deepEqual(plain(a), b, m);

// independent count: every multiset by plain recursion
const brute = (c, T, i = 0) => (T === 0 ? 1 : i === c.length || T < 0 ? 0 : brute(c, T - c[i], i) + brute(c, T, i + 1));

test('levels: ways, fewest and greedy', () => {
  const want = { vend: [31, 3, 3], trap: [4, 2, 3], ware: [4, 2, 2], stamp: [4, 2, 5], cloud: [6, 3, 3], event: [6, 4, null], batch: [6, 3, 3], dollar: [292, 2, 2] };
  for (const l of Q.LEVELS) {
    const [ways, few, greedy] = want[l.id], all = Q.allWays(l.coins, l.T), g = Q.greedy(l.coins, l.T);
    assert.equal(Q.countWays(l.coins, l.T)[l.T], ways, l.id); assert.equal(brute(l.coins, l.T), ways, l.id); assert.equal(all.length, ways, l.id);
    assert.equal(new Set(all.map(String)).size, ways); assert.ok(all.every(w => Q.sum(w) === l.T)); assert.equal(all[0].length, few, l.id);
    assert.equal(Q.minCoins(l.coins, l.T).length, few, l.id); assert.equal(g.stuck ? null : g.path.length, greedy, l.id);
  }
});
test('Pólya: 1, 21, 121, 242, 292 as each coin joins', () => {
  const c = [1, 5, 10, 25, 50]; eq(c.map((_, i) => Q.countWays(c.slice(0, i + 1), 100)[100]), [1, 21, 121, 242, 292]);
});
test('p(n): Leibniz, MacMahon, Ramanujan', () => {
  const p = Q.partsBig(1000); eq([3, 4, 5, 6, 8].map(n => Number(p[n])), [3, 5, 7, 11, 22]);
  assert.equal(p[100], 190569292n); assert.equal(p[200], 3972999029388n); assert.equal(String(p[1000]).length, 32);
  for (let n = 1; n <= 18; n++) assert.equal(BigInt(Q.partitions(n).length), p[n]);
  for (const [m, r] of [[5, 4], [7, 5], [11, 6]]) for (let n = r; n <= 1000; n += m) assert.equal(p[n] % BigInt(m), 0n);
});
test('Naudé: 50 as a sum of 7 different numbers, 522 ways', () => {
  let n = 0; (function g(left, k, min) { if (!k) { n += left === 0; return; } for (let a = min; a * k <= left; a++) g(left - a, k - 1, a + 1); })(50, 7, 1); assert.equal(n, 522);
});
test('conjugation pairs the two families', () => {
  eq(Q.conjugate([4, 2, 1]), [3, 2, 1, 1]); eq(Q.conjugate([4, 3, 1, 1]), [4, 2, 2, 1]); eq(Q.conjugate([3, 2, 1]), [3, 2, 1]);
  for (let n = 4; n <= 8; n++) for (let m = 1; m <= n; m++) {
    const all = Q.partitions(n), A = all.filter(p => p.length <= m), B = all.filter(p => p[0] <= m);
    eq(A.map(p => String(Q.conjugate(p))).sort(), plain(B.map(String)).sort()); A.forEach(p => eq(Q.conjugate(Q.conjugate(p)), plain(p)));
  }
});
test('perfect purses', () => {
  for (const [n, k] of [[5, 3], [7, 4], [11, 8], [15, 8]]) {
    const s = Q.solutions(n), every = Q.partitions(n).filter(p => Q.perfect(p, n)); assert.equal(s.length, k); eq(s.map(String).sort(), plain(every.map(String)).sort());
  }
  eq(Q.pays([3, 2, 1, 1], 7).slice(1), [1, 2, 2, 2, 2, 1, 1]); assert.equal(Q.pays([4, 2, 2, 2, 1], 11)[4], 2);
});
test('own puzzles: limits', () => {
  assert.equal(Q.checkPuzzle([1, 5, 10, 25], 40).n, 31); assert.equal(Q.checkPuzzle([4, 7], 18).n, 1);
  for (const [c, T] of [[[4, 7], 17], [[1, 2, 3, 4, 5], 40], [[5], 10], [[1, 60], 90], [[1, 2], 101], [[1, NaN], 5], [[5, 9], 6]]) assert.ok(!Q.checkPuzzle(c, T).ok, String(c));
});
test('own puzzles: only one link format is accepted', () => {
  eq(Q.puzzleFromHash('#p=1.5.10.25-40'), { coins: [1, 5, 10, 25], T: 40 });
  for (const h of ['#p=5.1-6', '#p=5.5-10', '#p=1.5-040', '#p=<img>-4', '#p=1.5-40<b>', '#p=1-5', '#p=1.2.3.4.5.6-9', '#p=1.51-60', '#p=1.5-101', '#p=1.2.3.4.5-40', '#p=%31.5-40', '#play', '']) assert.equal(Q.puzzleFromHash(h), null, h);
});
test('greedy is optimal for US coins and fails first at 6 for 1, 3, 4', () => {
  const first = c => { for (let t = 1; t < 200; t++) { const g = Q.greedy(c, t); if (g.stuck || g.path.length > Q.minCoins(c, t).length) return t; } return null; };
  assert.equal(first([1, 5, 10, 25, 50]), null); assert.equal(first([1, 3, 4]), 6); assert.equal(first([1, 7, 10]), 14);
});
