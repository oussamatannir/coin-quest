/* Coin Quest: the mathematicians. The list stays in view and one biography is open. */
(function () {
  'use strict';
  const { $, $$, html, icon } = CQ, P = CQ.PEOPLE, list = $('#gallery'), box = $('#person');
  const ORDER = [['leibniz', 1674], ['jbernoulli', 1699], ['euler', 1748], ['macmahon', 1918], ['hardy', 1918], ['ramanujan', 1919], ['bellman', 1952], ['polya', 1956], ['kozen', 1994], ['zaks', 1994], ['ono', 2011]];
  const SHORT = { leibniz: 'Gottfried W. Leibniz', macmahon: 'Percy A. MacMahon', hardy: 'G. H. Hardy' };
  /* no free portrait exists for three of them, so their initials are shown and no likeness is invented */
  CQ.pic = (id, kind) => { const p = P[id], face = kind === 'face'; return p.img ? `<img class="${face ? 'ph' : 'big'}" src="img/people/${id}${face ? '-face' : ''}.webp"${face ? ' width="320" height="320"' : ''} alt="${face ? '' : `Portrait of ${p.name}`}">` : `<span class="${face ? 'ph' : 'big'} mg" aria-hidden="true">${p.mono}</span>`; };
  ORDER.forEach(([id, y]) => { const li = document.createElement('li'); li.innerHTML = `<a href="#minds/${id}">${CQ.pic(id, 'face')}<span>${SHORT[id] || P[id].name}</span><small>${y}</small></a>`; list.append(li); });
  let open = 'leibniz';
  function show(id) {
    if (!ORDER.some(o => o[0] === id)) id = 'leibniz'; open = id;
    const p = P[id], i = ORDER.findIndex(o => o[0] === id), at = k => ORDER[(i + k + ORDER.length) % ORDER.length][0], lab = CQ.MINDS.find(m => m.id === p.lab);
    $$('a', list).forEach((a, k) => { if (k === i) { a.setAttribute('aria-current', 'true'); const u = list, li = a.parentElement; if (u.scrollWidth > u.clientWidth) u.scrollLeft = li.offsetLeft - u.clientWidth / 2 + li.clientWidth / 2; } else a.removeAttribute('aria-current'); });
    html(box, `<div class="p-pic frame">${CQ.pic(id)}${CQ.sats(id)}</div><div class="p-txt"><h2>${p.name}</h2><p class="p-life">${p.life}</p>${p.bio.map(t => `<p>${t}</p>`).join('')}<h3>In the story of partitions</h3><p>${p.part}</p>
      <div class="p-end"><p class="p-src">Sources: ${p.src.map(s => `<a href="${s[1]}" target="_blank" rel="noopener noreferrer">${s[0]}</a>`).join(', ')}.</p><a class="btn" href="#ideas/${p.lab}">Try the discovery of ${lab.yr}${icon('arrow')}</a></div></div>
      <nav class="turner" aria-label="Previous and next mathematician"><a href="#minds/${at(-1)}" id="pPrev">${icon('back')}<span><small>Previous</small>${P[at(-1)].name}</span></a><span class="n">${i + 1} of ${ORDER.length}</span><a href="#minds/${at(1)}" id="pNext"><span><small>Next</small>${P[at(1)].name}</span>${icon('arrow')}</a></nav>`);
  }
  CQ.shown.minds = item => show(item || open);

  const W = 'https://commons.wikimedia.org/wiki/File:';
  const CREDIT = [
    ['Leibniz', 'Christoph Bernhard Francke', 'Christoph_Bernhard_Francke_-_Bildnis_des_Philosophen_Leibniz_(ca._1695).jpg', 'public domain'], ['Bernoulli', 'Johann Rudolf Huber', 'Johann_Bernoulli2.jpg', 'public domain'],
    ['Euler', 'Jakob Emanuel Handmann', 'Leonhard_Euler_2.jpg', 'public domain'], ['MacMahon', 'photographer unknown', 'Percy_MacMahon.jpg', 'public domain'], ['Hardy', 'photographer unknown', 'Godfrey_Harold_Hardy_1.jpg', 'public domain'],
    ['Ramanujan', 'passport photograph', 'Srinivasa_Ramanujan_-_OPC_-_2_(cleaned).jpg', 'public domain'], ['Pólya', 'Thane Plambeck', 'George_P%C3%B3lya_ca_1973.jpg', 'CC BY 2.0'], ['Ono', 'AllenS', 'Ken_Ono_Washington_2009.jpg', 'public domain']
  ];
  $('#portraitCredits').innerHTML = 'From Wikimedia Commons, cropped and toned: ' + CREDIT.map(([n, by, f, lic]) => `<a href="${W + f}" target="_blank" rel="noopener noreferrer">${n}</a> (${by}, ${lic === 'CC BY 2.0' ? '<a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>' : lic})`).join('; ') + '. The portrait of Dr. Nasser is used with his permission.';
})();
