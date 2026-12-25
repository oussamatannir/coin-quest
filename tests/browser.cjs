// Plays the site in a real browser. Usage: node tests/browser.cjs URL PATH_TO_PLAYWRIGHT
const { chromium } = require(process.argv[3] || 'playwright-core'), URL_ = process.argv[2] || 'http://127.0.0.1:8110/';
const bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };
const BEST = { vend: '432', trap: '22', ware: '33', stamp: '22', cloud: '321', event: '3311', batch: '321', dollar: '55' };
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  const open = async (opt = {}, hash = '', init) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 860 }, ...opt }), p = await c.newPage(); p.setDefaultTimeout(8000);
    if (init) await p.addInitScript(init);
    p.on('pageerror', e => bad.push('page error: ' + e.message)); p.on('request', r => { if (!r.url().startsWith(URL_) && !r.url().startsWith('data:')) bad.push('outside request: ' + r.url()); });
    p.on('console', m => { if (m.type() === 'error' && !/browsing-topics/.test(m.text())) bad.push('console: ' + m.text().slice(0, 160)); });
    await p.goto(URL_ + hash, { timeout: 30000 }); await p.waitForFunction(() => document.querySelectorAll('#levels button').length === 9); return p;
  };
  const text = (p, s) => p.$eval(s, e => e.textContent.trim()), jobs = [];

  jobs.push(async () => { // every level by keyboard, saved after reload
    const p = await open({ reducedMotion: 'reduce' });
    for (const [id, keys] of Object.entries(BEST)) {
      await p.click(`[data-id=${id}]`); for (const k of keys) await p.keyboard.press(k);
      ok(await p.isVisible('#result'), id + ': result shown'); ok(/Nobody can use fewer/.test(await text(p, '#state')), id + ': minimum recognised');
      ok(/^1 of \d+ ways found$/.test(await text(p, '#wallTitle')), id + ': wall counts one');
      await p.click('#race'); await p.waitForSelector('#report:not([hidden])'); ok((await p.$$('#rows li')).length === 5, id + ': report has five lines'); ok(/^You share first place/.test(await text(p, '#podTitle')), id + ': equal results share first place');
      if (id === 'event') ok(await p.getAttribute('#lane-greedy', 'data-out') === 'stuck', 'greedy stuck on seating'); if (id === 'trap') ok(await p.getAttribute('#lane-greedy', 'data-out') === 'ok', 'greedy not optimal on trap'); 
    }
    await p.reload(); await p.waitForSelector('#levels .st .i'); ok((await p.$$('#levels .st .i:not(.off)')).length === 24, 'stars kept after reload');
    await p.click('#showAll'); ok(/^1 of 31/.test(await text(p, '#wallTitle')), 'shown ways are not counted'); await p.reload(); ok(/^1 of 31/.test(await text(p, '#wallTitle')), 'shown ways are not saved');
    await p.click('#clearBtn'); await p.click('#cNo'); ok((await p.$$('#levels .st .i')).length === 24, 'keep keeps'); await p.click('#clearBtn'); await p.click('#cYes'); ok((await p.$$('#levels .st .i')).length === 0, 'clear clears'); ok(await p.evaluate(() => localStorage.getItem('coin-quest-v1')) === null, 'storage empty');
    await p.close();
  });
  jobs.push(async () => { // leaving a level while its winning scene still runs
    const p = await open(); for (const [id, go] of [['stamp', '#next'], ['ware', '#restart'], ['stamp', 'key']]) {
      await p.click(`[data-id=${id}]`); for (const k of BEST[id]) await p.keyboard.press(k); await p.waitForTimeout(1300); await (go === 'key' ? p.keyboard.press('1') : p.click(go)); await p.waitForTimeout(60);
      const r = await p.evaluate(() => { const t = document.querySelector('.play .tray').getBoundingClientRect(), f = document.querySelector('.play .rule').getBoundingClientRect(); return [Math.abs(t.left - f.left), getComputedStyle(document.querySelector('.play .tray')).opacity]; }); ok(r[0] < 2 && r[1] === '1', `${id}, ${go}: tray in place ${r}`);
    } await p.close();
  });
  jobs.push(async () => { // hints, undo, overshoot, guides, find all ways
    const p = await open({ reducedMotion: 'reduce' }), say = () => text(p, '#gSay'); await p.click('[data-id=trap]');
    await p.click('#hint'); ok(/figure it out/.test(await say()), 'first hint is the quote'); await p.click('#hint'); ok(/needs 2 more/.test(await say()), 'second hint counts'); await p.click('#hint'); ok(/Try 3 next/.test(await say()), 'third hint names a coin');
    await p.keyboard.press('3'); await p.keyboard.press('2'); ok(/too long/.test(await text(p, '#state')), 'overshoot explained'); ok(await text(p, '#sPos') === '4', 'overshoot does not move'); await p.keyboard.press('Backspace'); ok(await text(p, '#sPos') === '0', 'undo');
    for (const w of ['22', '311', '2111', '111111']) for (const k of w) await p.keyboard.press(k); ok(/All 4 ways found/.test(await text(p, '#wallTitle')), 'all ways of 6');
    await p.click('[data-id=ware]'); await p.keyboard.press('3'); await p.keyboard.press('2'); await p.click('#hint'); await p.click('#hint'); ok(/needs 1 more/.test(await say()), 'hint after 5 + 3'); await p.click('#restart');
    await p.click('[data-id=event]'); for (const k of '332') await p.keyboard.press(k); await p.click('#hint'); await p.click('#hint'); ok(/never land/.test(await say()), 'dead end explained');
    await p.click('#gChange'); ok((await p.$$('#gPick button')).length === 9, 'nine guides'); await p.click('#gPick [data-id=euler]'); ok(/Euler/.test(await text(p, '#gName')), 'guide changes'); await p.close();
  });
  jobs.push(async () => { // puzzle links
    let p = await open({ reducedMotion: 'reduce' }, '#p=1.3.4-6'); ok(await text(p, '#goal') === 'Make 6', 'link opens'); for (const k of '22') await p.keyboard.press(k); ok(await p.isVisible('#result'), 'own puzzle can be won');
    await p.click('[data-id=own]'); await p.fill('#ownCoins', '4, 7'); await p.fill('#ownT', '17'); ok(await p.isDisabled('#ownPlay'), 'impossible puzzle refused'); await p.fill('#ownCoins', '<img src=x onerror=alert(1)>'); ok(await p.isDisabled('#ownPlay'), 'markup refused'); await p.close();
    p = await open({ reducedMotion: 'reduce' }, '#p=1.5-40%3Cimg%20src=x%3E'); ok(await text(p, '#goal') === 'Make 40 cents', 'bad link opens level 1'); ok(!(await p.content()).includes('%3Cimg'), 'bad link is not echoed'); await p.close();
  });
  for (const [name, v] of [['corrupt', '{"levels":'], ['wrong types', '{"levels":{"vend":{"stars":99,"ways":["25,25",7,"25,10,5","<b>"]},"x":1},"purse":{"7":["4,2,1","9"]}}'], ['array', '[1]'], ['prototype', '{"__proto__":{"levels":{"vend":{"stars":3}}}}']]) jobs.push(async () => {
    const p = await open({ reducedMotion: 'reduce' }, '', `localStorage.setItem('coin-quest-v1', ${JSON.stringify(v)})`); const t = await text(p, '#wallTitle');
    ok(name === 'wrong types' ? /^1 of 31/.test(t) && (await p.$$('#levels .st .i')).length === 3 && /^1 of 4/.test(await text(p, '#pFound')) : /^0 of 31/.test(t), 'saved data, ' + name); await p.close();
  });
  jobs.push(async () => { const p = await open({ reducedMotion: 'reduce' }, '', "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}})"); ok(/cannot be saved/.test(await text(p, '#saveNote')), 'blocked storage explained'); for (const k of '432') await p.keyboard.press(k); ok(await p.isVisible('#result'), 'plays with storage blocked'); await p.close(); });
  jobs.push(async () => { // table, purse, proof, models, biographies
    const p = await open({ reducedMotion: 'reduce' }); await p.click('#dpGo'); ok(await text(p, '#dpTable .ans') === '10', 'table: 10 ways'); await p.fill('#dpCoins', '1, 5, 10, 25'); await p.fill('#dpT', '30'); await p.press('#dpT', 'Tab'); await p.click('#dpGo'); ok(await text(p, '#dpTable .ans') === '18', 'table: 18 ways');
    for (const s of [[4, 2, 1], [4, 1, 1, 1], [2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1]]) { if (await p.isEnabled('#pClear')) await p.click('#pClear'); for (const d of s) await p.click(`#pCoins [aria-label="Add coin ${d}"]`); } ok(/^4 of 4/.test(await text(p, '#pFound')) && /8, |2 × 2 × 2/.test(await text(p, '#pNote')), 'all purses of 7'); await p.click('#pClear'); for (const d of [3, 2, 1, 1]) await p.click(`#pCoins [aria-label="Add coin ${d}"]`); ok(/Not yet: 2 can be paid in 2 ways/.test(await text(p, '#pState')), 'first failure named');
    ok((await p.$$('#tA .fcard')).length === 7 && (await p.$$('#tB .fcard')).length === 7, 'proof 7 and 7'); await p.click('#tA .fcard:nth-child(3)'); await p.click('#tGo'); ok(/4 \+ 2 becomes 2 \+ 2 \+ 1 \+ 1/.test(await text(p, '#tSay')), 'turn'); await p.click('#tAll'); ok((await p.$$('.fcard em')).length === 14, 'pairs');
    ok((await p.$$('#gallery button')).length === 11, 'eleven people'); for (let i = 1; i <= 11; i++) { await p.click(`#gallery li:nth-child(${i}) button`); ok((await text(p, '#bioIn')).length > 400, 'biography ' + i); await (i % 2 ? p.keyboard.press('Escape') : p.click('#bioX')); ok(await p.evaluate(i => document.activeElement === document.querySelector(`#gallery li:nth-child(${i}) button`), i), 'focus returns ' + i); }
    await p.setViewportSize({ width: 390, height: 700 }); await p.click('#gallery li:nth-child(6) button'); await p.click('#bioNext'); ok(await p.$eval('#bio', e => e.scrollTop) === 0 && /Bellman/.test(await text(p, '#bioName')), 'next biography starts at the top'); await p.keyboard.press('Escape'); await p.setViewportSize({ width: 1280, height: 860 });
    await p.click('#tab-euler'); await p.click('#euGo'); await p.waitForFunction(() => /Only 11/.test(document.querySelector('#euN').textContent)); await p.click('#tab-hardy'); for (let i = 0; i < 10; i++) await p.click('#hrGo'); ok(/From term 5 on/.test(await text(p, '#hrM')), 'Rademacher');
    await p.click('#tab-macmahon'); await p.click('#mmGo'); await p.waitForSelector('#mmSeg button:enabled'); for (const [m, w] of [[5, '40 of 40'], [7, '28 of 28'], [11, '18 of 18']]) { await p.click(`[data-m="${m}"]`); ok(await text(p, '#mmV') === w, `pattern ${m}: ` + await text(p, '#mmV')); }
    await p.click('#tab-polya'); await p.click('#poGo'); await p.waitForFunction(() => document.querySelector('#poC').textContent === '292'); await p.click('#tab-kozen'); ok(/First failure at 6/.test(await text(p, '#kzN')), 'Kozen'); await p.click('#kzP button:nth-child(2)'); ok(/always optimal/.test(await text(p, '#kzN')), 'US coins'); await p.click('#tab-ono'); ok(await text(p, '#onD') === '32', 'digits'); await p.close();
  });
  jobs.push(async () => { // links and structure
    const p = await open(), r = await p.evaluate(() => ({ blank: [...document.querySelectorAll('a[target=_blank]')].filter(a => !/noopener/.test(a.rel) || !a.href.startsWith('https://')).length, dead: [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.querySelector(a.getAttribute('href'))).length, h1: document.querySelectorAll('h1').length, ids: [...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i), alt: [...document.images].filter(i => !i.hasAttribute('alt')).length, name: [...document.querySelectorAll('button,input')].filter(e => !(e.textContent.trim() || e.getAttribute('aria-label') || (e.labels && e.labels.length))).length }));
    ok(!r.blank, 'outside links safe'); ok(!r.dead, 'inside links work'); ok(r.h1 === 1, 'one h1'); ok(!r.ids.length, 'unique ids ' + r.ids); ok(!r.alt, 'alt text'); ok(!r.name, 'controls named ' + r.name); await p.close();
  });
  for (const w of [320, 360, 390, 600, 768, 1000, 1100, 1180, 1280, 1440, 1920]) jobs.push(async () => {
    const p = await open({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' }); for (const id of ['stamp', 'event', 'dollar']) { await p.click(`[data-id=${id}]`); for (const k of BEST[id]) await p.keyboard.press(k); }
    for (const t of ['', 'euler', 'hardy', 'macmahon', 'bellman', 'polya', 'kozen', 'ono']) {
      if (t) await p.click('#tab-' + t);
      const o = await p.evaluate(() => { const clip = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowX)) return true; return false; }; return [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.right > innerWidth + 1.5 || r.left < -1.5) && !clip(e) && !e.closest('.skip,.toast,.flag'); }).slice(0, 4).map(e => e.tagName + '.' + (e.getAttribute('class') || e.id)); });
      ok(!o.length, `width ${w} ${t}: overflow ${o}`);
      if (t) ok(await p.$$eval('.formal', a => a.every(e => e.scrollWidth <= e.clientWidth + 1)), `width ${w} ${t}: formula cut`);
    }
    const tiny = await p.evaluate(() => [...document.querySelectorAll('button,nav a,input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.mgrid') && (r.width < 24 || r.height < 24); }).map(e => e.id || e.className || e.textContent.slice(0, 12)).slice(0, 5)); ok(!tiny.length, `width ${w}: small targets ${tiny}`); await p.close();
  });
  let next = 0; const worker = async () => { while (next < jobs.length) { const job = jobs[next++]; try { await job(); } catch (e) { bad.push('crash: ' + String(e.message).slice(0, 300)); } } };
  await Promise.all(Array.from({ length: 6 }, worker));
  await b.close(); console.log(`${n} checks, ${bad.length} problems`); [...new Set(bad)].forEach(x => console.log(' -', x)); process.exit(bad.length ? 1 : 0);
})();
