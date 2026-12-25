/* Coin Quest: the game, the wall of ways and the race against the rivals. */
(function () {
  'use strict';
  const { $, $$, EASE, html, icon, fmt, sleep, plural, toast, store, sum, desc, countWays, minCoins, greedy, allWays, color, onDark, tone, rod, waysText, shortText, countUp } = CQ;
  const stage = $('#stage'), tray = $('#tray'), track = $('#track'), rule = $('#rule'), prop = $('#prop'), runner = $('.runner', track), bubble = $('.bubble', track);
  const key = w => desc(w).join(',');

  let L, path = [], done = false, hints = 0, best = 0, ways = [], index = new Map(), found = new Set(), revealed = new Set(), lastWin = null, guide = CQ.GUIDES[0];

  /* ---------- saved progress: only values the game itself could have produced are accepted ---------- */
  const book = {};
  (function load() {
    const raw = store.get('levels'); if (!raw || typeof raw !== 'object') return;
    CQ.LEVELS.forEach(l => {
      const r = Object.prototype.hasOwnProperty.call(raw, l.id) ? raw[l.id] : null; if (!r || typeof r !== 'object') return;
      const ok = new Set(allWays(l.coins, l.T).map(key));
      const list = Array.isArray(r.ways) ? [...new Set(r.ways.filter(w => typeof w === 'string' && ok.has(w)))] : [];
      const stars = Number.isInteger(r.stars) && r.stars >= 0 && r.stars <= 3 ? r.stars : 0;
      if (list.length) book[l.id] = { stars: Math.max(1, stars), ways: list };
    });
  })();
  const save = () => store.set('levels', book);

  /* ---------- small builders ---------- */
  const noun = n => { const w = CQ.NOUN[L.kind]; return n === 1 ? w : w + 's'; };
  const count = n => `${n} ${noun(n)}`;
  const pct = v => v / L.T * 100;
  const gfTerm = d => `<mfrac><mn>1</mn><mrow><mn>1</mn><mo>−</mo>${d > 1 ? `<msup><mi>x</mi><mn>${d}</mn></msup>` : '<mi>x</mi>'}</mrow></mfrac>`;

  function drawRule() {
    const step = L.T <= 20 ? 1 : L.T <= 50 ? 5 : 10, narrow = tray.clientWidth < 500, lab = narrow && L.T > 50 ? 20 : narrow && L.T > 12 && step === 1 ? 2 : step;
    let h = '';
    for (let v = 0; v <= L.T; v++) {
      const major = v % step === 0 || v === L.T;
      h += `<i class="${major ? 'm' : ''}" data-s="left:calc(${pct(v)}% - ${v === L.T ? 1.5 : 0}px)"></i>`;
      if (v === L.T || (v % lab === 0 && L.T - v >= lab * .7)) h += `<span data-s="left:${pct(v)}%">${v}</span>`;
    }
    html(rule, h);
  }
  function props() {
    stage.className = 'stage ' + L.kind; stage.dataset.lv = L.id; CQ.scene(L); $$('.wheel', tray).forEach(w => w.remove());
    prop.innerHTML = L.kind === 'box'
      ? '<div class="cab"><i class="puff"></i><i class="puff"></i><i class="puff"></i><svg viewBox="0 0 104 124" preserveAspectRatio="none"><path d="M0 14h52c8 0 13 4 17 11l14 31h12c5 0 9 4 9 9v51H0z" fill="#C84E36"/><path d="M0 14h52c8 0 13 4 17 11l1 3H0z" fill="#fff" opacity=".18"/><path d="M14 28h36c5 0 8 2 10 6l10 22H14z" fill="#E9EFF8" stroke="#14213A" stroke-width="3"/><path d="M96 74h8v14h-8z" fill="#D5E0F0"/><path d="M0 104h104v12H0z" fill="#14213A" opacity=".45"/><path d="M22 72h16" stroke="#14213A" stroke-width="4" stroke-linecap="round"/></svg></div>'
      : L.kind === 'pill'
        ? '<div class="cup"><svg viewBox="0 0 78 124"><defs><clipPath id="cupClip"><path d="M8 8h62l-7 108a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5z"/></clipPath></defs><path d="M8 8h62l-7 108a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5z" fill="#fff" opacity=".6"/><g clip-path="url(#cupClip)"><g class="liq"><path class="wave" d="M-78 14q19.5-9 39 0t39 0 39 0 39 0 39 0 39 0v112H-78z" fill="#1B7F72"/><circle class="fizz" cx="28" cy="100" r="4"/><circle class="fizz" cx="46" cy="108" r="3"/><circle class="fizz" cx="38" cy="96" r="2.5"/></g></g><path d="M8 8h62l-7 108a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5zM4 8h70M14 40h14M16 66h14M17 92h14" fill="none" stroke="#14213A" stroke-width="2.5" stroke-linecap="round"/></svg></div>'
        : '';
    if (L.kind === 'box') tray.insertAdjacentHTML('beforeend', '<span class="wheel a"></span><span class="wheel b"></span>'), $('.cab', prop).insertAdjacentHTML('beforeend', '<span class="wheel c"></span>');
  }
  function say(text, ms = 1700) {
    bubble.textContent = text; bubble.classList.add('show');
    const w = track.clientWidth, b = bubble.offsetWidth, at = Math.min(sum(path), L.T) / L.T * w, r = runner.offsetWidth;
    bubble.style.left = (at > b + r ? Math.min(at - r / 2, w - r) - b - 8 : Math.max(at + r / 2, r) + 8) + 'px'; clearTimeout(bubble._t); bubble._t = setTimeout(() => bubble.classList.remove('show'), ms);
  }
  const speak = t => html($('#gSay'), t);

  /* ---------- drawing the tray ---------- */
  function draw(fresh) {
    const s = sum(path), W = tray.clientWidth;
    $$('.rod,.badge', tray).forEach(e => e.remove());
    const first = tray.firstChild;
    path.forEach((d, i) => { const r = rod(L, d, d / L.T * W); r.style.width = pct(d) + '%'; if (fresh && i === path.length - 1) r.classList.add('new'); tray.insertBefore(r, first); });
    tray.setAttribute('aria-label', path.length ? `${waysText(path)}, ${s} of ${L.T} filled` : `Empty tray, 0 of ${L.T} filled`);
    /* one arc per jump */
    let p = 0, h = '';
    if (path.length <= 45) path.forEach(d => { const w = pct(d); h += `<span data-s="left:${pct(p)}%;width:${w}%;height:${Math.min(44, 12 + w * .7)}px;border-color:${color(tone(L, d))}"></span>`; p += d; });
    html($('.arcs', track), h);
    const half = runner.offsetWidth / 2, tw = track.clientWidth; runner.style.left = Math.min(Math.max(s / L.T * tw, half), tw - half) + 'px';
    if (fresh && !CQ.RM) runner.firstElementChild.animate((guide.id !== 'nasser' && HOP[L.kind]) || HOP.coin, { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' });
    const liq = $('.liq', prop); if (liq) liq.style.transform = `translateY(${116 - s / L.T * 104}px)`;
    $('#sPos').textContent = s + L.unit; $('#sJumps').textContent = path.length;
    controls();
  }
  function controls() {
    const left = L.T - sum(path); $$('#coins .rod').forEach((b, i) => b.classList.toggle('no', !done && L.coins[i] > left));
    $('#undo').disabled = !path.length || done; $('#restart').disabled = !path.length;
  }
  const HOP = {
    coin: [{ transform: 'none' }, { transform: 'translateY(-26px)', offset: .45 }, { transform: 'none' }],
    box: [{ transform: 'none' }, { transform: 'translateY(-22px)', offset: .4 }, { transform: 'scale(1.16,.82)', offset: .75 }, { transform: 'none' }],
    stamp: [{ transform: 'none' }, { transform: 'translateY(-22px) rotate(-14deg)', offset: .35 }, { transform: 'rotate(7deg)', offset: .7 }, { transform: 'none' }],
    pill: [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(180deg)' }, { transform: 'rotate(360deg)' }]
  };
  const state = t => { $('#state').textContent = t; };

  /* stop a winning scene that is still running, so the next puzzle starts with its tray in place */
  let turn = 0;
  const settle = () => { turn++; [tray, prop].forEach(e => e.getAnimations().forEach(a => a.cancel())); };

  function add(d) {
    bubble.classList.remove('show');
    if (done) { settle(); path = []; done = false; stage.classList.remove('won-stage'); tray.classList.remove('won'); }
    const s = sum(path);
    if (s + d > L.T) { overshoot(d, s); draw(false); return; }
    path.push(d); draw(true); CQ.burst($('.rod.new', tray), 7);
    if (s + d === L.T) win();
    else state(`${shortText(path)} = ${s + d}. ${L.T - s - d} to go.`);
  }
  function overshoot(d, s) {
    say(`${s + d} overshoots ${L.T}`); state(`${d} is too long. Only ${L.T - s} is left in the tray.`);
    if (CQ.RM) return;
    $$('.over', tray).forEach(e => e.remove());
    const r = rod(L, d, d / L.T * tray.clientWidth); r.classList.add('over'); r.style.width = pct(d) + '%'; r.style.left = pct(s) + '%'; tray.append(r);
    r.animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .2 }, { transform: 'translateX(-5px)', offset: .3 }, { transform: 'translateX(5px)', offset: .4 }, { transform: 'translateX(-3px)', offset: .5 }, { transform: 'none', opacity: 1, offset: .58 }, { transform: 'translateY(190px) rotate(9deg)', opacity: 0 }], { duration: 1050, easing: 'ease-in-out' }).onfinish = () => r.remove();
    $('#coins').animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 260 });
  }
  function undo() { if (done || !path.length) return; path.pop(); draw(false); const s = sum(path); state(path.length ? `${shortText(path)} = ${s}. ${L.T - s} to go.` : `An empty tray. ${L.T}${L.unit} to go.`); }
  function restart() { settle(); path = []; done = false; tray.classList.remove('won'); stage.classList.remove('won-stage'); draw(false); state(`An empty tray. ${L.T}${L.unit} to go.`); }

  /* ---------- winning ---------- */
  function win() {
    done = true; lastWin = [...path]; controls();
    const n = path.length, stars = n === best ? 3 : n <= best + 2 ? 2 : 1, k = key(path), old = found.has(k);
    found.add(k);
    if (!L.own) { const b = book[L.id] || { stars: 0, ways: [] }; b.stars = Math.max(b.stars, stars); if (!b.ways.includes(k)) b.ways.push(k); book[L.id] = b; save(); }
    stage.classList.add('won-stage'); tray.classList.add('won');
    say(stars === 3 ? 'The minimum!' : 'Made it!', 2600);
    state(n === best ? `Exactly ${L.T}${L.unit}, with only ${count(n)}. Nobody can use fewer.` : `Exactly ${L.T}${L.unit}, with ${count(n)}. It can be done with ${best}.${old ? ' You already have this one.' : ''}`);
    speak(stars === 3 ? `Excellent. ${count(n)} is the minimum. Now see how the rivals handle it, or look for another way.` : `You made it. Could you do it in ${best}? Start over and figure it out.`);
    $('#stars').innerHTML = [0, 1, 2].map(i => icon('star').replace('class="i"', `class="i${i < stars ? '' : ' off'}"`)).join('') + `<span class="sr">${stars} of 3 stars</span>`;
    const W = ways.length;
    $('#gf').innerHTML = `<math><mo>[</mo><msup><mi>x</mi><mn>${L.T}</mn></msup><mo>]</mo><mspace width=".35em"/>${L.coins.map(gfTerm).join('<mo>·</mo>')}<mo>=</mo><mn>${W}</mn></math><p>Multiply one factor per ${noun(1)}, then read the coefficient of x<sup>${L.T}</sup>. That is the number of ways: ${W}.</p>`;
    $('#result').hidden = $('#gf').hidden = false; $('#keys').hidden = true; CQ.tab($('#tabGuide'));
    const i = CQ.LEVELS.indexOf(L), nx = $('#next'); nx.hidden = i < 0; if (i >= 0) nx.firstChild.textContent = i === CQ.LEVELS.length - 1 ? 'Back to level 1' : 'Next level';
    levelMarks(); wall(k); CQ.racePending = true;
    if (stars === 3) confetti(); CQ.look($('#result')); CQ.burst($('#stars'), 16);
    if (L.kind !== 'plain' && L.kind !== 'coin') scene(); else badge();
  }
  function badge() { const b = document.createElement('div'); b.className = 'badge'; b.textContent = L.done; tray.append(b); if (L.kind === 'coin' || L.own) setTimeout(() => { if (!CQ.RM && b.isConnected) b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = () => b.remove(); }, 1900); }
  /* each setting ends in its own way: the truck leaves, the envelope is posted */
  async function scene() {
    const mine = turn; badge(); if (CQ.RM) return;
    await sleep(900); if (turn !== mine) return;
    const away = L.kind === 'box' ? [tray, prop] : L.kind === 'stamp' ? [tray] : [];
    const far = innerWidth + 200;
    const frames = L.kind === 'box'
      ? [{ transform: 'none', easing: 'ease-in' }, { transform: 'translateX(-14px)', offset: .12, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translateX(${far}px)`, offset: .55 }, { transform: `translateX(-${far}px)`, offset: .5501, easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: 'none' }]
      : [{ transform: 'none', easing: 'ease-in' }, { transform: 'translateY(6px) rotate(-1deg)', offset: .14 }, { transform: `translate(${far * .7}px,-420px) rotate(14deg) scale(.5)`, opacity: 0, offset: .55 }, { transform: 'translateY(-40px)', opacity: 0, offset: .5501, easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: 'none', opacity: 1 }];
    away.forEach(e => e.animate(frames, { duration: 2300 }));
    await sleep(1300); if (turn === mine) $$('.badge', tray).forEach(b => b.remove());
  }
  function confetti() {
    if (CQ.RM) return;
    for (let i = 0; i < 30; i++) {
      const b = document.createElement('i'), d = i % 8 + 1; b.className = 'bit';
      b.style.cssText = `left:${Math.random() * 100}vw;width:${12 + d * 4}px;background:${i % 3 ? color(d) : '#F4B63F'}`; document.body.append(b);
      b.animate([{ transform: `rotate(${Math.random() * 90}deg)` }, { transform: `translate(${Math.random() * 160 - 80}px,${innerHeight + 80}px) rotate(${Math.random() * 640 - 320}deg)` }], { duration: 1700 + Math.random() * 1500, delay: Math.random() * 350, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'backwards' }).onfinish = () => b.remove();
    }
  }
  CQ.confetti = confetti;

  /* ---------- hints: first the sentence from class, then how many, then which ---------- */
  function hint() {
    if (done) { speak('You already finished this one. Start over for another way, or try the next level.'); return; }
    hints++;
    if (hints === 1) { speak('“You are scientists, figure it out!” Press again if you really need a hint.'); return; }
    const s = sum(path), left = L.T - s, m = minCoins(L.coins, left);
    if (!m) { speak(`From <b>${s}</b> you can never land exactly on <b>${L.T}</b>. No mix of ${L.coins.join(', ')} makes ${left}. Take one back.`); return; }
    if (hints === 2) { speak(`From <b>${s}</b>, the shortest finish needs <b>${m.length}</b> more. Which ones?`); return; }
    speak(`Try <b>${m[0]}</b> next. ${left - m[0] ? `After that, ${left - m[0]} is left.` : 'That finishes it.'}`);
  }

  /* ---------- the wall of ways ---------- */
  const cv = $('#wall'), cx = cv.getContext('2d');
  let geo = null, grow = new Map(), raf = 0;
  function layout() {
    const box = cv.parentElement, W = box.clientWidth, n = ways.length; if (!W) { geo = null; return; }
    const room = Math.max(160, parseFloat(getComputedStyle(box).maxHeight) || 300), cols = n <= 40 ? 1 : n <= 100 ? 2 : 4, gap = cols > 1 ? 8 : 0;
    const rows = Math.ceil(n / cols), pitch = Math.min(26, Math.max(3, Math.floor(room / rows * 2) / 2)), g = pitch > 14 ? 3 : pitch > 6 ? 2 : 1, h = pitch - g, H = rows * pitch, r = Math.min(3, devicePixelRatio || 1);
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); cv.style.height = H + 'px'; cx.setTransform(r, 0, 0, r, 0, 0);
    geo = { W, H, cols, rows, h, g, gap, cw: (W - gap * (cols - 1)) / cols };
  }
  function paintRow(i, t) {
    const { cw, gap, h, g, rows } = geo, x = Math.floor(i / rows) * (cw + gap), y = i % rows * (h + g), w = ways[i], k = w.join(',');
    cx.clearRect(x - 1, y, cw + 2, h + g / 2);
    cx.fillStyle = '#E6EBF3'; cx.fillRect(x, y, cw, h);
    const mine = found.has(k); if (!mine && !revealed.has(k)) return;
    cx.save(); cx.beginPath(); cx.rect(x, y, cw * t, h); cx.clip(); cx.globalAlpha = mine ? 1 : .45;
    let p = x;
    for (const d of w) {
      const rw = d / L.T * cw, c = tone(L, d); cx.fillStyle = color(c); cx.fillRect(p, y, rw, h);
      if (rw > 2.5) { cx.fillStyle = '#fff'; cx.fillRect(p + rw - 1, y, 1, h); }
      if (h >= 20 && rw > 16) { cx.fillStyle = onDark(c) ? '#fff' : '#14213A'; cx.font = '650 13px Franklin, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(d, p + rw / 2, y + h / 2 + 1); }
      p += rw;
    }
    cx.restore();
  }
  function paintWall() { if (!geo) layout(); if (!geo) return; cx.clearRect(0, 0, geo.W, geo.H); ways.forEach((_, i) => paintRow(i, 1)); }
  function animateRows(list, stagger) {
    if (CQ.RM || !geo || $('#paneWays').hidden) { paintWall(); return; }
    const t0 = performance.now(); list.forEach((i, j) => grow.set(i, t0 + j * stagger));
    cancelAnimationFrame(raf);
    (function f(now) {
      if (!geo) { grow.clear(); return; }
      grow.forEach((s, i) => { const k = Math.min(1, Math.max(0, (now - s) / 620)); paintRow(i, 1 - Math.pow(1 - k, 4)); if (k === 1) grow.delete(i); });
      if (grow.size) raf = requestAnimationFrame(f);
    })(t0);
  }
  function wall(newKey) {
    const n = ways.length, f = found.size;
    $('#wallTitle').textContent = f === n ? `All ${plural(n, 'way')} found` : `${f} of ${plural(n, 'way')} found`;
    $('#waysCount').textContent = `${f}/${n}`; $('#showAll').hidden = f + revealed.size >= n;
    cv.setAttribute('aria-label', `Wall with ${n} rows, one for each way to make ${L.T}. ${f} found.`);
    if (newKey) { animateRows([index.get(newKey)], 0); if (f === n && n > 1) toast(`You found every way: ${n} of ${n}`); }
    const list = $('#wallOl'), last = lastWin && key(lastWin); list.textContent = '';
    ways.forEach(w => {
      const k = w.join(','); if (!found.has(k) && !revealed.has(k)) return;
      const li = document.createElement('li'); li.textContent = shortText(w) + ' ';
      if (w.length === best) li.insertAdjacentHTML('beforeend', '<em class="f">fewest</em>');
      if (k === last) li.insertAdjacentHTML('beforeend', '<em>yours</em>'); else if (!found.has(k)) li.append('(shown)');
      list.append(li);
    });
    $('#wallList').hidden = !list.children.length;
  }
  function showAll() {
    const add = []; ways.forEach((w, i) => { const k = w.join(','); if (!found.has(k) && !revealed.has(k)) { revealed.add(k); add.push(i); } });
    animateRows(add, Math.min(60, 2600 / add.length)); wall();
    read(`All ${plural(ways.length, 'way')}. The faded rows were shown to you, so they do not count as found.`);
  }
  const read = t => { $('#wallRead').textContent = t; };
  function pick(e) {
    if (!geo) return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, c = Math.min(geo.cols - 1, Math.floor(x / (geo.cw + geo.gap))), i = c * geo.rows + Math.floor(y / (geo.h + geo.g)), w = ways[i];
    if (!w) return; const k = w.join(',');
    read(found.has(k) || revealed.has(k) ? `${shortText(w)}: ${count(w.length)}${w.length === best ? ', the fewest possible' : ''}${found.has(k) ? '' : ' (shown)'}.` : `This way uses ${count(w.length)}. You have not found it yet.`);
  }
  cv.addEventListener('pointermove', pick); cv.addEventListener('pointerdown', pick);

  /* ---------- levels ---------- */
  function levelMarks() {
    $$('#levels button').forEach(b => {
      const id = b.dataset.id, r = book[id]; if (id === L.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      const st = $('.st', b); if (st) st.innerHTML = r ? [0, 1, 2].map(i => icon('star').replace('class="i"', `class="i${i < r.stars ? '' : ' off'}"`)).join('') + `<span class="sr">, ${r.stars} of 3 stars</span>` : '';
    });
  }
  function fit() {
    const box = $('#coins'), max = Math.max(...L.coins); geo = null;
    const room = Math.min(box.clientWidth, 34 * parseFloat(getComputedStyle(document.documentElement).fontSize)) - 64 * L.coins.length;
    [...box.children].forEach((b, i) => { b.style.width = 50 + Math.max(0, room) * L.coins[i] / sum(L.coins) * (max > 12 ? 1 : .8) + 'px'; });
    drawRule(); draw(false);
  }
  function load(level, opt = {}) {
    settle();
    L = level; CQ.level = L; path = []; done = false; hints = 0; lastWin = null; revealed = new Set(); CQ.racePending = false;
    best = minCoins(L.coins, L.T).length; ways = allWays(L.coins, L.T); index = new Map(ways.map((w, i) => [w.join(','), i]));
    found = new Set(!L.own && book[L.id] ? book[L.id].ways : []);
    $('#goal').textContent = L.goal; $('#story').textContent = L.story; $('#sTarget').textContent = L.T + L.unit; bubble.classList.remove('show');
    const many = noun(2); $('#sName').textContent = many[0].toUpperCase() + many.slice(1) + ' used'; $('#kMax').textContent = L.coins.length;
    $('#rivLevel').textContent = L.title.charAt(0).toLowerCase() + L.title.slice(1).replace(/^ólya/, 'ólya');
    if (L.id === 'dollar') $('#rivLevel').textContent = L.title;
    tray.className = 'tray k-' + L.kind; tray.textContent = '';
    const box = $('#coins'); box.className = 'coins k-' + (L.kind === 'coin' ? 'coin' : 'plain'); box.textContent = '';
    L.coins.forEach(d => { const b = rod({ ...L, kind: 'plain' }, d, 60, 'button'); b.type = 'button'; b.setAttribute('aria-label', `Add ${d}${L.unit === '¢' ? (d === 1 ? ' cent' : ' cents') : ''}`); b.onclick = () => add(d); box.append(b); });
    props(); fit(); $('#result').hidden = $('#gf').hidden = true; $('#keys').hidden = false; stage.classList.remove('won-stage');
    state(`An empty tray. ${L.T}${L.unit} to go.`); speak('Pick a coin to make your first jump. If you are stuck, ask me for a hint.');
    read(ways.length > 1 ? 'Each way you find takes its place in the wall. Order does not matter: the same coins in a different order are one way.' : 'This puzzle has only one way.');
    levelMarks(); paintWall(); wall(); idleLanes();
    $('#own').hidden = !(L.own || opt.panel);
  }
  CQ.loadLevel = load;
  CQ.goLevel = (level, opt) => { load(level, opt); if ($('#play').hidden) location.hash = '#play'; else scrollTo(0, 0); };

  CQ.LEVELS.forEach((l, i) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-id="${l.id}"><span class="n">${i + 1}</span><span class="t">${l.title}</span><span class="st"></span></button>`; li.firstChild.setAttribute('aria-label', `Level ${i + 1}: ${l.title}`); li.firstChild.onclick = () => load(l); $('#levels').append(li); });

  /* ---------- guide ---------- */
  CQ.GUIDES.forEach((g, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = g.id; b.className = i ? 'tile' : 'tile first';
    b.innerHTML = `<img src="${CQ.face(g.id)}" width="320" height="320" alt=""><span><b>${i ? g.short : g.name}</b><small>${i ? g.yr : 'Our professor, Beirut Arab University'}</small></span>`;
    b.onclick = () => setGuide(g, true); $('#tiles').append(b);
  });
  CQ.chosen = g => {
    $$('#tiles button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === g.id)));
    $('#cBig').src = CQ.face(g.id); $('#cQuote').textContent = `“${g.q}”`; $('#cName').textContent = g.name; $('#cYears').textContent = g.real ? 'Assistant Professor of Mathematics, Beirut Arab University' : `${g.yr}. This line was written for the game.`;
    $('#cGo').textContent = `Play with ${g.short}`; $('#cBio').textContent = g.real ? 'Read the profile' : 'Read the biography'; $('#cBio').href = g.real ? '#nasser' : '#minds/' + g.id;
  };
  function setGuide(g, loud) {
    guide = g; CQ.guide = g;
    $$('#gFace,#cFace,#dFace,.runner img').forEach(i => { i.src = CQ.face(g.id); });
    $('#gName').textContent = g.short; CQ.chosen(g); CQ.orbit($('#cHalo'), g.id, loud); CQ.orbit($('#gHalo'), g.id);
    if (loud) speak('“' + g.q + '”');
  }
  setGuide(guide);

  /* ---------- rivals ---------- */
  const luck = (out, n) => (out === 'opt' ? 'The minimum' : `Made it, ${count(n)}`);
  const RIVALS = [
    { id: 'greedy', name: 'Greedy cashier', mono: 'G', hue: 3, sub: 'Always takes the biggest one that fits.', plan() { const g = greedy(L.coins, L.T); return g.stuck ? { steps: g.path, out: 'stuck', left: g.left } : { steps: g.path, out: g.path.length === best ? 'opt' : 'ok' }; } },
    { id: 'rookie', name: 'The rookie', mono: 'R', hue: 4, sub: 'Picks at random and never looks ahead.', plan() { let p = 0; const s = []; for (;;) { const d = L.coins[Math.floor(Math.random() * L.coins.length)]; s.push(d); if (p + d > L.T) return { steps: s, out: 'bust', from: p, to: p + d }; p += d; if (p === L.T) return { steps: s, out: s.length === best ? 'opt' : 'ok' }; } } },
    { id: 'penny', name: 'The penny counter', mono: 'P', hue: 5, sub: 'Trusts only the smallest one.', plan() { const m = Math.min(...L.coins), n = Math.floor(L.T / m), r = L.T - n * m, s = Array(n).fill(m); return r ? { steps: s, out: 'stuck', left: r } : { steps: s, out: n === best ? 'opt' : 'ok' }; } },
    { id: 'bellman', name: 'Bellman’s plan', mono: 'B', hue: 2, sub: 'Checks every smaller amount first.', plan() { return { steps: minCoins(L.coins, L.T), out: 'opt' }; } }
  ];
  html($('#lanes'), RIVALS.map(r => `<div class="lane" id="lane-${r.id}" data-s="--h:${color(r.hue)}"><div><h3>${r.name}</h3><p>${r.sub}</p></div><div class="run"><div class="tray mini" role="img"></div><i class="racer" aria-hidden="true">${r.mono}</i></div><p class="out"></p></div>`).join(''));
  let token = 0;
  function idleLanes() {
    token++; $('#report').hidden = true; $('#race span').textContent = 'Race the rivals'; $('#race').disabled = false;
    RIVALS.forEach(r => { const l = $('#lane-' + r.id), t = $('.tray', l); l.dataset.out = ''; t.className = 'tray mini k-' + L.kind; t.textContent = ''; t.setAttribute('aria-label', `${r.name}: waiting`); $('.out', l).textContent = 'Waiting at the start'; $('.racer', l).style.left = '0%'; });
  }
  function run(r, plan, tok) {
    return new Promise(res => {
      const l = $('#lane-' + r.id), t = $('.tray', l), out = $('.out', l), W = t.clientWidth, st = plan.steps, dur = Math.max(38, Math.min(600, 5000 / Math.max(1, st.length)));
      let i = 0, p = 0; const t0 = performance.now();
      const end = () => {
        const n = st.length, txt = plan.out === 'bust' ? ['Bust', `${plan.to} is past ${L.T}`] : plan.out === 'stuck' ? ['Stuck', `${plan.left} left and nothing fits`] : [luck(plan.out, n), plan.out === 'opt' ? count(n) : `${best} would do`];
        l.dataset.out = plan.out; html(out, `<b>${txt[0]}</b>${txt[1]}`); t.setAttribute('aria-label', `${r.name}: ${shortText(st) || 'nothing'}`); res(performance.now() - t0);
      };
      const place = () => { const d = st[i++], e = rod(L, d, Math.min(d, L.T - p) / L.T * W * .95); e.style.width = pct(d) + '%'; if (p + d > L.T) { e.classList.add('over'); e.style.left = pct(p) + '%'; const edge = document.createElement('i'); edge.className = 'edge'; t.append(edge); } else if (dur > 90) e.classList.add('new'); t.append(e); p += d; $('.racer', l).style.left = Math.min(100, pct(p)) + '%'; out.textContent = `${Math.min(p, 9999)} so far`; };
      if (CQ.RM) { while (i < st.length) place(); end(); return; }
      (function step() { if (tok !== token) return res(null); if (i >= st.length) return end(); place(); setTimeout(step, dur); })();
    });
  }
  const outcome = p => {
    const n = p.steps.length, s = shortText(desc(p.steps));
    if (p.out === 'bust') return `went from ${p.from} to ${p.to}, past the flag at ${L.T}. Bust after ${count(n)}.`;
    if (p.out === 'stuck') return n ? `reached ${L.T - p.left} with ${s}, then needed ${p.left}, and nothing fits.` : `could not even start: nothing fits ${L.T}.`;
    if (p.out === 'opt') return `${s}. That is ${count(n)}, the minimum.`;
    return `${s}. Made it with ${count(n)}, ${n - best} more than needed.`;
  };
  async function race() {
    CQ.racePending = false; idleLanes(); const tok = token; $('#race').disabled = true;
    const all = RIVALS.map(r => ({ r, plan: r.plan() })), times = await Promise.all(all.map(x => run(x.r, x.plan, tok)));
    if (tok !== token || times.includes(null)) return;
    $('#race').disabled = false; $('#race span').textContent = 'Run it again'; report(all);
  }
  function report(plans) {
    const all = [...plans]; if (lastWin) all.unshift({ r: { id: 'you', name: 'You' }, plan: { steps: lastWin, out: lastWin.length === best ? 'opt' : 'ok' } });
    $('#rows').innerHTML = all.map(x => `<li><b>${x.r.name}:</b> ${outcome(x.plan)}</li>`).join('');
    /* equal numbers of coins share the same place; the order on the podium never depends on who finished drawing first */
    const size = x => x.plan.steps.length, order = ['you', 'bellman', 'greedy', 'rookie', 'penny'];
    const done3 = all.filter(x => x.plan.out === 'opt' || x.plan.out === 'ok').sort((a, b) => size(a) - size(b) || order.indexOf(a.r.id) - order.indexOf(b.r.id));
    const place = x => 1 + done3.filter(y => size(y) < size(x)).length, fin = done3.filter(x => place(x) <= 3), first = fin.filter(x => place(x) === 1);
    const shown = fin.length === 3 ? [fin[1], fin[0], fin[2]] : fin; $('#podium').dataset.n = shown.length;
    html($('#podium'), shown.map(x => `<div class="pod">${x.r.id === 'you' ? `<img src="${CQ.face(guide.id)}" width="52" height="52" alt="">` : `<span class="mono" data-s="background:${color(x.r.hue)}">${x.r.mono}</span>`}<b>${x.r.name}</b>${count(size(x))}<div class="rod h${place(x)}">${place(x)}</div></div>`).join(''));
    $('#podTitle').textContent = first.length === 1 ? (first[0].r.id === 'you' ? 'You win' : `${first[0].r.name} wins`) : `${first[0].r.id === 'you' ? 'You share' : 'Shared'} first place, with ${count(size(first[0]))}`;
    const P = Object.fromEntries(plans.map(x => [x.r.id, x.plan])), g = P.greedy, k = P.rookie, n = P.penny, c = [];
    if (g.out === 'stuck') c.push(`The greedy cashier got stuck with ${g.left} left, although ${plural(ways.length, 'way')} ${ways.length === 1 ? 'exists' : 'exist'}. Biggest first is not always safe.`);
    else if (g.out === 'ok') c.push(`Greedy finished but used ${g.steps.length - best} more than needed. This is the trap that Kozen and Zaks studied.`);
    else c.push(`Greedy matched Bellman here. With ${L.coins.join(', ')} and a target of ${L.T}, biggest first happens to work.`);
    if (k.out === 'bust') c.push(`The rookie jumped to ${k.to} and went bust: never pick more than what is left.`);
    else if (k.out === 'opt') c.push('The rookie hit the minimum by chance. Run it again and see whether that lasts.');
    else c.push(`The rookie arrived by luck, with ${count(k.steps.length)}.`);
    if (n.out === 'stuck') c.push(`Using only the smallest cannot make ${L.T}, because ${Math.min(...L.coins)} does not divide it.`);
    else if (n.steps.length > best * 3) c.push(`The penny counter needed ${count(n.steps.length)}. Correct, but slow.`);
    html($('#comment'), `<b>${guide.short}:</b> ${c.join(' ')}`); $('#report').hidden = false; CQ.burst($('.pod .h1'), 14);
  }
  $('#race').onclick = race;
  CQ.shown.rivals = () => { if (CQ.racePending) race(); };

  /* ---------- controls ---------- */
  $('#undo').onclick = undo; $('#restart').onclick = restart; $('#hint').onclick = hint; $('#showAll').onclick = showAll;
  $('#next').onclick = () => { CQ.goLevel(CQ.LEVELS[(CQ.LEVELS.indexOf(L) + 1) % CQ.LEVELS.length]); };
  const playing = () => !$('#play').hidden;
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !playing()) return;
    const n = +e.key; if (n >= 1 && n <= L.coins.length) add(L.coins[n - 1]);
    if (e.key === 'Backspace') { e.preventDefault(); undo(); }
  });
  let rt, lastW = innerWidth; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === lastW) return; lastW = innerWidth; if (!$('#play').hidden) { fit(); paintWall(); } }, 120); });
  CQ.shown.play = () => { fit(); paintWall(); };
  $('#tabWays').addEventListener('tab', () => { geo = null; paintWall(); });
  document.fonts.ready.then(() => { if (geo && geo.h >= 20) paintWall(); });

  /* ---------- clear progress ---------- */
  const act = $('#saveAct'), note = $('#saveNote'), idle = 'Saved only in this browser.';
  function calm(focus) { note.textContent = store.ok ? idle : 'Progress cannot be saved in this browser, but everything still works.'; html(act, '<button class="textlink" id="clearBtn" type="button">Clear progress</button>'); $('#clearBtn').onclick = ask; if (focus) $('#clearBtn').focus(); }
  function ask() {
    note.textContent = 'Clear all stars and found ways? This cannot be undone.';
    html(act, '<button class="btn main" id="cYes" type="button">Clear</button><button class="btn" id="cNo" type="button">Keep</button>');
    $('#cNo').onclick = () => calm(true); $('#cNo').focus();
    $('#cYes').onclick = () => { store.clear(); Object.keys(book).forEach(k => delete book[k]); if (CQ.purseReset) CQ.purseReset(); load(L); calm(true); toast('Progress cleared'); };
  }
  calm();
  CQ.start = () => load(CQ.LEVELS[0]);
})();
