# Portfolio

The portfolio of [German Arrebola](https://github.com/Tifu0), a computer engineering student in Granada who directs and builds AI agents.

**[tifu0-portfolio.vercel.app](https://tifu0-portfolio.vercel.app)**, also [in Spanish](https://tifu0-portfolio.vercel.app/es).

[![The cover of the portfolio](<app/(en)/opengraph-image.jpg>)](https://tifu0-portfolio.vercel.app)

A swarm of agent cursors builds the page in front of the visitor. It is a scripted animation, with no live agents behind it. Underneath there is a static page that is complete without JavaScript, respects reduced motion and comes in two styles, Light and Dusk.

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
| `content/` | The texts of the page, one file per language, and the external links |
| `app/globals.css` | The two styles, as CSS custom properties |
| `app/(en)`, `app/(es)` | One root layout per language, so each has its own `lang` |
| `components/` | The cover, the sections and the interactive parts |
| `lib/swarm/` | The agents: cursors, the construction, the change of style, the crews of each section and the flock at the end |
| `lib/background.ts` | The silk behind the page, a WebGL shader |
| `lib/drawings.ts` | The project pictures, drawn on canvas |
| `lib/embers.ts` | How the picture of ALMENARA catches fire, one hexagon at a time |
| `lib/flight.ts` | How a card of the cover grows into its section |
| `lib/motion.ts`, `lib/theme.ts` | Whether the page moves and which style it has, and what the browser remembers |
| `public/` | The CV |
| `scripts/share-images.mjs` | Takes the images that show when someone shares the site |
| `tests/` | Construction, content, interaction, layout, metadata, accessibility and contrast |

To change something, start with the [guide](docs/GUIDE.md): it says what has to change together. [AGENTS.md](AGENTS.md) has the rules for the agents that work here.

## Publish it

Vercel publishes `main` after every merge. To host it elsewhere, set `SITE_URL` to the public address, such as `https://example.com`. On Vercel it is optional: without it, the site uses the production domain of the project.

Built with Next.js, TypeScript, Tailwind CSS, GSAP and Lenis, working with AI agents. The fonts have their own [licence](app/fonts/OFL.txt).
