import { gsap } from "gsap";
import { setBackground, wipeBackground } from "@/lib/background";
import { blendTo, clearBlend, readSilk } from "@/lib/palette";
import type { Theme } from "@/lib/theme";
import { CAST, Cursor, type Point, type Role } from "./cursor";
import { TILES, type RawPiece, type Stage } from "./stage";

/** Until here German is still typing. Pressing Send jumps to this moment. */
export const SENT_AT = 2.39;

const SHADERS: Record<Theme, string> = {
  dusk: `// Background: silk at dusk, over Granada
float silk(vec2 p) {
  for (int i = 1; i < 5; i++)
    p += warp(p, float(i), time);
  return .5 + .5 * sin(p.x + p.y);
}
color = mix(night, coral, silk(uv));`,
  light: `// Background: silk in the morning, over Granada
float silk(vec2 p) {
  for (int i = 1; i < 5; i++)
    p += warp(p, float(i), time);
  return .5 + .5 * sin(p.x + p.y);
}
color = mix(sky, pink, silk(uv));`,
};

const CLOSED = "inset(0 100% 100% 0)";
const ROLLED = "inset(0 0 100% 0)";
const OPEN = "inset(0 0% 0% 0)";

/** Tries typefaces on the title and stays with the one of the style. */
export function tryFonts(timeline: gsap.core.Timeline, title: HTMLElement, trials: string[], start: number, step: number, onChange?: () => void) {
  [...trials, null].forEach((trial, i) =>
    timeline.call(
      () => {
        if (trial) title.dataset.theme = trial;
        else delete title.dataset.theme;
        onChange?.();
      },
      undefined,
      start + i * step,
    ),
  );
}

/** The choreography is written for 13 seconds and plays in less than 8. */
const PACE = 1.7;

/** The whole construction. The times are those of the master timeline, before PACE. */
export function build(stage: Stage, theme: Theme, onComplete: () => void) {
  const { swarm: texts, about } = stage.content;
  const { says } = texts;
  const { hero, prompt, button, ask, orders } = stage.elements;
  const title = stage.piece("title");
  const tiles = TILES.map((name) => stage.piece(name));
  const nav = stage.piece("nav");
  const cta = stage.piece("cta");
  const lead = stage.piece("lead");
  const subtitle = stage.piece("subtitle");

  stage.pace = PACE;
  clearBlend();
  setBackground(null);
  prompt.textContent = "";
  prompt.classList.add("typing");
  button.textContent = texts.send;

  const guides = stage.add("guides");
  guides.append(...Array.from({ length: 12 }, () => document.createElement("i")));
  const selection = stage.add("selection");
  selection.append(...Array.from({ length: 4 }, () => document.createElement("i")));
  const aboutCard = stage.add("about-card");
  const aboutTitle = document.createElement("b");
  aboutTitle.textContent = about.title;
  const aboutText = document.createElement("p");
  aboutText.textContent = about.summary;
  aboutCard.append(aboutTitle, aboutText);
  const code = stage.add("code-card", "pre");
  const note = stage.add("note");
  const agents = Object.fromEntries(
    (Object.keys(CAST) as Role[]).map((role) => [role, new Cursor(stage, role)]),
  ) as Record<Role, Cursor>;

  const timeline = stage.play(gsap.timeline({ onComplete }));
  const play = stage.play.bind(stage);
  const at = (time: number, action: () => void) => timeline.call(action, undefined, time);
  const show = (...elements: HTMLElement[]) => gsap.set(elements, { opacity: 1 });
  const hide = (...elements: HTMLElement[]) => gsap.set(elements, { opacity: 0 });
  const type = (element: HTMLElement, text: string, duration: number) => {
    const typed = { length: 0 };
    return gsap.to(typed, {
      length: text.length,
      duration,
      ease: "none",
      onUpdate: () => {
        element.textContent = text.slice(0, Math.round(typed.length));
      },
    });
  };
  // The target is worked out when the movement starts, because the page keeps changing.
  const go = (time: number, role: Role, target: () => Point, duration = 0.6, text?: string) =>
    at(time, () => {
      if (text !== undefined) agents[role].say(text);
      agents[role].moveTo(target(), duration);
    });
  const reveal = (element: HTMLElement, from: string, duration: number, ease: string) => {
    show(element);
    play(gsap.fromTo(element, { clipPath: from }, { clipPath: OPEN, duration, ease, clearProps: "clipPath" }));
  };

  // German asks.
  timeline.add(type(prompt, texts.prompt, 1.3), 0.7);
  go(1.1, "german", () => stage.point(button, 0.45, 0.5), 1);
  timeline.to(button, { scale: 0.9, duration: 0.09, yoyo: true, repeat: 1 }, 2.2);
  at(2.4, () => {
    prompt.classList.remove("typing");
    prompt.textContent = texts.working;
    button.textContent = texts.skip;
  });
  at(2.7, () => agents.german.leave());

  // The swarm arrives.
  const arrivals: [Role, string][] = [
    ["layout", says.readPage],
    ["type", says.readPage],
    ["colour", says.pickColours],
    ["projects", says.openRepos],
    ["copy", says.rewriteIntro],
    ["review", says.waitToReview],
    ["about", says.readCv],
  ];
  arrivals.forEach(([role, text], i) =>
    go(
      2.45 + i * 0.09,
      role,
      () => [stage.width * (0.2 + 0.62 * ((i * 0.37) % 1)), stage.height * (0.25 + 0.45 * ((i * 0.61) % 1))],
      0.8,
      text,
    ),
  );

  // Layout: they drag every piece of plain HTML to its place.
  timeline
    .set(guides, { opacity: 1 }, 3.3)
    .fromTo(guides.children, { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.03, ease: "power3.out" }, 3.3);
  const drag = (time: number, role: Role, name: RawPiece, target: Element, text?: string, inset: Point = [0, 0]) => {
    const element = stage.rawPiece(name);
    go(time, role, () => stage.point(element, 0.6, 0.6), 0.4, text);
    at(time + 0.45, () => {
      const start = stage.box(element);
      const end = stage.box(target);
      const [x, y] = [end.x + inset[0] - start.x, end.y + inset[1] - start.y];
      play(gsap.to(element, { x: `+=${x}`, y: `+=${y}`, duration: 0.7, ease: "power3.inOut" }));
      agents[role].moveTo(
        [start.x + start.width * 0.6 + x, start.y + start.height * 0.6 + y],
        0.7,
        "power3.inOut",
        "power3.inOut",
      );
    });
  };
  drag(3.3, "projects", "tile-0", tiles[0], says.placeProjects);
  drag(3.35, "layout", "title", title, says.placeTitle);
  drag(3.45, "copy", "intro", lead, says.moveIntro);
  drag(3.6, "review", "tile-2", tiles[2], says.helpOut);
  drag(3.8, "about", "about", aboutCard, says.moveAbout);
  drag(4.45, "projects", "tile-1", tiles[1]);
  drag(4.6, "layout", "nav", nav.querySelector('[href="#contact"]')!, says.moveLinks);
  // It lands where the text of the button will be.
  drag(4.75, "copy", "cta", cta.querySelector(".button")!, says.linkGithub, [22, 13]);

  // Type: it pulls the title to full size, then tries typefaces.
  const rawTitle = stage.rawPiece("title");
  const select = ({ x, y, width, height }: ReturnType<Stage["box"]>) => gsap.set(selection, { x, y, width, height });
  go(4.3, "type", () => stage.point(rawTitle, 1, 1), 0.4, says.sizeTitle);
  at(4.75, () => {
    const start = stage.box(rawTitle);
    const end = stage.box(title);
    const size = { scale: 1 };
    show(selection);
    play(
      gsap.to(size, {
        scale: Math.min(end.width / start.width, (end.height / start.height) * 1.1),
        duration: 0.85,
        ease: "power3.inOut",
        onUpdate: () => {
          const width = start.width * size.scale;
          const height = start.height * size.scale;
          gsap.set(rawTitle, { scale: size.scale });
          select({ ...start, width, height });
          agents.type.place([start.x + width - 4, start.y + height - 4]);
        },
      }),
    );
  });
  at(5.7, () => {
    hide(rawTitle);
    show(title);
    agents.type.say(says.tryFonts);
  });
  tryFonts(timeline, title, ["light", "wide", "kufi", "dusk", "wide"], 5.71, 0.21, () => select(stage.box(title)));
  at(6.9, () => agents.type.say(says.chooseFont));
  timeline.to(selection, { opacity: 0, duration: 0.2 }, 7.2);

  // Colour: it writes the shader, then runs it.
  go(3.5, "colour", () => stage.point(code, 0.05, 1), 0.5, says.writeShader);
  timeline
    .set(code, { opacity: 1 }, 3.7)
    .fromTo(code, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 3.7)
    .add(type(code, SHADERS[theme], 2.6), 3.95)
    .to(code, { opacity: 0, scale: 0.9, duration: 0.25 }, 7);
  at(6.7, () => agents.colour.say(says.runShader));
  at(7, () => {
    // The backdrop does not scroll with the cover, so this point is relative to the window.
    const [x, y] = agents.colour.position;
    const top = gsap.utils.clamp(-0.2, 1.2, (y + hero.getBoundingClientRect().top) / innerHeight);
    play(wipeBackground(readSilk(theme), x / innerWidth, top, 1.5));
  });
  at(7.35, () => {
    play(blendTo(theme, 0.5));
    stage.elements.raw.classList.add("painted");
  });
  go(8.2, "colour", () => [stage.width * 0.5, stage.height * 0.12], 0.7, says.letItMove);
  go(8.6, "type", () => stage.point(title, 0.55, 1), 0.6, says.kerning);

  // About me: its own agent sketches it and writes it.
  go(5.4, "about", () => stage.point(aboutCard, 0.9, 0.9), 0.45, says.sketchAbout);
  at(5.75, () => {
    aboutCard.classList.add("wire");
    reveal(aboutCard, CLOSED, 0.5, "power3.out");
  });
  go(7.6, "about", () => stage.point(aboutCard, 0.05, 0.35), 0.4, says.writeAbout);
  at(8, () => {
    hide(stage.rawPiece("about"));
    aboutCard.classList.remove("wire");
    reveal(aboutCard, ROLLED, 1.1, "power1.inOut");
    agents.about.moveTo(stage.point(aboutCard, 0.8, 0.95), 1.1, "sine.inOut", "power1.inOut");
  });
  // It does not belong on the cover, so the agent carries it down to its section.
  go(9.35, "about", () => stage.point(aboutCard, 0.5, 0.2), 0.4, says.aboutGoesDown);
  at(9.95, () => {
    const distance = stage.height - stage.box(aboutCard).y + 30;
    const [x, y] = agents.about.position;
    aboutCard.classList.add("held");
    agents.about.say(says.carryAbout);
    agents.about.moveTo([x, y + distance], 1.3, "none", "power2.in");
    play(gsap.to(aboutCard, { y: distance, duration: 1.3, ease: "power2.in" }));
  });

  // Projects: a wireframe first, then the drawing.
  const tileTexts = [says.drawNetwork, says.linkEcosystem, says.drawFires];
  tiles.forEach((tile, i) => {
    const time = 5.75 + i * 0.35;
    // The second one is left crooked on purpose, for the review.
    const rotation = i === 1 ? -5 : 0;
    go(time - 0.3, i === 2 ? "review" : "projects", () => stage.point(tile, 0.85, 0.8), 0.4, tileTexts[i]);
    at(time, () => {
      tile.classList.add("wire");
      reveal(tile, CLOSED, 0.45, "power3.out");
    });
    at(7.75 + i * 0.25, () => {
      tile.classList.remove("wire");
      hide(stage.rawPiece(TILES[i]));
      play(gsap.fromTo(tile, { scale: 0.94, rotation }, { scale: 1, rotation, duration: 0.6, ease: "elastic.out(1,.5)" }));
    });
  });

  // Copy.
  go(7.3, "copy", () => stage.point(lead, 0.1, 1), 0.4, says.rewriteIntro);
  at(7.8, () => {
    hide(stage.rawPiece("intro"));
    reveal(lead, ROLLED, 0.8, "power2.out");
    reveal(subtitle, ROLLED, 0.8, "power2.out");
    agents.copy.moveTo(stage.point(subtitle, 0.8, 1), 0.8);
  });
  go(8.7, "copy", () => stage.point(cta, 0.8, 0.7), 0.35, says.addButton);
  at(9, () => {
    hide(stage.rawPiece("cta"));
    show(cta);
    play(gsap.fromTo(cta, { scale: 0 }, { scale: 1, duration: 0.6, ease: "back.out(2.2)" }));
  });
  go(7.9, "layout", () => stage.point(nav, 0.86, 0.8), 0.5, says.finishMenu);
  at(8.4, () => {
    hide(stage.rawPiece("nav"));
    show(nav);
    play(gsap.fromTo(nav, { y: -30 }, { y: 0, duration: 0.5, ease: "back.out(2)" }));
  });
  timeline.to(guides, { opacity: 0, duration: 0.4 }, 8.6);

  // Review: one agent spots the crooked tile, another one fixes it.
  go(9.1, "review", () => stage.point(tiles[1], 0.6, 0.1), 0.5, says.review);
  at(9.6, () => {
    const [x, y] = stage.point(tiles[1], 0.1, 0);
    note.textContent = texts.crooked;
    gsap.set(note, { x: Math.min(x, stage.width - note.offsetWidth - 12), y: y - 52 });
  });
  timeline.fromTo(note, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 9.62);
  go(9.9, "projects", () => stage.point(tiles[1], 0.95, 0.3), 0.45, says.onIt);
  at(10.4, () => play(gsap.to(tiles[1], { rotation: 0, duration: 0.7, ease: "elastic.out(1,.45)" })));
  at(10.7, () => {
    note.textContent = texts.fixed;
    gsap.set(note, { x: Math.min(+gsap.getProperty(note, "x"), stage.width - note.offsetWidth - 12) });
  });
  timeline.to(note, { opacity: 0, duration: 0.25 }, 11.7);

  // German approves.
  at(10.9, () => {
    prompt.textContent = texts.finished;
    button.textContent = texts.approve;
  });
  go(11, "german", () => stage.point(button, 0.45, 0.5), 0.8);
  timeline.to(button, { scale: 0.88, duration: 0.1, yoyo: true, repeat: 1 }, 11.95);
  (["layout", "type", "colour", "projects", "copy", "review", "german"] as const).forEach((role, i) =>
    at(12.1 + i * 0.07, () => agents[role].leave()),
  );
  timeline
    .to(ask, { opacity: 0, scale: 0.96, duration: 0.25 }, 12.4)
    .fromTo(orders, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.8)" }, 12.6)
    .to({}, { duration: 0.4 });

  return timeline;
}
