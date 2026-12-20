# Color Trap

**[Play Color Trap](https://colortrap.paegle.dev/)**

A five-minute colour and shape game. Match a tile before the clock runs out. Play in English, Latvian or Russian.

Open `index.html` in a browser to play offline. No install, account, ads, analytics or backend. Online multiplayer and Android publishing are not part of this browser version.

## Plans

See the [roadmap and decisions](docs/ROADMAP.md) for Android, Google Play, optional sign-in, cloud progress, and Android–browser multiplayer. These features are planned, not shipped in the browser release.

## Check

Run `node --test tests/game.test.cjs` (Node.js 22+). The tests cover the board generator and rule transitions, streaks and the public build.

## Why this hosting

I use a VPS to experiment with publishing updates for this hobby project. The game runs entirely in the browser, so it can also be served by a static-file host or opened offline.

## Publish

Serve `index.html` and `social/` as static files over HTTPS. The live browser version is at `https://colortrap.paegle.dev/`. Update the absolute share URLs in `index.html` if changing the domain. After any inline JavaScript change, update the matching script hash in the HTML security policy; tests fail if they disagree. Do not copy deployment credentials into this repo.
