# Coin Quest

A website you play to learn the theory of partitions: fill an exact amount with coins, count every way to do it, and see why "biggest coin first" sometimes fails.

**Play it: https://coin-quest-math.vercel.app/**

![Playing two levels as Euler: 25 + 10 + 5 fills 40 cents, 3 + 3 fills 6, then four rivals race and the greedy cashier needs one coin too many](docs/images/play.gif)

**First visit?** Read the [guide](docs/GUIDE.md). **Want to run it?** See [quick start](#quick-start) or the [how-to recipes](docs/HOW-TO.md). **Curious about the code?** See the [architecture](docs/ARCHITECTURE.md).

Every coin is a rod as long as its value, so an amount is a length to fill exactly. The same picture then carries the mathematics, from Leibniz in 1674 to Bruinier and Ono in 2011.

## Background

Coin Quest was developed at the request of Dr. Mohamad N. Nasser, Assistant Professor of Mathematics at Beirut Arab University, as supporting material for his course MATH 456, Topics in Mathematics. Its purpose is to help explain the theory of partitions: students can try each idea on a concrete example, then read the formula and its source.

## Features

- **Eight levels** on coins, boxes, stamps, servers, tables and tablets, with stars, hints and a choice of nine guides.
- **A wall of ways** that collects every combination you find.
- **Four rivals**: a greedy cashier, a random rookie, a penny counter and a dynamic programming planner, with a written report of each race.
- **The perfect purse**: choose coins so that every amount can be paid in exactly one way.
- **Bellman's table**, filled cell by cell with your own coins.
- **A proof you can turn**: conjugate partitions, matched in pairs.
- **Eight discoveries** with a working model of each, and **eleven short biographies** with their sources.
- **Your own puzzle**, shared as a link.
- **Works by touch, mouse or keyboard**, on phones and laptops. It follows the reduced-motion setting, and a switch pauses all movement.

## Screenshots

| A level, solved with the fewest coins | The race against four rivals |
| --- | --- |
| ![Forty cents filled by rods of 25, 10 and 5, with three stars](docs/images/win.jpg) | ![Four lanes of rods, a podium and a written race report](docs/images/rivals.jpg) |
| **Bellman's table** | **A proof you can turn** |
| ![A table of counts for the coins 1, 2 and 5, ending in 10 ways to make 10](docs/images/table.jpg) | ![The diagram of 4 + 2 turned into 2 + 2 + 1 + 1, with both cards highlighted](docs/images/proof.jpg) |
| **Eight discoveries** | **Eleven mathematicians** |
| ![Euler's product with only eleven terms left after multiplying forty factors](docs/images/discoveries.jpg) | ![The biography of Srinivasa Ramanujan beside the list of names](docs/images/mathematicians.jpg) |

![Four phone screens: choosing a guide, a solved level, the proof and a biography](docs/images/phone.jpg)

## Quick start

You need [Node.js](https://nodejs.org) 22 or newer. There is nothing to install or build.

```sh
git clone https://github.com/oussamatannir/coin-quest.git
cd coin-quest
node tests/serve.mjs
```

Then open http://127.0.0.1:8110/. Press Ctrl + C in the terminal to stop it.

## How it works

Plain HTML, CSS and JavaScript, with no framework, no build step and no requests to other sites.

```mermaid
flowchart TD
  A[Address, such as #play or #minds/euler] --> M[main.js shows one section]
  D[data.js: levels, guides, biographies] --> G
  M --> G[Section code: game, table, proof, purse, discoveries]
  Q[maths.js: pure functions] --> G
  G --> P[Rods, tables and charts on the page]
  G <--> S[(Progress in this browser)]
```

| Files | What they do |
| --- | --- |
| `site/js/maths.js` | All the shared mathematics, as pure functions: counting, fewest coins, greedy, partitions, conjugation |
| `site/js/data.js` | Levels, guides and biographies |
| `site/js/game.js` | Levels, hints, stars, the wall and the rivals |
| `site/js/minds.js` | The eight discoveries |
| `site/js/main.js` | Moving between the eleven sections |
| `vercel.json` | Security headers for the live site |
| `tests/`, `tools/` | Tests and local server; scripts for the portraits, icons and share picture |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers every file and the reasons behind the main choices.

## Tests

```sh
node --test tests/maths.test.mjs

npm install --no-save playwright-core@1.66.1
node tests/serve.mjs                              # leave this running
node tests/browser.cjs http://127.0.0.1:8110/     # in a second terminal
```

The first file checks the mathematics against published values and an independent count: 31 ways to make 40 cents, 292 to change a dollar, p(200) = 3,972,999,029,388. The second plays the site in Microsoft Edge: every level, saved progress, damaged saves, bad links, and screen widths from 320 to 1920 pixels. [GitHub Actions](.github/workflows/tests.yml) runs both on every push.

## Limits

- Bellman's table goes up to 30 and your own puzzle up to 100, so that every way can be drawn.
- Progress stays in one browser. It does not move to another device.
- Lines spoken by the guides were written for the game and are not real quotations, except "You are scientists, figure it out!"
- The site is in English only.

## Credits

Made by [Oussama Tannir](https://github.com/oussamatannir).

## More

- [Guide](docs/GUIDE.md): every section from start to finish, with pictures
- [How-to recipes](docs/HOW-TO.md): run, test, share a puzzle, add a level, fix common problems
- [Architecture](docs/ARCHITECTURE.md): the parts, the data between them, and why
- [Notices](NOTICES.md): portrait sources and font licences
- [Security](SECURITY.md): how to report a problem privately
- [MIT licence](LICENSE): free to use, change and share
- [Partitions](https://mathworld.wolfram.com/Partition.html) and the [change-making problem](https://en.wikipedia.org/wiki/Change-making_problem): background reading
