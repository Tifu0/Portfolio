import { gsap } from "gsap";
import type { SwarmTexts } from "@/content/types";
import { Cursor, type Home, type Role } from "./cursor";

/** Who builds each section: the first cursor takes the texts and the second one the picture. */
const CREWS: Record<string, [Role, Role]> = {
  work: ["projects", "colour"],
  portfoliomaster: ["copy", "projects"],
  hackathon: ["review", "colour"],
  "how-i-work": ["copy", "review"],
  about: ["about", "layout"],
};

/** Blocks wait until they are this far into the window. */
const TRIGGER = "-20%";

const SAYS = {
  heading: "setHeading",
  summary: "writeSummary",
  facts: "listFacts",
  links: "addLinks",
  picture: "placePicture",
} as const satisfies Record<string, keyof SwarmTexts["says"]>;

const finishBlock = (block: HTMLElement) => delete block.dataset.waiting;

/**
 * One cursor with a queue of blocks. It is never interrupted halfway through a
 * movement, and if the visitor leaves the section, the queue completes on its own.
 */
class Hand {
  private readonly queue: HTMLElement[] = [];
  private cursor?: Cursor;
  private farewell?: gsap.core.Tween;
  private busy = false;

  constructor(
    private readonly crew: Crew,
    private readonly role: Role,
    private readonly fromRight: boolean,
  ) {}

  add(block: HTMLElement) {
    this.queue.push(block);
    if (!this.busy) this.next();
  }

  private next = (): void => {
    const { crew } = this;
    if (!crew.visible) this.queue.splice(0).forEach(finishBlock);
    const block = this.queue.shift();
    this.busy = !!block;
    if (!block) return this.leave();
    // The keyboard may have asked for it already.
    if (!("waiting" in block.dataset)) return this.next();

    const { x, y, width, height } = crew.box(block);
    const top = y + Math.min(height * 0.6, height - 8);
    const cursor = this.arrive(top);
    const pace = this.queue.length ? 0.65 : 1;
    const end = x + Math.min(width, crew.width * 0.82) * 0.9;
    cursor.say(crew.texts[SAYS[block.dataset.block as keyof typeof SAYS]]);
    cursor.moveTo([x + 4, top], 0.42 * pace, "power2.inOut", "sine.inOut");
    crew.play(
      gsap
        .timeline({ onComplete: this.next })
        .call(finishBlock, [block], 0.36 * pace)
        .call(() => cursor.moveTo([end, top], 0.55 * pace, "sine.inOut"), undefined, 0.43 * pace)
        .to({}, { duration: 0.02 }, pace),
    );
  };

  private arrive(top: number) {
    this.farewell?.kill();
    if (!this.cursor) {
      this.cursor = new Cursor(this.crew, this.role);
      this.cursor.place([this.fromRight ? this.crew.width + 30 : -60, top + 60]);
    }
    gsap.set(this.cursor.element, { opacity: 1 });
    return this.cursor;
  }

  private leave() {
    const { cursor } = this;
    if (!cursor) return;
    this.farewell = this.crew.play(
      gsap.to(cursor.element, {
        opacity: 0,
        x: "+=30",
        duration: 0.4,
        delay: 0.7,
        onComplete: () => {
          cursor.element.remove();
          this.cursor = undefined;
        },
      }),
    );
  }
}

/** The two cursors of a section, in the coordinates of that section. */
class Crew implements Home {
  readonly layers = document.createElement("div");
  private readonly animations = new Set<gsap.core.Animation>();
  private readonly blocks: HTMLElement[];
  private readonly observer: IntersectionObserver;

  constructor(
    private readonly section: HTMLElement,
    [writer, painter]: [Role, Role],
    readonly texts: SwarmTexts["says"],
  ) {
    this.layers.className = "swarm-layers";
    this.layers.setAttribute("aria-hidden", "true");
    section.append(this.layers);
    section.addEventListener("focusin", this.handleFocus);

    const text = new Hand(this, writer, false);
    const picture = new Hand(this, painter, true);
    // The endless margin on top also reports the blocks that a jump leaves behind.
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          const block = target as HTMLElement;
          this.observer.unobserve(block);
          (block.dataset.block === "picture" ? picture : text).add(block);
        }
      },
      { rootMargin: `1000000px 0px ${TRIGGER} 0px` },
    );
    this.blocks = [...section.querySelectorAll<HTMLElement>("[data-block]")];
    // What the visitor is already reading, for example after opening a link to a section, stays.
    for (const block of this.blocks) {
      if (block.getBoundingClientRect().top < innerHeight) continue;
      block.dataset.waiting = "";
      this.observer.observe(block);
    }
  }

  get width() {
    return this.section.clientWidth;
  }
  get height() {
    return this.section.clientHeight;
  }
  get visible() {
    const { top, bottom } = this.section.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  }

  box(block: HTMLElement) {
    const own = block.getBoundingClientRect();
    const home = this.section.getBoundingClientRect();
    return { x: own.left - home.left, y: own.top - home.top, width: own.width, height: own.height };
  }

  play<T extends gsap.core.Animation>(animation: T): T {
    this.animations.add(animation);
    animation.then(() => this.animations.delete(animation));
    return animation;
  }

  destroy() {
    this.observer.disconnect();
    this.section.removeEventListener("focusin", this.handleFocus);
    this.animations.forEach((animation) => animation.kill());
    this.layers.remove();
    this.blocks.forEach(finishBlock);
  }

  /** The keyboard does not wait for the cursors. */
  private handleFocus = (event: FocusEvent) => {
    const block = (event.target as Element).closest<HTMLElement>("[data-block]");
    if (block) finishBlock(block);
  };
}

let crews: Crew[] = [];
let texts: SwarmTexts["says"] | undefined;

function stop() {
  crews.forEach((crew) => crew.destroy());
  crews = [];
}

function start(says: SwarmTexts["says"]) {
  crews = Object.entries(CREWS).flatMap(([id, roles]) => {
    const section = document.getElementById(id);
    return section ? [new Crew(section, roles, says)] : [];
  });
}

/** Leaves the sections waiting to be built as the visitor scrolls. */
export function mountCrews(says: SwarmTexts["says"]) {
  texts = says;
  start(says);
  return () => {
    texts = undefined;
    stop();
  };
}

/** "Build it again" also takes the sections back to the start. Call it from the top of the page. */
export function restartCrews() {
  if (!texts) return;
  stop();
  start(texts);
}
