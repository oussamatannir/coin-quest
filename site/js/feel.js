/* Coin Quest: how the page responds. The gold cue that shows what to press next, the coins circling a portrait, sparks and the motion switch. */
(function () {
  'use strict';
  const { $, $$, store, EASE } = CQ, root = document.documentElement;

  /* ---------- sparks ---------- */
  CQ.burst = (el, n = 8) => {
    if (CQ.RM || !el) return; const r = el.getBoundingClientRect(); if (!r.width) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2, reach = Math.min(120, 34 + r.width / 2);
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), a = i / n * 2 * Math.PI + Math.random() * .5, d = reach * (.7 + Math.random() * .5); b.className = 'spark';
      b.style.left = x + 'px'; b.style.top = y + 'px'; document.body.append(b);
      b.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: EASE }).onfinish = () => b.remove();
    }
  };

  /* ---------- three small coins circle every portrait; their numbers belong to that person ---------- */
  CQ.sats = id => CQ.ORBIT[id].map(t => `<span class="sat" aria-hidden="true"><b>${t}</b></span>`).join('');
  CQ.orbit = (box, id, loud) => {
    $$('.sat', box).forEach(e => e.remove()); box.insertAdjacentHTML('beforeend', CQ.sats(id));
    if (!loud || CQ.RM) return;
    box.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.05)', offset: .5 }, { transform: 'none' }], { duration: 480, easing: EASE }); CQ.burst(box, 12); CQ.look(box);
  };

  /* ---------- the cue: exactly one thing glows, and it is the next thing to press ---------- */
  const fwd = $('#fwd'), used = new Set(), phone = matchMedia('(max-width: 760px)');
  let at = '', now = null;
  const place = () => (at === 'ideas' ? location.hash : at);
  const FIRST = {
    start: () => (phone.matches ? null : $('#cGo')),
    play: () => (!$('#result').hidden ? ($('#next').hidden ? $('#toRivals') : $('#next')) : $('#coins')),
    rivals: () => ($('#report').hidden ? $('#race') : null),
    purse: () => (used.has('purse') ? null : $('#pCoins')),
    table: () => (used.has('table') ? null : $('#dpGo')),
    turn: () => (used.has('turn') ? null : $('#tGo')),
    ideas: () => (used.has(place()) ? null : $('#labBody .btn.main'))
  };
  $('#dpGo').addEventListener('click', () => CQ.look($('#dpWrap')));
  function cue() {
    const next = (FIRST[at] && FIRST[at]()) || fwd; if (next === now && next.classList.contains('cue')) return;
    if (now) now.classList.remove('cue'); now = next; now.classList.add('cue');
  }
  /* on a phone the result of a press can lie below the screen, so it is brought into view */
  CQ.look = el => { if (phone.matches && el.getClientRects().length) el.scrollIntoView({ block: 'nearest', behavior: CQ.RM ? 'auto' : 'smooth' }); };
  CQ.cue = id => { at = id; cue(); };
  document.addEventListener('click', e => { if (now && now !== fwd && now.contains(e.target)) used.add(place()); setTimeout(cue, 0); });
  document.addEventListener('keydown', () => setTimeout(cue, 0));
  phone.addEventListener('change', cue);
  new MutationObserver(cue).observe($('#report'), { attributes: true, attributeFilter: ['hidden'] });

  /* ---------- cards lean a little towards the pointer ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $('#tiles').addEventListener('pointermove', e => {
    const t = e.target.closest('.tile'); if (!t || CQ.RM) return; const r = t.getBoundingClientRect(), wide = r.width > 300 ? 2 : 9;
    t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * wide + 'deg'); t.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 9 + 'deg');
  });

  /* ---------- movement that never stops needs a switch; the system setting decides until it is used ---------- */
  const sw = $('#motion');
  const label = () => { sw.lastChild.textContent = CQ.RM ? 'Play motion' : 'Pause motion'; $('use', sw).setAttribute('href', CQ.RM ? '#i-play' : '#i-pause'); };
  sw.onclick = () => { const still = !CQ.RM; store.set('motion', still ? 'off' : 'on'); root.classList.toggle('still', still); label(); };
  label();
})();
