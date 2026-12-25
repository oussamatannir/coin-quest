// Plays the site in a real browser. Usage: node tests/browser.cjs URL PATH_TO_PLAYWRIGHT [part/parts]
const pw = require(process.argv[3] || 'playwright-core'), URL_ = process.argv[2] || 'http://127.0.0.1:8110/';
const engine = process.env.BROWSER || 'chromium', [part, parts] = (process.argv[4] || '1/1').split('/').map(Number);
const bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };
const BEST = { vend: '432', trap: '22', ware: '33', stamp: '22', cloud: '321', event: '3311', batch: '321', dollar: '55' };
const SECTIONS = ['start', 'play', 'rivals', 'life', 'purse', 'table', 'turn', 'minds', 'ideas', 'nasser', 'credits'];
const PEOPLE = ['leibniz', 'jbernoulli', 'euler', 'macmahon', 'hardy', 'ramanujan', 'bellman', 'polya', 'kozen', 'zaks', 'ono'], IDEAS = ['leibniz', 'euler', 'hardy', 'macmahon', 'bellman', 'polya', 'kozen', 'ono'];
(async () => {
  const b = await pw[engine].launch(engine === 'chromium' ? { channel: process.env.BROWSER_CHANNEL || 'msedge' } : {});
  const open = async (hash = '', opt = {}, init) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 580 }, reducedMotion: 'reduce', ...opt }), p = await c.newPage(); p.setDefaultTimeout(8000);
    if (init) await p.addInitScript(init);
    p.on('pageerror', e => bad.push('page error: ' + e.message)); p.on('request', r => { if (!r.url().startsWith(URL_) && !r.url().startsWith('data:')) bad.push('outside request: ' + r.url()); });
    p.on('console', m => { if (m.type() === 'error' && !/browsing-topics/.test(m.text())) bad.push('console: ' + m.text().slice(0, 160)); });
    await p.goto(URL_ + hash, { timeout: 30000 }); await p.waitForFunction(() => document.querySelectorAll('#levels button').length === 9 && document.querySelectorAll('main > section:not([hidden])').length === 1); return p;
  };
  const text = (p, s) => p.$eval(s, e => e.textContent.trim()), jobs = [];
  const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForFunction(id => { const e = document.getElementById(id); return e && !e.hidden; }, h.startsWith('#p=') ? 'play' : h.slice(1).split('/')[0]); };
  const type = async (p, keys) => { for (const k of keys) await p.keyboard.press(k); };

  jobs.push(async () => { // one gold cue on every screen, and it moves on when the thing has been done
    const p = await open(), cue = () => p.$$eval('.cue', a => a.map(e => e.id || e.className).join()), is = async (id, m) => { await p.waitForTimeout(60); const c = await cue(); ok(c === id, `cue ${m}: ${c}`); };
    await is('cGo', 'start'); await p.click('#cGo'); await is('coins', 'play'); await type(p, '432'); await is('next', 'won'); await p.click('#next'); await is('coins', 'next level');
    await go(p, '#life'); await is('fwd', 'real life'); await go(p, '#table'); await is('dpGo', 'table'); await p.click('#dpGo'); await is('fwd', 'table filled'); await go(p, '#turn'); await is('tGo', 'proof'); await p.click('#tGo'); await is('fwd', 'proof turned');
    await go(p, '#purse'); await is('pCoins', 'purse'); await go(p, '#ideas/euler'); await is('euGo', 'Euler'); await p.click('#euGo'); await is('fwd', 'Euler done'); await go(p, '#minds/euler'); await is('fwd', 'biography');
    await go(p, '#rivals'); await is('race', 'rivals'); await p.click('#race'); await p.waitForSelector('#report:not([hidden])'); await is('fwd', 'race over');
    for (const [id, n] of [['euler', '125'], ['hardy', 'πe√3'], ['ramanujan', '5711']]) { await go(p, '#minds/' + id); ok(await p.$$eval('#person .sat', a => a.map(e => e.textContent).join('')) === n, 'coins of ' + id); }
    await p.context().close();
  });
  jobs.push(async () => { // the motion switch starts from the system setting and is remembered
    for (const [set, first] of [['reduce', true], ['no-preference', false]]) {
      const p = await open('', { reducedMotion: set }), still = () => p.evaluate(() => document.documentElement.classList.contains('still')), spins = () => p.evaluate(() => document.getAnimations().filter(a => a.effect.getTiming().iterations === Infinity).length);
      ok(await still() === first, 'motion follows ' + set); ok((await spins() > 0) !== first, 'endless motion ' + set); await p.click('#motion'); ok(await still() !== first, 'switch ' + set); ok((await spins() > 0) === first, 'endless motion switched ' + set);
      await p.reload(); await p.waitForSelector('#levels button', { state: 'attached' }); ok(await still() !== first, 'switch remembered ' + set); ok(await text(p, '#motion') === (first ? 'Pause motion' : 'Play motion'), 'switch names its action'); await p.context().close();
    }
  });
  for (const [w, h] of [[390, 664], [360, 560], [844, 340]]) jobs.push(async () => { // a real phone: touch, motion on
    const p = await open('', { viewport: { width: w, height: h }, reducedMotion: 'no-preference', hasTouch: true, ...(engine === 'firefox' ? {} : { isMobile: true, deviceScaleFactor: 2 }) }), wide = async m => { const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(x <= 0, `touch ${w} ${m}: ${x} too wide`); };
    await wide('start'); await p.tap('#tiles [data-id=euler]'); ok(/coefficient/.test(await text(p, '#cQuote')), 'touch chooses'); await p.tap('#menuBtn'); await p.tap('#menu a[href="#play"]'); await p.waitForSelector('#play:not([hidden])');
    for (const i of [4, 3, 2]) await p.tap(`#coins button:nth-child(${i})`, { force: true }); await p.waitForSelector('#result:not([hidden])'); await p.waitForTimeout(900);
    const see = await p.evaluate(() => { const r = document.querySelector('#next').getBoundingClientRect(), b = document.querySelector('.steps').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= b.top + 1 && !!e.closest('#next'); }); ok(see || h < 400, `touch ${w}: next level is in view after winning`);
    await p.tap('#next'); ok(/6/.test(await text(p, '#goal')), 'touch next level');
    for (const s of SECTIONS) { await go(p, '#' + s); await p.waitForTimeout(700); await wide(s); if (s === 'rivals') ok(await p.$$eval('.lane .tray', a => a.length === 4 && a.every(t => t.clientWidth > 280)), 'race lanes have room'); }
    ok(await p.$$eval('button,a.btn,input', a => a.every(e => getComputedStyle(e).touchAction !== 'auto' || e.tagName === 'INPUT')), 'no double-tap zoom'); await p.context().close();
  });
  jobs.push(async () => { // one section at a time: next, back, contents, history, reload
    const p = await open(), shown = () => p.$$eval('main > section', a => a.filter(e => !e.hidden).map(e => e.id).join());
    ok(await shown() === 'start', 'opens on the choice of mathematician'); ok(/Choose your mathematician/.test(await text(p, '#start h1')), 'opening title');
    for (let i = 1; i < SECTIONS.length; i++) {
      await p.click('#fwd'); await p.waitForFunction(id => !document.getElementById(id).hidden, SECTIONS[i]); ok(await shown() === SECTIONS[i], 'next opens ' + SECTIONS[i]); ok(await text(p, '#where') === `${i + 1} of 11`, 'position ' + i);
      ok(await p.$eval('#menu [aria-current]', a => a.hash.slice(1)) === SECTIONS[i], 'contents follow ' + SECTIONS[i]); ok(await p.evaluate(() => document.activeElement.tagName === 'H1' && scrollY === 0), 'starts at its title ' + SECTIONS[i]);
      ok(await p.$$eval('h1', a => a.filter(e => e.getClientRects().length).length) === 1, 'one title ' + SECTIONS[i]);
    }
    await p.click('#fwd'); await p.waitForFunction(() => !document.getElementById('start').hidden); ok(await p.isHidden('#back') || await p.$eval('#back', e => getComputedStyle(e).visibility) === 'hidden', 'no back on the first section');
    for (const id of SECTIONS) { await p.click(`#menu a[href="#${id}"]`); await p.waitForFunction(id => !document.getElementById(id).hidden, id); ok(await shown() === id, 'contents open ' + id); }
    await p.goBack(); await p.waitForFunction(() => !document.getElementById('nasser').hidden); ok(await shown() === 'nasser', 'browser back'); await p.reload(); await p.waitForFunction(() => !document.getElementById('nasser').hidden); ok(await shown() === 'nasser', 'reload keeps the section');
    await p.click('#back'); await p.waitForFunction(() => !document.getElementById('ideas').hidden); ok(await shown() === 'ideas', 'back button'); await p.context().close();
  });
  jobs.push(async () => { // the opening screen
    const p = await open(); ok((await p.$$('#tiles button')).length === 9, 'nine to choose from'); ok(/figure it out/.test(await text(p, '#cQuote')), 'Dr. Nasser is chosen first');
    for (const [id, q, bio] of [['euler', /coefficient/, '#minds/euler'], ['ono', /2011/, '#minds/ono'], ['nasser', /scientists/, '#nasser'], ['ramanujan', /divisible by 5/, '#minds/ramanujan']]) { await p.click(`#tiles [data-id=${id}]`); ok(q.test(await text(p, '#cQuote')), 'line of ' + id); ok(await p.getAttribute('#cBio', 'href') === bio, 'biography link of ' + id); ok((await p.$$('#tiles [aria-pressed=true]')).length === 1, 'one chosen'); ok((await p.$$eval('#gFace,#cFace,#dFace,.runner img,#cBig', (a, id) => a.every(i => i.src.endsWith(id + '-face.webp')), id)), 'face everywhere ' + id); }
    await p.click('#cGo'); await p.waitForSelector('#gName', { state: 'visible' }); ok(await text(p, '#gName') === 'Ramanujan', 'guide comes along'); await p.context().close();
  });
  jobs.push(async () => { // every level by keyboard, saved after reload
    const p = await open('#play');
    for (const [id, keys] of Object.entries(BEST)) {
      await go(p, '#play'); await p.click(`#levels [data-id=${id}]`); await type(p, keys);
      ok(await p.isVisible('#result') && await p.isVisible('#gf'), id + ': result shown'); ok(await p.$eval('#gf', g => g.scrollWidth <= g.clientWidth), id + ': formula fits'); ok(await p.$$eval('#scene > *', a => a.length) > 0 && await p.$eval('#stage', (e, id) => e.dataset.lv === id, id), id + ': has its own scene'); ok(/Nobody can use fewer/.test(await text(p, '#state')), id + ': minimum recognised');
      ok(/^1 of \d+ ways found$/.test(await text(p, '#wallTitle')), id + ': wall counts one');
      await p.click('#toRivals'); await p.waitForSelector('#report:not([hidden])'); ok((await p.$$('#rows li')).length === 5, id + ': report has five lines'); ok(/^You share first place/.test(await text(p, '#podTitle')), id + ': equal results share first place');
      if (id === 'event') ok(await p.getAttribute('#lane-greedy', 'data-out') === 'stuck', 'greedy stuck on seating'); if (id === 'trap') ok(await p.getAttribute('#lane-greedy', 'data-out') === 'ok', 'greedy not optimal on trap');
      await go(p, '#life/' + id); await p.click('#lifeOne button'); await p.waitForSelector('#goal', { state: 'visible' }); ok(await p.$eval('#levels [aria-current]', e => e.dataset.id) === id, 'real life opens ' + id);
    }
    await p.reload(); await p.waitForSelector('#levels .st .i'); ok((await p.$$('#levels .st .i:not(.off)')).length === 24, 'stars kept after reload');
    await p.click('#tabWays'); await p.click('#showAll'); ok(/^1 of 31/.test(await text(p, '#wallTitle')), 'shown ways are not counted'); await p.reload(); ok(/^1 of 31/.test(await text(p, '#wallTitle')), 'shown ways are not saved');
    await p.click('#tabWays'); ok(await p.$eval('#wall', c => c.width > 100 && Math.abs(c.width / c.height - c.clientWidth / c.clientHeight) < .1), 'wall drawn in proportion');
    await p.click('#clearBtn'); await p.click('#cNo'); ok((await p.$$('#levels .st .i')).length === 24, 'keep keeps'); await p.click('#clearBtn'); await p.click('#cYes'); ok((await p.$$('#levels .st .i')).length === 0, 'clear clears'); ok(await p.evaluate(() => localStorage.getItem('coin-quest-v1')) === null, 'storage empty');
    await p.context().close();
  });
  jobs.push(async () => { // leaving a level while its winning scene still runs
    const p = await open('#play', { reducedMotion: 'no-preference' }); for (const [id, act] of [['stamp', '#next'], ['ware', '#restart'], ['stamp', 'key']]) {
      await p.click(`#levels [data-id=${id}]`); await type(p, BEST[id]); await p.waitForTimeout(1300); await (act === 'key' ? p.keyboard.press('1') : p.click(act)); await p.waitForTimeout(60);
      const r = await p.evaluate(() => { const t = document.querySelector('#tray').getBoundingClientRect(), f = document.querySelector('#rule').getBoundingClientRect(); return [Math.abs(t.left - f.left), getComputedStyle(document.querySelector('#tray')).opacity]; }); ok(r[0] < 2 && r[1] === '1', `${id}, ${act}: tray in place ${r}`);
    }
    await go(p, '#rivals'); await p.click('#race'); await p.waitForTimeout(300); await go(p, '#life'); await go(p, '#rivals'); await p.waitForSelector('#report:not([hidden])', { timeout: 15000 }); ok(true, 'race survives leaving'); await p.context().close();
  });
  jobs.push(async () => { // hints, undo, overshoot, find all ways
    const p = await open('#play'), say = () => text(p, '#gSay'); await p.click('#levels [data-id=trap]');
    await p.click('#hint'); ok(/figure it out/.test(await say()), 'first hint is the quote'); await p.click('#hint'); ok(/needs 2 more/.test(await say()), 'second hint counts'); await p.click('#hint'); ok(/Try 3 next/.test(await say()), 'third hint names a coin');
    await type(p, '32'); ok(/too long/.test(await text(p, '#state')), 'overshoot explained'); ok(await text(p, '#sPos') === '4', 'overshoot does not move'); await p.keyboard.press('Backspace'); ok(await text(p, '#sPos') === '0', 'undo');
    for (const w of ['22', '311', '2111', '111111']) await type(p, w); ok(/All 4 ways found/.test(await text(p, '#wallTitle')) && await text(p, '#waysCount') === '4/4', 'all ways of 6');
    await p.click('#levels [data-id=ware]'); await type(p, '32'); await p.click('#hint'); await p.click('#hint'); ok(/needs 1 more/.test(await say()), 'hint after 5 + 3'); await p.click('#restart');
    await p.click('#levels [data-id=event]'); await type(p, '332'); await p.click('#hint'); await p.click('#hint'); ok(/never land/.test(await say()), 'dead end explained'); await p.context().close();
  });
  jobs.push(async () => { // puzzle links
    let p = await open('#p=1.3.4-6'); ok(await text(p, '#goal') === 'Make 6' && await p.isVisible('#goal'), 'link opens'); await type(p, '22'); ok(await p.isVisible('#result'), 'own puzzle can be won');
    await p.click('#levels [data-id=own]'); await p.fill('#ownCoins', '4, 7'); await p.fill('#ownT', '17'); ok(await p.isDisabled('#ownPlay'), 'impossible puzzle refused'); await p.fill('#ownCoins', '<img src=x onerror=alert(1)>'); ok(await p.isDisabled('#ownPlay'), 'markup refused');
    await p.fill('#ownCoins', '2, 9'); await p.fill('#ownT', '20'); await p.click('#ownPlay'); ok(await text(p, '#goal') === 'Make 20' && await p.isHidden('#own'), 'own puzzle starts'); await go(p, '#p=1.2-9'); await p.waitForFunction(() => document.querySelector('#goal').textContent === 'Make 9'); ok(true, 'second link opens'); await p.context().close();
    p = await open('#p=1.5-40%3Cimg%20src=x%3E'); ok(await text(p, '#goal') === 'Make 40 cents', 'bad link opens level 1'); ok(!(await p.content()).includes('%3Cimg'), 'bad link is not echoed'); await p.context().close();
    for (const h of ['#nothing', '#minds/<b>x', '#ideas/zzz', '#life/__proto__', '#%']) { p = await open(h); ok(!(await p.content()).includes('<b>x'), 'unknown address ' + h); await p.context().close(); }
  });
  for (const [name, v] of [['corrupt', '{"levels":'], ['wrong types', '{"levels":{"vend":{"stars":99,"ways":["25,25",7,"25,10,5","<b>"]},"x":1},"purse":{"7":["4,2,1","9"]}}'], ['array', '[1]'], ['prototype', '{"__proto__":{"levels":{"vend":{"stars":3}}}}']]) jobs.push(async () => {
    const p = await open('#play', {}, `localStorage.setItem('coin-quest-v1', ${JSON.stringify(v)})`); const t = await text(p, '#wallTitle');
    ok(name === 'wrong types' ? /^1 of 31/.test(t) && (await p.$$('#levels .st .i')).length === 3 && /^1 of 4/.test(await text(p, '#pFound')) : /^0 of 31/.test(t), 'saved data, ' + name); await p.context().close();
  });
  jobs.push(async () => { const p = await open('#play', {}, "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}})"); ok(/cannot be saved/.test(await text(p, '#saveNote')), 'blocked storage explained'); await type(p, '432'); ok(await p.isVisible('#result'), 'plays with storage blocked'); await p.context().close(); });
  jobs.push(async () => { // table, purse, proof
    const p = await open('#table'); await p.click('#dpGo'); ok(await text(p, '#dpTable .ans') === '10', 'table: 10 ways'); await p.fill('#dpCoins', '1, 5, 10, 25'); await p.fill('#dpT', '30'); await p.press('#dpT', 'Tab'); await p.click('#dpGo'); ok(await text(p, '#dpTable .ans') === '18', 'table: 18 ways');
    await go(p, '#purse'); for (const s of [[4, 2, 1], [4, 1, 1, 1], [2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1]]) { if (await p.isEnabled('#pClear')) await p.click('#pClear'); for (const d of s) await p.click(`#pCoins [aria-label="Add coin ${d}"]`); } ok(/^4 of 4/.test(await text(p, '#pFound')) && /8, |2 × 2 × 2/.test(await text(p, '#pNote')), 'all purses of 7'); await p.click('#pClear'); for (const d of [3, 2, 1, 1]) await p.click(`#pCoins [aria-label="Add coin ${d}"]`); ok(/Not yet: 2 can be paid in 2 ways/.test(await text(p, '#pState')), 'first failure named');
    await go(p, '#turn'); ok((await p.$$('#tA .fcard')).length === 7 && (await p.$$('#tB .fcard')).length === 7, 'proof 7 and 7'); await p.click('#tA .fcard:nth-child(3)'); await p.click('#tGo'); ok(/4 \+ 2 becomes 2 \+ 2 \+ 1 \+ 1/.test(await text(p, '#tSay')), 'turn'); await p.click('#tAll'); ok((await p.$$('.fcard em')).length === 14, 'pairs'); await p.context().close();
  });
  jobs.push(async () => { // the mathematicians: list, previous, next, biography, discovery
    const p = await open('#minds'), name = () => text(p, '#person h2'); ok((await p.$$('#gallery a')).length === 11, 'eleven people');
    for (let i = 0; i < 11; i++) { await p.click(`#gallery li:nth-child(${i + 1}) a`); await p.waitForFunction(i => document.querySelector('#person .n').textContent === `${i} of 11`, i + 1); ok((await text(p, '#person')).length > 400, 'biography of ' + PEOPLE[i]); ok(await p.$eval('#gallery [aria-current]', a => a.hash) === '#minds/' + PEOPLE[i], 'list shows who is open ' + i); ok(await p.evaluate(() => [...document.querySelectorAll('#person img')].every(i => i.complete ? i.naturalWidth > 0 : true)), 'portrait ' + i); }
    const seen = new Set(); for (let i = 0; i < 11; i++) { const a = await name(); seen.add(a); await p.click('#pNext'); await p.waitForFunction(a => document.querySelector('#person h2').textContent !== a, a); } ok(seen.size === 11, 'next goes round all eleven'); const a = await name(); await p.click('#pPrev'); await p.waitForFunction(a => document.querySelector('#person h2').textContent !== a, a); await p.goBack(); await p.waitForFunction(a => document.querySelector('#person h2').textContent === a, a); ok(true, 'history remembers the person');
    for (const w of PEOPLE) { await go(p, '#minds/' + w); await p.waitForFunction(w => document.querySelector('#gallery [aria-current]').hash === '#minds/' + w, w); await p.click('#person .btn'); await p.waitForSelector('#exhibit .who', { state: 'visible' }); ok(await p.$$eval('#exhibit .who a', (l, w) => l.some(x => x.hash === '#minds/' + w), w), 'discovery of ' + w); } await p.context().close();
  });
  jobs.push(async () => { // the discoveries
    const p = await open('#ideas/euler'); await p.click('#euGo'); await p.waitForFunction(() => /Only 11/.test(document.querySelector('#euN').textContent)); await p.click('#tab-hardy'); await p.waitForSelector('#hrGo'); for (let i = 0; i < 10; i++) await p.click('#hrGo'); ok(/From term 5 on/.test(await text(p, '#hrM')), 'Rademacher');
    await p.click('#tab-macmahon'); await p.click('#mmGo'); await p.waitForSelector('#mmSeg button:enabled'); for (const [m, w] of [[5, '40 of 40'], [7, '28 of 28'], [11, '18 of 18']]) { await p.click(`[data-m="${m}"]`); ok(await text(p, '#mmV') === w, `pattern ${m}: ` + await text(p, '#mmV')); }
    await p.click('#tab-polya'); await p.click('#poGo'); await p.waitForFunction(() => document.querySelector('#poC').textContent === '292'); await p.click('#tab-kozen'); await p.waitForSelector('#kzN'); ok(/First failure at 6/.test(await text(p, '#kzN')), 'Kozen'); await p.click('#kzP button:nth-child(2)'); ok(/always optimal/.test(await text(p, '#kzN')), 'US coins'); await p.click('#tab-bellman'); await p.click('#labBody a'); await p.waitForSelector('#dpGo', { state: 'visible' }); await p.click('#menu a[href="#ideas"]'); await p.waitForSelector('#bmT', { state: 'visible' }); ok(true, 'the open discovery is kept');
    await p.focus('#tab-bellman'); await p.keyboard.press('ArrowRight'); await p.waitForSelector('#poGo'); ok(await p.evaluate(() => document.activeElement.id) === 'tab-polya', 'arrow keys'); await p.click('#tab-ono'); await p.waitForSelector('#onD'); ok(await text(p, '#onD') === '32', 'digits'); await p.context().close();
  });
  jobs.push(async () => { // Dr. Nasser, links and structure
    const p = await open('#nasser'); for (const [t, re] of [['nt2', /Research Moral Incentive Award/], ['nt3', /Fox’s Trapezoidal/], ['nt4', /sincere gratitude/], ['nt1', /braid groups/]]) { await p.click('#' + t); const pane = await p.getAttribute('#' + t, 'aria-controls'); ok(re.test(await text(p, '#' + pane)) && await p.isVisible('#' + pane) && (await p.$$eval('#nasser .pane', a => a.filter(e => !e.hidden).length)) === 1, 'tab ' + t); }
    ok(!/dedicate/.test(await p.content()), 'acknowledgement ends where asked'); await p.focus('#nt1'); await p.keyboard.press('ArrowRight'); ok(await p.isVisible('#np2'), 'tabs by keyboard'); ok((await p.$$('.nas-links a')).length === 6, 'six profiles');
    await go(p, '#ideas'); await go(p, '#life'); await go(p, '#minds');
    const r = await p.evaluate(() => ({ blank: [...document.querySelectorAll('a[target=_blank]')].filter(a => !/noopener/.test(a.rel) || !a.href.startsWith('https://')).length, dead: [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.getAttribute('href').slice(1).split('/')[0])).length, ids: [...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i), alt: [...document.images].filter(i => !i.hasAttribute('alt')).length, name: [...document.querySelectorAll('button,input')].filter(e => !(e.textContent.trim() || e.getAttribute('aria-label') || (e.labels && e.labels.length))).length }));
    ok(!r.blank, 'outside links safe'); ok(!r.dead, 'inside links work'); ok(!r.ids.length, 'unique ids ' + r.ids); ok(!r.alt, 'alt text'); ok(!r.name, 'controls named ' + r.name); await p.context().close();
  });
  jobs.push(async () => { // every portrait is a full circle or a full picture, never squeezed
    for (const w of [1280, 390]) { const p = await open('', { viewport: { width: w, height: 700 } }); for (const h of ['#start', '#play', '#table', '#minds/polya', '#ideas/leibniz', '#nasser']) { await go(p, h); await p.waitForTimeout(120); const o = await p.evaluate(() => [...document.images].filter(i => i.getClientRects().length && i.naturalWidth).filter(i => { const c = getComputedStyle(i), r = i.getBoundingClientRect(), round = c.borderRadius === '50%'; return round ? Math.abs(r.width - r.height) > 1 : c.objectFit !== 'cover' && Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) > .02; }).map(i => i.src)); ok(!o.length, `${w} ${h}: portrait shape ${o}`); } await p.context().close(); }
  });
  for (const [w, h] of [[1280, 580], [1366, 625], [1440, 780], [1536, 730], [1920, 950]]) jobs.push(async () => { // on a laptop every section fits without scrolling
    const p = await open('', { viewport: { width: w, height: h } }), fits = async m => { const [y, x] = await p.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]); ok(y <= 0 && x <= 0, `${w}x${h} ${m}: ${y} too tall, ${x} too wide`); };
    for (const [id, keys] of Object.entries(BEST)) { await go(p, '#play'); await p.click(`#levels [data-id=${id}]`); await fits(id); await type(p, keys); await fits(id + ' won'); await p.click('#tabWays'); await p.click('#showAll'); await fits(id + ' ways'); await p.click('#tabGuide'); }
    for (const s of ['#start', '#rivals', '#life', '#purse', '#table', '#turn', '#nasser', '#credits', ...PEOPLE.map(x => '#minds/' + x), ...IDEAS.map(x => '#ideas/' + x)]) { await go(p, s); if (s === '#rivals') await p.waitForSelector('#report:not([hidden])'); await p.waitForTimeout(30); await fits(s); }
    for (const s of ['euler', 'macmahon', 'polya']) { await go(p, '#ideas/' + s); await p.click('.lab .btn.main'); await p.waitForFunction(() => !document.querySelector('.lab .btn.main').disabled); await fits(s + ' after its button'); } await p.context().close();
  });
  for (const w of [320, 360, 390, 600, 768, 1000, 1080, 1081, 1180, 1280, 1440, 1920]) jobs.push(async () => {
    const p = await open('#play', { viewport: { width: w, height: 800 } }), look = async m => {
      const o = await p.evaluate(() => { const clip = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowX)) return true; return false; }; return [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.right > innerWidth + 1.5 || r.left < -1.5) && !clip(e) && !e.closest('.skip,.toast,.flag'); }).slice(0, 4).map(e => e.tagName + '.' + (e.getAttribute('class') || e.id)); }); ok(!o.length, `width ${w} ${m}: overflow ${o}`);
      const tiny = await p.evaluate(() => [...document.querySelectorAll('button,nav a,input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.mgrid') && (r.width < 24 || r.height < 24); }).map(e => e.id || e.className || e.textContent.slice(0, 12)).slice(0, 5)); ok(!tiny.length, `width ${w} ${m}: small targets ${tiny}`);
    };
    for (const id of ['stamp', 'event', 'dollar']) { await p.click(`#levels [data-id=${id}]`); await type(p, BEST[id]); await look(id); }
    for (const s of ['#start', '#rivals', '#life', '#purse', '#table', '#turn', '#minds/zaks', '#nasser', '#credits', ...IDEAS.map(x => '#ideas/' + x)]) { await go(p, s); await p.waitForTimeout(30); await look(s); ok(await p.$$eval('.formal', a => a.every(e => e.scrollWidth <= e.clientWidth + 1)), `width ${w} ${s}: formula cut`); }
    if (w <= 1080) { await p.click('#menuBtn'); ok(await p.isVisible('#menu a[href="#nasser"]'), 'menu opens ' + w); await p.keyboard.press('Escape'); ok(await p.isHidden('#menu'), 'menu closes ' + w); await p.click('#menuBtn'); await p.click('#menu a[href="#purse"]'); await p.waitForSelector('#pTray', { state: 'visible' }); ok(await p.isHidden('#menu'), 'menu closes after a choice ' + w); }
    await p.context().close();
  });
  const mine = jobs.filter((_, i) => i % parts === part - 1); let next = 0;
  const worker = async () => { while (next < mine.length) { const job = mine[next++]; try { await job(); } catch (e) { bad.push('crash: ' + String(e.message).slice(0, 300) + ' ' + String(e.stack).split('\n').find(l => /browser\.cjs/.test(l))); } } };
  await Promise.all(Array.from({ length: 4 }, worker));
  await b.close(); console.log(`${n} checks, ${bad.length} problems`); [...new Set(bad)].forEach(x => console.log(' -', x)); process.exit(bad.length ? 1 : 0);
})();
