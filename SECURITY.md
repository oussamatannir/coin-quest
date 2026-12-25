# Security

Coin Quest is a static website: HTML, CSS and plain JavaScript files. It has no accounts, no server code, no database, no cookies and no analytics, and it makes no requests to other sites. Progress is saved only in the visitor's own browser and can be cleared with one button.

- `vercel.json` sends a strict Content Security Policy: only this site's own files may run or load, inline scripts are refused, and other sites cannot place the page in a frame.
- A puzzle link holds only numbers. Anything outside that one format is ignored. Saved progress is checked in the same way before it is used.
- `node --test tests/maths.test.mjs` and `tests/browser.cjs` cover both rules.

Found a problem? Please report it privately with **Report a vulnerability** on this repository's Security tab, not in a public issue. This is a student project maintained in spare time, so replies may take a few days. Only the latest version is maintained.
