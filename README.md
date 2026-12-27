# Coin Quest

**Play it: https://coin-quest-math.vercel.app/**

A website you play to learn the theory of partitions. The machine owes you 40 cents. Which coins do you take, how many ways are there, and why does "biggest coin first" sometimes fail?

## Background

Coin Quest was developed at the request of Dr. Mohamad N. Nasser, Assistant Professor of Mathematics at Beirut Arab University, as supporting material for his course MATH 456, Topics in Mathematics. Its purpose is to help explain the theory of partitions: students can try each idea on a concrete example, then read the formula and its source.

## The idea

Every coin is a rod as long as its value, so an amount is a length to fill exactly. The same picture then carries the mathematics, from Leibniz in 1674 to Bruinier and Ono in 2011.

![The opening screen: choose one of nine mathematicians as your guide](docs/start.jpg)

| A level, solved with the fewest coins | Eight discoveries you can try |
| --- | --- |
| ![Forty cents paid with three coins drawn as rods](docs/play.jpg) | ![Euler's product cancelling down to a few terms](docs/models.jpg) |

## What is in it

The site is eleven short sections with a Next button, starting with the choice of a mathematician who then plays beside you. One gold button glows at a time: the next thing to press.

- **Eight levels** on coins, boxes, stamps, servers, tables and tablets, with stars, hints, a choice of nine guides and a wall that collects every way you find.
- **Four rivals**: a greedy cashier, a random rookie, a penny counter and a dynamic programming planner, with a written report of each race.
- **The perfect purse**: choose coins so that every amount can be paid in exactly one way.
- **Bellman's table**, filled cell by cell with your own coins.
- **A proof you can turn**: conjugate partitions, matched in pairs.
- **Eight models**: Leibniz, Euler, Hardy and Ramanujan, MacMahon's table, Bellman, Pólya, Kozen and Zaks, and Ono.
- **Eleven short biographies**, each with its sources.
- **Your own puzzle**, shared as a link.

It works on phones, tablets and laptops, by touch, mouse or keyboard, and it respects the reduced-motion setting. A switch in the menu pauses all movement.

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
| `site/js/people.js`, `apps.js`, `data.js` | Biographies, real-life uses, levels and guides |
| `site/js/main.js` | Moving between the sections |
| `site/js/feel.js` | The gold cue, the coins that circle a portrait, and the motion switch |
| `site/js/scenes.js` | The small moving scene behind each level |
| `vercel.json` | Security headers for the live site |
| `tools/` | Scripts that crop the portraits and draw the icons and share picture |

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

Created by [Oussama Tannir](https://github.com/oussamatannir). It grew out of a team paper written for the course. The name and photograph of Dr. Nasser appear with his permission.

The references are listed in the last section of the site. The portraits come from Wikimedia Commons, cropped and toned: public domain, except George Pólya by Thane Plambeck, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The fonts are Besley and Libre Franklin, under the [SIL Open Font License](site/fonts/OFL.txt).

There is no open-source licence yet. You are welcome to read the code, but please ask before reusing it.
