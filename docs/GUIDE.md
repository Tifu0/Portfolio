# Guide for changing the site

What has to change together, and how the moving parts fit. The rules that apply to every change are in [AGENTS.md](../AGENTS.md).

## How the page works

The server sends the finished page as static HTML. JavaScript then hides parts of it and has the agents build them. Anything that fails on the way leaves the finished page.

**The cover.** A script in `<head>` (`buildScript` in `lib/motion.ts`) sets `data-build="pending"` on `<html>` before the first paint. The `Director` (`lib/swarm/director.ts`) changes it to `running`, plays the choreography of `lib/swarm/build.ts` and removes it. If the scripts have not arrived after 6 seconds, the first script removes it.

The cover opens already built when:

- the address has a hash, such as `/#about`;
- the visitor has just changed the language;
- the system asks for reduced motion and the visitor has never pressed "Watch it being built".

Skipping, resizing the width of the window, or moving the keyboard focus into the cover finishes it at once.

**The sections.** Each section has blocks marked `data-block`. `lib/swarm/crews.ts` sets `data-waiting` on those below the window, and two cursors build them as the visitor arrives.

**The colours.** `app/globals.css` defines each style. CSS, the WebGL silk (`lib/background.ts`) and the canvas drawings (`lib/drawings.ts`) read it from there.

**What the browser remembers.** `theme` and `motion` in `localStorage`, `skip-build` in `sessionStorage`. There are no cookies, analytics or server code.

## Recipes

### Change a text

Edit `content/en.ts` and `content/es.ts`. These texts live elsewhere:

| Text | Where |
| --- | --- |
| The 404 page, in both languages | `app/global-not-found.tsx` |
| "German Arrebola" and "ALMENARA" on the cover | `components/hero.tsx`, `components/swarm-stage.tsx` |
| Names of the agents | `CAST` in `lib/swarm/cursor.ts` |
| The code the colour agent types | `SHADERS` in `lib/swarm/build.ts` |
| Description of the sharing images | `opengraph-image.alt.txt` in `app/(en)` and `app/(es)/es` |
| Name and university for search engines | `components/home-page.tsx`, `lib/metadata.ts` |

If the text is on the cover, take the sharing images again.

### Add or remove a section

1. Its type in `content/types.ts`, and its texts in both languages.
2. The component in `components/sections.tsx`, with an `id` and `data-block` on each block: `heading`, `summary`, `facts`, `links` or `picture`.
3. Its place in `components/home-page.tsx`.
4. Its two agents in `CREWS` (`lib/swarm/crews.ts`), under the same `id`.
5. The tests: headings in `content.spec.ts` (the list, and the count without JavaScript), ids in `sections.spec.ts`, and selectors of `lowContrast` in `layout.spec.ts`.

A project with a card on the cover also needs an entry in `tiles` (`components/hero.tsx`), a raw link in `components/swarm-stage.tsx`, and its `tile-N` in `PIECES`, `TILES` and the types of `lib/swarm/stage.ts`. The choreography in `build.ts` is timed for three cards.

### Add or change an external link

Addresses are in `content/links.ts`. Use `ExternalLink`, which opens another tab and says so to screen readers. `content.spec.ts` counts the external links of the page: update the number.

### Replace the CV

Overwrite `public/German_Arrebola_CV.pdf`, keeping the name. Both languages link to the same file, and the Spanish page says that it is in English. Check that its figures match those of the page.

### Change or add a style

1. Its custom properties in `app/globals.css`. Colours that the drawings read must be hex. `--title-width` and `--title-width-stacked` are the width of the name in em, and they change with the font.
2. For a new style: `THEMES` and `getTheme()` in `lib/theme.ts`, its name in `styles` in `content/`, and its `SHADERS` entry in `lib/swarm/build.ts`.
3. For a new font: the file in `app/fonts/`, its entry in `app/fonts.ts`, its licence in `app/fonts/OFL.txt`, and its variable in `FONTS` (`lib/swarm/director.ts`).

`layout.spec.ts` measures the contrast of every style in `THEMES`.

### Change the drawings

They are in `lib/drawings.ts` and mounted by `components/drawing.tsx`. The parts of PortfolioMaster are HTML buttons over the canvas: `ecosystemLayout()` and `.ecosystem-part` in `globals.css` hold the same formula, and `PART_ANGLES` has one angle for each entry of `portfolioMaster.parts`, in the same order.

### Take the sharing images again

After any visible change to the cover:

```bash
npm run build
npm run start -- --port 3100
```

In another terminal, `node scripts/share-images.mjs`. It overwrites `opengraph-image.jpg` of both languages. The cursors in the picture are written in the script.

## Facts that go out of date

| Fact | Where | When to check it |
| --- | --- | --- |
| Third year | `hero.subtitle` | Every September |
| Graduates in 2028 | `about.studies` | If the plan changes |
| Looking for a summer 2027 internship | `meta.description`, `hero.subtitle`, `contact.summary` | When he finds one |
| Kinds of model, test suites, specs, merged pull requests and MNIST accuracy | `aiFromScratch`, `howIWork.proof` | When AI from Scratch grows |
| 300+ tickers, 22 markets, 1,400+ tests and supported brokers | `portfolioMaster` | When PortfolioMaster changes |
| 1.5M+ detections, four regions and 14-day forecast | `almenara` | If ALMENARA changes |
| Names of the coding agents | `CAST`, `scripts/share-images.mjs` | When a product changes its name |

## Checks and publishing

`.github/workflows/ci.yml` runs lint, types, build and the tests on every pull request. Vercel publishes `main` on its own.

The tests run only in Chromium, against the production build, so run `npm run build` before `npm test`. Most of them use reduced motion. `build.spec.ts` and `sections.spec.ts` turn motion on. Safari and Firefox are not covered: look at the page there after changing animations, view transitions or WebGL.

`next.config.ts` sends the security headers. The site cannot be shown inside a frame of another site.
