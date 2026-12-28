import { gsap } from "gsap";
import type { Content } from "@/content/types";
import type { Home, Point } from "./cursor";

export type Box = { x: number; y: number; width: number; height: number };

/** The real parts of the cover that the agents build. */
export type Piece = "nav" | "title" | "lead" | "subtitle" | "cta" | "tile-0" | "tile-1" | "tile-2";
/** Their plain HTML versions, and two parts that belong to other places. */
export type RawPiece = "title" | "intro" | "cta" | "tile-0" | "tile-1" | "tile-2" | "about" | "nav";

export const PIECES: Piece[] = ["nav", "title", "lead", "subtitle", "cta", "tile-0", "tile-1", "tile-2"];
export const TILES = ["tile-0", "tile-1", "tile-2"] as const;

export type StageElements = {
  hero: HTMLElement;
  /** Empty for React: everything inside belongs to the swarm. */
  layers: HTMLElement;
  raw: HTMLElement;
  ask: HTMLElement;
  prompt: HTMLElement;
  button: HTMLButtonElement;
  orders: HTMLElement;
};

/** The cover as the agents see it: its parts, its coordinates and what is moving on it. */
export class Stage implements Home {
  private readonly animations = new Set<gsap.core.Animation>();
  /** Speeds up everything that starts from now on, so the choreography keeps its proportions. */
  pace = 1;

  constructor(
    readonly elements: StageElements,
    readonly content: Content,
  ) {}

  get layers() {
    return this.elements.layers;
  }
  get width() {
    return this.elements.hero.clientWidth;
  }
  get height() {
    return this.elements.hero.clientHeight;
  }

  piece(name: Piece) {
    return this.elements.hero.querySelector<HTMLElement>(`[data-piece="${name}"]`)!;
  }

  rawPiece(name: RawPiece) {
    return this.elements.raw.querySelector<HTMLElement>(`[data-raw="${name}"]`)!;
  }

  /** Box of an element, relative to the cover. Scrolling never changes it. */
  box(element: Element): Box {
    const own = element.getBoundingClientRect();
    const home = this.elements.hero.getBoundingClientRect();
    return { x: own.left - home.left, y: own.top - home.top, width: own.width, height: own.height };
  }

  /** A point inside an element, as fractions of its size. */
  point(element: Element, fractionX = 0.5, fractionY = 0.5): Point {
    const { x, y, width, height } = this.box(element);
    return [x + width * fractionX, y + height * fractionY];
  }

  /** Every animation goes through here, so that clear() can stop them all at any moment. */
  play<T extends gsap.core.Animation>(animation: T): T {
    this.animations.add(animation.timeScale(this.pace));
    animation.then(() => this.animations.delete(animation));
    return animation;
  }

  add(className: string, tag = "div") {
    const element = document.createElement(tag);
    element.className = className;
    this.layers.append(element);
    return element;
  }

  /** Leaves the finished cover, whatever was happening. */
  clear() {
    this.animations.forEach((animation) => animation.kill());
    this.animations.clear();
    this.pace = 1;
    this.layers.replaceChildren();
    const { raw, ask, prompt, button, orders } = this.elements;
    const touched = [...PIECES.map((name) => this.piece(name)), ...raw.children, ask, button, orders];
    gsap.set(touched, { clearProps: "all" });
    for (const name of TILES) this.piece(name).classList.remove("wire");
    delete this.piece("title").dataset.theme;
    raw.classList.remove("painted");
    prompt.textContent = "";
  }
}
