# Architecture

The [README](../README.md#how-it-works) has the overview. This page covers the parts, the data that moves between them, and the reasons behind the main choices.

## The parts

Everything a visitor receives is in `site/`. The scripts load in this order and share one global object, `CQ`.

| File in `site/js/` | Job |
| --- | --- |
| `maths.js` | Pure functions: ways, fewest coins, greedy, partitions, exact p(n), conjugation, perfect purses, checks on a visitor's puzzle |
| `core.js` | Page helpers, saved progress, colours, and `rod()`, which draws every piece on the site |
| `data.js` | Levels, guides and biographies |
| `feel.js` | The gold cue, the coins around a portrait, sparks, the motion switch |
| `scenes.js` | The moving background of each level |
| `game.js` | Levels, tray, hints, stars, the wall of ways, the rivals |
| `own.js` | A visitor's own puzzle and its link |
| `apps.js` | Real-life settings |
| `purse.js`, `table.js`, `turn.js` | The perfect purse, Bellman's table, the proof |
| `minds.js`, `people.js` | The eight discoveries and the eleven biographies |
| `main.js` | Shows one section at a time. It runs last and starts the game |

Outside `site/`: `tests/` holds the tests and a local server, `tools/` the scripts that made the pictures, and `vercel.json` the headers of the live site.

## How a level is played

```mermaid
flowchart TD
  L[Level from data.js] --> A["maths.js: every way, fewest coins"]
  A --> T[Empty tray and an empty wall]
  T --> C[Visitor presses a coin]
  C --> F{Does it fit?}
  F -- too long --> O[Show the overshoot] --> C
  F -- fits --> E{Tray full?}
  E -- no --> C
  E -- yes --> W[Stars, a row on the wall, the formula]
  W --> S[(Saved in the browser)]
  W --> R[The rivals race on the same level]
```

A level stores only its pieces and its target. The number of ways, the minimum, the hints, the wall and the rivals are all computed from those two. That is why a visitor's own puzzle gets the same treatment as a built-in level.

A way is stored as its pieces from large to small, such as `25,10,5`. Two orders of the same coins give the same text, so they count once.

## The mathematics

| Question | Method | Function |
| --- | --- | --- |
| How many ways? | Bellman's recurrence, one coin at a time | `countWays` |
| What is the fewest? | Dynamic programming over every smaller amount | `minCoins` |
| What does "biggest first" do? | The greedy rule, which reports when it is stuck | `greedy` |
| Which ways? | Recursion over the coins, at most 400 results | `allWays` |
| What is p(n) exactly? | Euler's pentagonal recurrence with `BigInt` | `partsBig` |
| Which purses are perfect? | Ordered factorisations of n + 1 | `solutions` |

The tests compare these with published values, and with a second method written in the test file. For example, the perfect purses from the factorisations must equal the ones found by trying every partition.

## How data moves

**The address chooses the section.** `main.js` reads the part after `#`: `#play`, `#minds/euler`, `#ideas/polya`, or `#p=1.3.4-6` for a puzzle. Back, reload, bookmarks and shared links therefore work without a server.

**Progress stays in the browser.** Stars, found ways, perfect purses and the motion setting are kept in the `localStorage` slot `coin-quest-v1`. On loading, every saved way is compared with the list of real ways for that level, and anything else is dropped. A damaged or edited save cannot break the page.

**The colours come from one place.** `tone()` gives each piece its colour, so a 5 looks the same in the tray, on the wall and in a rival's lane.

## Why it is built this way

**No framework and no build step.** The files in the repository are the files the visitor gets. There is nothing to compile or keep up to date, and the page can be served from any static host.

**One section at a time.** Each idea fits a laptop screen without scrolling, and the next step is always one button. The browser tests check this at five laptop sizes.

**Rods in place of round coins.** Length equals value, so "fills the amount exactly" is something you can see. The same drawing works for boxes, stamps and tables.

**Mathematics kept apart from the page.** `maths.js` never touches the page, so Node.js can test it directly in a few seconds.

**A canvas for the wall.** A dollar has 292 ways. Drawing them on one canvas is lighter than thousands of page elements. A plain list next to it serves screen readers.

**Decoration that can be switched off.** Moving scenes hold no information. One class on the page stops all of them, and the reduced-motion setting turns it on from the start.

## Security

- There is no server code, account, cookie or analytics, and the page contacts no other site.
- The content policy in `vercel.json` allows only the site's own files and refuses inline scripts and styles. Templates carry their styles in a `data-s` attribute, which `core.js` applies through the page's own interface.
- What a visitor types is reduced to whole numbers before it is used. A puzzle link must match one strict pattern and is never printed back.
- The local server listens on 127.0.0.1 only and refuses paths outside `site/`.

[SECURITY.md](../SECURITY.md) explains how to report a problem.
