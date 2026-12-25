/* Coin Quest: the gallery of mathematicians and their biographies. */
(function () {
  'use strict';
  const { $, $$, html, icon } = CQ, P = CQ.PEOPLE;
  const ORDER = [['leibniz', 1674], ['jbernoulli', 1699], ['euler', 1748], ['macmahon', 1918], ['hardy', 1918], ['ramanujan', 1919], ['bellman', 1952], ['polya', 1956], ['kozen', 1994], ['zaks', 1994], ['ono', 2011]];
  CQ.pic = (id, now) => { const p = P[id]; return p.img ? `<span class="pic"><img src="img/people/${id}.webp" width="600" height="750" alt=""${now ? '' : ' loading="lazy"'}></span>` : `<span class="pic"><span class="mg" aria-hidden="true">${p.mono}</span></span>`; };
  ORDER.forEach(([id, y]) => { const li = document.createElement('li'); li.innerHTML = `<button type="button">${CQ.pic(id)}<span class="y">${y}</span><span class="nm">${P[id].name}</span></button>`; li.firstChild.setAttribute('aria-label', `${P[id].name}, ${y}. Read the biography`); li.firstChild.onclick = e => open(id, e.currentTarget); $('#gallery').append(li); });

  const dlg = $('#bio'), box = $('#bioIn');
  function fill(id) {
    const p = P[id], i = ORDER.findIndex(o => o[0] === id), at = k => ORDER[(i + k + ORDER.length) % ORDER.length][0];
    html(box, `<div class="bio-pic">${CQ.pic(id, true)}</div><div class="bio-txt"><h2 id="bioName" tabindex="-1">${p.name}</h2><p class="bio-life">${p.life}</p>${p.bio.map(t => `<p>${t}</p>`).join('')}<h3>In the story of partitions</h3><p>${p.part}</p>
      <p class="bio-src">Sources: ${p.src.map(s => `<a href="${s[1]}" target="_blank" rel="noopener noreferrer">${s[0]}</a>`).join(', ')}.</p>
      <div class="bio-act"><button class="btn dark" type="button" id="bioLab">See the working model${icon('arrow')}</button><button class="btn" type="button" id="bioPrev">${icon('back')}Previous</button><button class="btn" type="button" id="bioNext">Next${icon('arrow')}</button></div></div>
      <button class="bio-x" type="button" id="bioX" aria-label="Close biography">${icon('close')}</button>`);
    $('#bioX').onclick = () => dlg.close(); $('#bioPrev').onclick = () => { fill(at(-1)); $('#bioPrev').focus({ preventScroll: true }); }; $('#bioNext').onclick = () => { fill(at(1)); $('#bioNext').focus({ preventScroll: true }); };
    $('#bioLab').onclick = () => { dlg.close(); CQ.openMind(p.lab, true); };
    dlg.scrollTop = 0;
  }
  /* Safari does not focus a pressed button. Focusing it first lets the browser return there when the dialog closes. */
  function open(id, by) { if (by) by.focus({ preventScroll: true }); fill(id); dlg.showModal(); $('#bioName').focus({ preventScroll: true }); }
  CQ.openBio = open;
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  const W = 'https://commons.wikimedia.org/wiki/File:';
  const CREDIT = [
    ['Leibniz', 'Christoph Bernhard Francke', 'Christoph_Bernhard_Francke_-_Bildnis_des_Philosophen_Leibniz_(ca._1695).jpg', 'public domain'], ['Bernoulli', 'Johann Rudolf Huber', 'Johann_Bernoulli2.jpg', 'public domain'],
    ['Euler', 'Jakob Emanuel Handmann', 'Leonhard_Euler_2.jpg', 'public domain'], ['MacMahon', 'photographer unknown', 'Percy_MacMahon.jpg', 'public domain'], ['Hardy', 'photographer unknown', 'Godfrey_Harold_Hardy_1.jpg', 'public domain'],
    ['Ramanujan', 'passport photograph', 'Srinivasa_Ramanujan_-_OPC_-_2_(cleaned).jpg', 'public domain'], ['Pólya', 'Thane Plambeck', 'George_P%C3%B3lya_ca_1973.jpg', 'CC BY 2.0'], ['Ono', 'AllenS', 'Ken_Ono_Washington_2009.jpg', 'public domain']
  ];
  $('#portraitCredits').innerHTML = 'Redrawn as engravings from photographs and paintings on Wikimedia Commons: ' + CREDIT.map(([n, by, f, lic]) => `<a href="${W + f}" target="_blank" rel="noopener noreferrer">${n}</a> (${by}, ${lic === 'CC BY 2.0' ? '<a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>' : lic})`).join('; ') + '. The portrait of Dr. Nasser is used with his permission.';
})();
