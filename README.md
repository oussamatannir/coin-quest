# Coin Quest

A website you play to learn the theory of partitions. The machine owes you 40 cents. Which coins do you take, how many ways are there, and why does "biggest coin first" sometimes fail?

Every coin is a rod as long as its value, so an amount is a length to fill exactly. The same picture then carries the mathematics, from Leibniz in 1674 to Bruinier and Ono in 2011.

![A dollar paid with two 50-cent rods, and a wall of the ways to change a dollar](docs/play.jpg)

| Four rivals race you | Working models of eight moments in history |
| --- | --- |
| ![Four strategies on the same level, with a race report](docs/rivals.jpg) | ![Euler's product cancelling down to a few terms](docs/models.jpg) |

## What is in it

- **Eight levels** on coins, boxes, stamps, servers, tables and tablets, with stars, hints, a choice of nine guides and a wall that collects every way you find.
- **Four rivals**: a greedy cashier, a random rookie, a penny counter and a dynamic programming planner, with a written report of each race.
- **The perfect purse**: choose coins so that every amount can be paid in exactly one way.
- **Bellman's table**, filled cell by cell with your own coins.
- **A proof you can turn**: conjugate partitions, matched in pairs.
- **Eight models**: Leibniz, Euler, Hardy and Ramanujan, MacMahon's table, Bellman, Pólya, Kozen and Zaks, and Ono.
- **Eleven short biographies**, each with its sources.
- **Your own puzzle**, shared as a link.

It works on phones, tablets and laptops, by touch, mouse or keyboard, and it respects the reduced-motion setting.

## Run it

Needs [Node.js](https://nodejs.org) 22 or newer. There is nothing to install or build.

```sh
node tests/serve.mjs
```

Then open http://127.0.0.1:8110/.

## How it works

Plain HTML, CSS and JavaScript, with no framework, no build step and no requests to other sites.

| File | What it does |
| --- | --- |
| `site/js/maths.js` | All the mathematics, as pure functions: counting, fewest coins, greedy, partitions, conjugation |
| `site/js/game.js` | Levels, hints, stars, the wall and the rivals |
| `site/js/minds.js` | The eight historical models |
| `site/js/table.js`, `turn.js`, `purse.js`, `own.js` | Bellman's table, the proof, the perfect purse, your own puzzle |
| `site/js/people.js`, `data.js` | Biographies, levels and guides |
| `vercel.json` | Security headers for the live site |
| `tools/` | Scripts that engraved the portraits and drew the icons and share picture |

Numbers are computed in the browser. Large partition numbers use `BigInt`, so p(1000) is exact.

## Tests

```sh
node --test tests/maths.test.mjs

npm install --no-save playwright-core@1.66.1
node tests/serve.mjs                              # leave this running
node tests/browser.cjs http://127.0.0.1:8110/     # in a second terminal
```

The first file checks the mathematics against published values and an independent count: 31 ways to make 40 cents, 292 to change a dollar, p(200) = 3,972,999,029,388. The second plays the site in a real browser: every level, saved progress, damaged saves, bad links, and eleven screen widths from 320 to 1920 pixels. It uses Microsoft Edge; set `BROWSER_CHANNEL=chrome` for Chrome.

## Privacy and safety

No accounts, cookies, analytics or server code. Progress stays in the visitor's browser. See [SECURITY.md](SECURITY.md).

## Limits

- Bellman's table goes up to 30 and your own puzzle up to 100, so that every way can be drawn.
- Lines spoken by the guides were written for the game and are not real quotations, except "You are scientists, figure it out!"

## Credits

Created by [Oussama Tannir](https://github.com/oussamatannir). It grew out of a team paper for MATH 456, Topics in Mathematics, at Beirut Arab University, taught by Dr. Mohamad N. Nasser, whose name and photograph appear with his permission.

The references are listed at the foot of the site. The portraits are redrawn from Wikimedia Commons: public domain, except George Pólya by Thane Plambeck, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The fonts are Besley and Libre Franklin, under the [SIL Open Font License](site/fonts/OFL.txt).

There is no open-source licence yet. You are welcome to read the code, but please ask before reusing it.
