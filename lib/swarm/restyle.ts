import { gsap } from "gsap";
import { wipeBackground } from "@/lib/background";
import { blendTo, readSilk } from "@/lib/palette";
import type { Theme } from "@/lib/theme";
import { tryFonts } from "./build";
import { Cursor } from "./cursor";
import { TILES, type Stage } from "./stage";

/** Four agents repaint the page in another style. */
export function restyle(stage: Stage, theme: Theme, applyTheme: () => void, onComplete: () => void) {
  const { says } = stage.content.swarm;
  const title = stage.piece("title");
  const tiles = TILES.map((name) => stage.piece(name));
  const cta = stage.piece("cta");
  const silk = readSilk(theme);
  const timeline = stage.play(gsap.timeline({ onComplete }));
  const at = (time: number, action: () => void) => timeline.call(action, undefined, time);

  const crew = [
    { cursor: new Cursor(stage, "colour"), text: says.repaint, target: () => [stage.width * 0.72, stage.height * 0.3] as [number, number] },
    { cursor: new Cursor(stage, "type"), text: says.newFont, target: () => stage.point(title, 0.4, 0.8) },
    { cursor: new Cursor(stage, "projects"), text: says.redraw, target: () => stage.point(tiles[1], 0.5, 0.4) },
    { cursor: new Cursor(stage, "layout"), text: says.matchButton, target: () => stage.point(cta, 0.8, 0.6) },
  ];
  crew.forEach(({ cursor, text, target }, i) => {
    at(i * 0.06, () => {
      cursor.say(text);
      cursor.moveTo(target(), 0.7);
    });
    at(2 + i * 0.07, () => cursor.leave());
  });

  at(0.8, () => stage.play(wipeBackground(silk, 0.72, 0.3, 1.2)));
  tryFonts(timeline, title, ["light", "wide", "dusk"], 0.9, 0.17);
  at(1.15, () => {
    stage.play(blendTo(theme, 0.5));
    applyTheme();
  });
  timeline.fromTo(
    [...tiles, cta],
    { scale: 0.92 },
    { scale: 1, duration: 0.7, stagger: 0.06, ease: "elastic.out(1,.5)", immediateRender: false },
    1.2,
  );
  timeline.to({}, { duration: 0.1 }, 2.95);
}
