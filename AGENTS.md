<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## This project

A static one-page portfolio, live at https://tifu0-portfolio.vercel.app. Every merge into `main` publishes it.

- Read `docs/GUIDE.md` before adding or removing a section, a project, a style, a drawing or an external link, replacing the CV, or changing the cover: it lists every place that has to change together.
- Page texts live in `content/en.ts` and `content/es.ts`. Change both together. The guide lists the few texts that live elsewhere.
- German's phone number appears in the downloadable CV and nowhere else on the site.
- Do not say that a project was written by hand: they are built with AI agents. ALMENARA is a team project, so do not credit German with a specific part.
- Do not invent figures. The ones on the page come from the repositories of the projects: check them there before changing them. The PortfolioMaster drawings are illustrative and show no values.
- Colours and fonts of a style belong in `app/globals.css` only. The canvas drawings read them from there.
- The server HTML must stay complete and readable without JavaScript.
- With `prefers-reduced-motion`, show the finished page and the button that builds it. That button remembers the choice.
- `data-build` on `<html>` marks a cover that is not finished. It must always end up removed, also if the scripts fail.
- Cursors use coordinates relative to the cover, never `position: fixed`, so scrolling cannot displace them.
- Start animations with `stage.play()`, so that skipping can stop them. Elements inside `.swarm-layers` belong to the swarm, not to React.
- About me is built on the cover and carried down. It must not stay there.
- `data-waiting` marks a block of a section that its crew has not built yet. Only JavaScript sets it, so the default is always the finished section.
- Everything that moves outside the cover needs a still version for `prefers-reduced-motion`, runs on `gsap.ticker` and stops when it is off screen.
- Cursors at the end of the page (`lib/swarm/flock.ts`) go behind the text, and fade while the pointer is on it.
- Before a pull request: `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`.
