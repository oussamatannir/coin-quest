# How-to recipes

Commands start in the `coin-quest` folder.

- [Run it on your computer](#run-it-on-your-computer)
- [Test the mathematics](#test-the-mathematics)
- [Test the site in a browser](#test-the-site-in-a-browser)
- [Share a puzzle](#share-a-puzzle)
- [Clear your progress](#clear-your-progress)
- [Add a level](#add-a-level)
- [Draw the icons and share picture again](#draw-the-icons-and-share-picture-again)
- [Put it online](#put-it-online)
- [Fix common problems](#fix-common-problems)

## Run it on your computer

Needs [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/oussamatannir/coin-quest.git
cd coin-quest
node tests/serve.mjs
```

Open http://127.0.0.1:8110/. The server answers this computer only, and sends the same security headers as the live site. After changing a file, reload the page. Press Ctrl + C to stop.

To use another port:

```sh
node tests/serve.mjs 9000
```

## Test the mathematics

```sh
node --test tests/maths.test.mjs
```

It needs nothing but Node.js and takes a few seconds.

## Test the site in a browser

The tests drive Microsoft Edge through [Playwright](https://playwright.dev). Install the small package that does it, once:

```sh
npm install --no-save playwright-core@1.66.1
```

Start the server in one terminal:

```sh
node tests/serve.mjs
```

Run the tests in a second one:

```sh
node tests/browser.cjs http://127.0.0.1:8110/
```

They end with a line such as `1334 checks, 0 problems`. To use Chrome instead of Edge, set `BROWSER_CHANNEL` first:

| Terminal | Command |
| --- | --- |
| macOS or Linux | `export BROWSER_CHANNEL=chrome` |
| PowerShell | `$env:BROWSER_CHANNEL = 'chrome'` |

To run only a quarter of the checks, name the package and the part:

```sh
node tests/browser.cjs http://127.0.0.1:8110/ playwright-core 1/4
```

## Share a puzzle

Open **Play**, press **Your own puzzle**, type the coins and the target, then press **Copy link**. You can also write the link yourself: the coins from small to large with dots between them, a dash, then the target.

```
https://coin-quest-math.vercel.app/#p=3.5.8-30
```

A puzzle needs two to five different coins from 1 to 50, a target from 2 to 100, and between 1 and 400 ways. A link that breaks a rule opens level 1 instead.

## Clear your progress

Open **Play**, choose the **Ways** tab, press **Clear progress**, then **Clear**.

## Add a level

1. Add an entry to `CQ.LEVELS` in `site/js/data.js`:

   ```js
   { id: 'tiles', kind: 'box', title: 'The long shelf', goal: 'Fill 12',
     story: 'Boards come in lengths of 3, 4 and 5. Fill a shelf of exactly 12.',
     coins: [3, 4, 5], T: 12, unit: '', app: 'Cutting boards',
     labels: ['Board lengths', 'Shelf'], done: 'Shelf full' }
   ```

   `kind` decides how the pieces look: `coin`, `box`, `stamp`, `server`, `table` or `pill`. Coins go from small to large.

2. Add the expected numbers to `want` in `tests/maths.test.mjs`, in the order ways, fewest, greedy. Use `null` when greedy gets stuck:

   ```js
   tiles: [3, 3, null]
   ```

3. Run `node --test tests/maths.test.mjs`. It counts the ways a second time with a different method, so a wrong number fails.

4. The browser tests expect eight levels. Add the shortest solution to `BEST` in `tests/browser.cjs`, as the keys you would press, and raise the counts of level buttons and stars.

The level appears in the level list and under **Real life** on its own.

## Draw the icons and share picture again

After changing `site/img/icon.svg` or `tools/share_image.html`:

```sh
npm install --no-save playwright-core@1.66.1
node tools/make_images.cjs playwright-core
```

This overwrites the PNG icons and `share.jpg` in `site/img/`.

## Put it online

The `site/` folder is the whole website, so any host for static files can serve it. On [Vercel](https://vercel.com/docs/project-configuration/vercel-json), `vercel.json` points to that folder and sends the security headers. On another host, set the same headers there. Change the address in the `<head>` of `site/index.html` to your own.

## Fix common problems

| Problem | Fix |
| --- | --- |
| `node` is not recognised | Install [Node.js](https://nodejs.org), then open a new terminal |
| `EADDRINUSE` when the server starts | Port 8110 is taken. Use another: `node tests/serve.mjs 9000` |
| `Cannot find module 'playwright-core'` | Run `npm install --no-save playwright-core@1.66.1` in the `coin-quest` folder |
| The browser tests cannot find Edge | Install Edge, or set `BROWSER_CHANNEL` as shown [above](#test-the-site-in-a-browser) |
| The browser tests stop with `ERR_CONNECTION_REFUSED` | Start the server in another terminal first |
| Nothing moves | Press **Play motion** in the menu. The site starts still when your device asks for reduced motion |
| "Progress cannot be saved in this browser" | The browser blocks storage, often in a private window. The game still works |
