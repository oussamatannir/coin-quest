/* Coin Quest: one section at a time. The address names the section: #play, #minds/euler, or #p=1.3.4-6 for a puzzle link. */
(function () {
  'use strict';
  const { $, $$ } = CQ, title = document.title;
  const SEC = $$('main > section').map(el => ({ id: el.id, name: el.dataset.name, el }));
  const nav = $('#menu'), btn = $('#menuBtn'), links = $$('a', nav), back = $('#back'), fwd = $('#fwd');
  const shut = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  let cur = -1;

  function route(first) {
    const raw = location.hash.slice(1), puzzle = raw.startsWith('p='), [id, item] = puzzle ? ['play'] : raw.split('/');
    let i = SEC.findIndex(s => s.id === id); if (i < 0) { if (cur >= 0) return; i = 0; }
    const moved = i !== cur, s = SEC[i]; cur = i; shut();
    if (moved) {
      SEC.forEach(x => { x.el.hidden = x !== s; });
      links.forEach(a => { if (a.hash === '#' + s.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const p = SEC[i - 1], n = SEC[i + 1]; back.hidden = !p; if (p) back.href = '#' + p.id; back.setAttribute('aria-label', p ? `Back to ${p.name}` : 'Back');
      fwd.href = '#' + (n || SEC[0]).id; fwd.firstElementChild.textContent = n ? `Next: ${n.name}` : 'Back to the start';
      $('#where').textContent = `${i + 1} of ${SEC.length}`; document.title = i ? `${s.name}: Coin Quest` : title;
    }
    if (puzzle) CQ.openHash();
    if (CQ.shown[s.id]) CQ.shown[s.id](item);
    CQ.cue(s.id);
    if (moved) { $('.steps').style.setProperty('--p', (i + 1) / SEC.length); scrollTo(0, 0); if (!first) $('h1', s.el).focus({ preventScroll: true }); }
  }
  btn.onclick = () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); if (o) links[0].focus({ preventScroll: true }); };
  nav.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); btn.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.bar')) shut(); });
  history.scrollRestoration = 'manual';
  CQ.start(); route(true); addEventListener('hashchange', () => route(false));
})();
