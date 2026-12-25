/* Coin Quest: a visitor's own puzzle, and the link that carries it.
   A link holds numbers only. It is checked strictly and never printed back on the page. */
(function () {
  'use strict';
  const { $, checkPuzzle: check, puzzleFromHash: fromHash, toast } = CQ;
  const info = $('#ownInfo'), link = $('#ownLink');

  const make = (coins, T) => ({ id: 'own', own: true, kind: 'plain', title: 'Your own puzzle', goal: `Make ${T}`, story: `Use the coins ${coins.slice(0, -1).join(', ')} and ${coins[coins.length - 1]} to fill the tray exactly.`, coins, T, unit: '', done: 'Complete' });

  function form() {
    const parts = $('#ownCoins').value.trim().split(/[\s,;]+/).filter(Boolean), nums = parts.map(p => (/^\d{1,3}$/.test(p) ? +p : NaN)), t = $('#ownT').value.trim();
    return { coins: [...new Set(nums)].sort((a, b) => a - b), T: /^\d{1,3}$/.test(t) ? +t : NaN };
  }
  function preview() { const f = form(), r = check(f.coins, f.T); info.textContent = r.msg; $('#ownPlay').disabled = $('#ownCopy').disabled = !r.ok; link.hidden = true; return r.ok ? f : null; }
  $('#ownCoins').oninput = $('#ownT').oninput = preview;
  $('#ownForm').addEventListener('submit', e => { e.preventDefault(); const f = preview(); if (!f) return; CQ.loadLevel(make(f.coins, f.T)); $('#goal').scrollIntoView({ block: 'center' }); });
  $('#ownCopy').onclick = async () => {
    const f = preview(); if (!f) return; const url = `${location.href.split('#')[0]}#p=${f.coins.join('.')}-${f.T}`;
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { link.value = url; link.hidden = false; link.focus(); link.select(); info.textContent = 'Copy the link below.'; }
  };

  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-id="own" aria-label="Make your own puzzle"><span class="n">+</span><span class="t">Your own puzzle</span></button>`;
  li.firstChild.onclick = () => { const p = $('#own'); p.hidden = !p.hidden; if (!p.hidden) { preview(); $('#ownCoins').focus({ preventScroll: true }); } };
  $('#levels').append(li);

  CQ.openHash = first => {
    if (!location.hash.startsWith('#p=')) return false;
    const p = fromHash(location.hash);
    if (!p) { CQ.loadLevel(CQ.LEVELS[0]); toast('This puzzle link is not valid, so the first level has been opened.'); return true; }
    $('#ownCoins').value = p.coins.join(', '); $('#ownT').value = p.T; CQ.loadLevel(make(p.coins, p.T)); preview(); if (first) $('#own').hidden = true; return true;
  };
  addEventListener('hashchange', () => CQ.openHash(false));
})();
