import { gsap } from "gsap";
export type Point = [x: number, y: number];

/** The area a cursor lives in: the cover, or one section. */
export type Home = {
  readonly layers: HTMLElement;
  readonly width: number;
  readonly height: number;
  play<T extends gsap.core.Animation>(animation: T): T;
};

type Look = { name: string; colour: string; text: string; outline?: string };

/** One well-known coding agent for each job, with the name it uses today. */
export const CAST = {
  layout: { name: "Claude", colour: "#e2683c", text: "#1b0d05" },
  type: { name: "Codex", colour: "#111827", text: "#ffffff" },
  colour: { name: "Antigravity", colour: "#f2a33a", text: "#231400" },
  projects: { name: "Cursor", colour: "#1c7c54", text: "#ffffff" },
  copy: { name: "Copilot", colour: "#c23a6b", text: "#ffffff" },
  review: { name: "Devin", colour: "#4b55d6", text: "#ffffff" },
  about: { name: "OpenCode", colour: "#0b7f99", text: "#ffffff" },
  german: { name: "German", colour: "#ffffff", text: "#14202b", outline: "#14202b" },
} satisfies Record<string, Look>;

export type Role = keyof typeof CAST;

/** Where each cursor waits outside the cover, as fractions of its size. */
const EDGES: Record<Role, Point> = {
  layout: [-0.1, 0.2],
  type: [0.35, -0.15],
  colour: [1.05, 0.15],
  projects: [1.05, 0.7],
  copy: [-0.1, 0.75],
  review: [0.7, 1.1],
  about: [-0.1, 0.45],
  german: [0.5, 1.1],
};

/**
 * One labelled cursor. Its coordinates are relative to its home and never to
 * the window, so scrolling cannot move it out of place.
 */
export class Cursor {
  readonly element = document.createElement("div");
  private readonly doing = document.createElement("small");
  private readonly label = document.createElement("span");
  private labelWidth = 0;

  constructor(
    private readonly home: Home,
    private readonly role: Role,
  ) {
    const { name, colour, text, outline = "#ffffff" }: Look = CAST[role];
    this.element.className = "cursor";
    this.element.style.setProperty("--cursor", colour);
    this.element.style.setProperty("--cursor-text", text);
    this.element.innerHTML = `<svg width="24" height="26" viewBox="0 0 24 26"><path d="M2 2l19 9-8.3 2.7L9 22z" fill="${colour}" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    this.label.append(name, this.doing);
    this.element.append(this.label);
    home.layers.append(this.element);
    const [x, y] = this.edge;
    gsap.set(this.element, { x, y });
    this.say("");
  }

  get edge(): Point {
    const [x, y] = EDGES[this.role];
    // The label needs room to leave the cover too.
    const left = x < 0 ? -200 : x > 1 ? this.home.width + 200 : this.home.width * x;
    return [left, this.home.height * y];
  }

  get position(): Point {
    return [+gsap.getProperty(this.element, "x"), +gsap.getProperty(this.element, "y")];
  }

  say(text: string) {
    this.doing.textContent = text;
    this.labelWidth = this.label.offsetWidth;
    this.turn();
  }

  /** The label goes to the left of the arrow when it would not fit on the right. */
  turn = () => {
    const [x] = this.position;
    this.element.classList.toggle("turned", x + this.labelWidth + 24 > this.home.width);
  };

  place([x, y]: Point) {
    gsap.set(this.element, { x, y });
    this.turn();
  }

  /** Turns the arrow around its tip. At 0 degrees it points up and to the left, like any cursor. */
  aim(degrees: number) {
    this.element.firstElementChild!.setAttribute("style", `transform-origin:2px 2px;rotate:${degrees.toFixed(1)}deg`);
  }

  /** Moves x and y with different eases, which gives a hand-like arc. */
  moveTo([x, y]: Point, duration: number, easeX = "power3.inOut", easeY = "power2.inOut") {
    const { element, home } = this;
    gsap.killTweensOf(element, "x,y");
    home.play(gsap.to(element, { x, duration, ease: easeX, onUpdate: this.turn }));
    home.play(gsap.to(element, { y, duration, ease: easeY }));
  }

  leave() {
    this.say("");
    this.moveTo(this.edge, 0.8);
  }
}
