# Portfolio

The portfolio of [German Arrebola](https://github.com/Tifu0), a computer engineering student in Granada who directs and builds AI agents.

The page is static, in English (`/`) and Spanish (`/es`), with two styles: Light and Dusk. It opens as plain HTML and a swarm of agent cursors builds the cover in front of the visitor. The swarm is a scripted animation, with no live agents behind it.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

The tests run against the production build:

```bash
npx playwright install chromium
npm run build
npm test
```

`npm run lint` and `npm run typecheck` complete the checks that run on every pull request.

## Where things are

| Path | What it holds |
| --- | --- |
| `content/` | Every text of the site, one file per language |
| `app/globals.css` | The two styles, as CSS custom properties |
| `app/(en)`, `app/(es)` | One root layout per language, so each has its own `lang` |
| `components/` | The cover, the sections and the interactive parts |
| `lib/swarm/` | The agents: cursors, the construction, the change of style, the crews of each section and the flock at the end |
| `lib/background.ts` | The silk behind the page, a WebGL shader |
| `lib/drawings.ts` | The project pictures, drawn on canvas |
| `lib/embers.ts` | How the picture of ALMENARA catches fire, one hexagon at a time |
| `lib/flight.ts` | How a card of the cover grows into its section |
| `tests/` | Construction, content, interaction, layout, accessibility and contrast |

## Publish it

Set `SITE_URL` to the public address, such as `https://example.com`. On Vercel it is optional: without it, the site uses the production domain of the project.

The images for sharing are pictures of the cover. After changing it, take them again with `scripts/share-images.mjs`.

Built with Next.js, TypeScript, Tailwind CSS, GSAP and Lenis, working with AI agents.
