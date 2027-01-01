<p align="center">
  <img src="public/assets/img/brand/voidstrap-256.webp" width="96" alt="Voidstrap logo" />
</p>

<h1 align="center">Voidstrap Website</h1>

<p align="center">
  The source of <a href="https://voidstrapp.pages.dev">voidstrapp.pages.dev</a>, the home of
  <a href="https://github.com/KloBraticc/Voidstrap">Voidstrap</a>.
</p>

<p align="center">
  <a href="https://voidstrapp.pages.dev">Website</a> ·
  <a href="https://voidstrapp.pages.dev/news">News</a> ·
  <a href="https://voidstrapp.pages.dev/changelog">Changelog</a> ·
  <a href="https://wiki.voidstrapp.pages.dev">Wiki</a> ·
  <a href="https://github.com/KloBraticc/Voidstrap">Voidstrap</a>
</p>

## How it works

Every page is plain HTML made ahead of time by [Astro](https://astro.build), with its styles and small scripts inside the page. There is no framework in the browser, so a page needs one request plus fonts and pictures. [Cloudflare Pages](https://pages.cloudflare.com) hosts it, and the code in `functions` runs the voting API and fills the news, mods and invite pages.

No trackers beyond Cloudflare's cookie free analytics, and no external fonts.

## Commands

You need [Node.js](https://nodejs.org) 22.23.4 or newer. Run `npm install` once.

| Command | What it does |
| --- | --- |
| `npm run dev` | Edit pages with live reload |
| `npm run build` | Build the site into `dist` |
| `npm run check` | Check the built pages, links and the API the app uses |
| `npm run preview` | Run the built site with its API, headers and redirects, like Cloudflare |
| `npm run deploy` | Build, check and publish to voidstrapp.pages.dev |

Voting works in `npm run preview` after `npx wrangler d1 migrations apply voidstrap-mod-votes --local` and with a `.dev.vars` file that sets `VOTE_RATE_SECRET`, `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET`. Use the [Turnstile test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

## Common changes

| Change | Where |
| --- | --- |
| Links, menu, footer and install commands | `src/data/site.js` |
| Icons | `src/data/icons.js` |
| Text and look of a page | `src/pages` |
| Colors, fonts and buttons | `src/styles/global.css` |
| Opening animations | `src/styles/opening.css`. `data-open` makes an element rise when the page opens, `data-open="2"` two steps later, and `data-open-each` does it for its children one by one |
| News posts | [VoidstrapNews-](https://github.com/KloBraticc/VoidstrapNews-), they appear by themselves |
| Changelog | The [release notes](https://github.com/KloBraticc/Voidstrap/releases) on GitHub, they appear by themselves |
| Mods | [voidstrap-mods-library](https://github.com/KloBraticc/voidstrap-mods-library), they appear by themselves |
| Old links and short links | `public/_redirects` |
| Security and cache headers | `public/_headers`, and the page policy in `astro.config.mjs` |
| Cloudflare settings | `wrangler.jsonc` |

A new file in `src/pages` is a new page. Put pictures in `src/assets` so the build shrinks them, and files that need a fixed address in `public`.

## News

`/news` lists `feed.json` from VoidstrapNews-, the same feed as the app, and `/news/<id>` shows one post. New posts show up within a few minutes without a deploy. Pictures must be hosted on `raw.githubusercontent.com`. The build makes small copies of them, and newer pictures load in full size until the next deploy. A post without a picture shows `src/assets/no-picture.svg`.

A post that links to a Voidstrap release also shows what changed in it, from the next deploy on.

## Changelog

`/changelog` is made from the release notes on GitHub. The build saves all of them in the page and the browser adds newer ones, so a release shows up without a deploy.

Write the notes with `## Added`, `## Improved`, `## Fixed` and `## Removed`, and a `###` title for every topic below them. The page leaves out Links, Credits, Thanks, Dependencies and What's Next.

## Voting

`/api/mod-votes` holds the likes of mods and news posts, `/api/game-of-the-month` the monthly game vote. Both use the D1 database `voidstrap-mod-votes`, the `VOTE_RATE_SECRET` and `TURNSTILE_SECRET` Pages secrets and a Cloudflare Turnstile widget.

- Every vote must pass Turnstile. A mod accepts at most 60 changes a minute and 1000 a day, and voting pauses site wide for five minutes after more than 300 votes in a minute.
- Each network has one vote per mod. The server only stores a keyed hash of the network address, never the address or a location.
- A vote link opened outside the app asks first, so a shared link cannot spend someone's vote.
- Game of the Month follows UTC months. Voting closes 48 hours before the month ends, a vote cannot be changed, ties go to the game that got there first, and a game needs more than 65,000 visits, which the server reads from Roblox.
- The winner sits out the next month and can win again after that. The server leaves it out of the list, refuses votes for it and skips it when it picks the winner, so old app versions follow the rule too.
- The voter hash of Game of the Month uses a different key every month, so votes cannot be linked between months or to mod votes.

The app reads both addresses with the User-Agent `Voidstrap/<version>` and opens `/vote`, which ends on `/vote/done` with the result in the address. `npm run check` fails when that changes.

## Limits

`functions/_middleware.js` limits every route per network and blocks repeat offenders of the API for 15 minutes. Automated clients cannot use the API.

## Folders

| Path | What lives there |
| --- | --- |
| `src` | Pages, components, styles and data |
| `functions` | The API and the pages filled on request |
| `migrations` | The voting database |
| `public` | Installers, headers, redirects and icons, copied as they are |
| `scripts` | The checks |
| `server` | A small [Rust](https://www.rust-lang.org) server for the static pages, run `cargo run` in it after a build |
| `wiki` | The [wiki](https://wiki.voidstrapp.pages.dev), built with Astro Starlight |

To publish the wiki, run `npm ci`, `npm run build` and `npx wrangler pages deploy dist --project-name voidstrapp --branch wiki` in `wiki`.

## Security

Every page has a strict Content Security Policy, HSTS preload and a locked down Permissions Policy.

Found a security problem? Please report it privately through [GitHub security advisories](https://github.com/KloBraticc/Voidstrap/security/advisories/new) instead of opening an issue.

## Contributing

Issues and pull requests are welcome. Keep changes small and focused, and run `npm run build` and `npm run check` before opening a pull request.

## License

[MIT](license)
