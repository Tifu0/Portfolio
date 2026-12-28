import { gsap } from "gsap";
import { Cursor, type Home, type Point, type Role } from "./cursor";

const ROLES: Role[] = ["layout", "type", "colour", "projects", "copy", "review", "about"];
const PHONE_WIDTH = 768;
/** On a phone there is only room for a few above the title. */
const PHONE_FLOCK = 3;

/** Distance to the pointer while they circle it. */
const RING = 130;
/** Where the one that takes an order waits, next to the pointer. */
const AT_HAND: Point = [26, 34];
/** Closer than this, two cursors push each other away. */
const PERSONAL_SPACE = 95;

type Bird = { cursor: Cursor; position: Point; speed: Point };

/**
 * The swarm at the end of the page. It circles the pointer over the empty part of
 * the section and leaves the text alone, but on a link one agent comes to help.
 * Each cursor is pulled towards its place and pushed by its neighbours. They only exist while the section is on screen.
 */
export function mountFlock(layers: HTMLElement, onIt: string) {
  const section = layers.parentElement!;
  let [width, height] = [section.clientWidth, section.clientHeight];
  const home: Home = {
    layers,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    play: (animation) => animation,
  };
  let birds: Bird[] = [];
  let pointer: Point | undefined;
  let link: Element | null = null;
  let overText = false;
  let helper: Bird | undefined;

  /** Where a cursor wants to be. */
  const place = (i: number, time: number): Point => {
    const share = i / birds.length;
    if (pointer && birds[i] === helper) return [pointer[0] + AT_HAND[0], pointer[1] + AT_HAND[1]];
    if (pointer && !overText) {
      const angle = share * Math.PI * 2 + time * 0.5;
      return [pointer[0] + Math.cos(angle) * RING * 1.25, pointer[1] + Math.sin(angle) * RING];
    }
    if (width < PHONE_WIDTH) {
      return [
        width * (0.06 + share * 0.9) + Math.sin(time * 0.7 + i * 2) * 10,
        height * 0.06 + Math.cos(time * 0.9 + i * 1.7) * 14,
      ];
    }
    // Nobody is giving orders: they draw a slow figure of eight next to the title.
    const angle = share * Math.PI * 2 + time * 0.35;
    return [width * 0.78 + Math.cos(angle) * width * 0.14, height * 0.45 + Math.sin(angle * 2) * height * 0.22];
  };

  const update = (time: number, delta: number) => {
    // After a pause, for example in another tab, the step would be too long.
    const step = Math.min(delta, 40) / 1000;
    birds.forEach((bird, i) => {
      const { position, speed } = bird;
      const [x, y] = place(i, time);
      let [forceX, forceY] = [(x - position[0]) * 14, (y - position[1]) * 14];
      for (const other of birds) {
        if (other === bird) continue;
        const [awayX, awayY] = [position[0] - other.position[0], position[1] - other.position[1]];
        const distance = Math.hypot(awayX, awayY) || 1;
        if (distance > PERSONAL_SPACE) continue;
        const push = ((PERSONAL_SPACE - distance) / distance) * 22;
        forceX += awayX * push;
        forceY += awayY * push;
      }
      const drag = Math.exp(-step * 5);
      speed[0] = (speed[0] + forceX * step) * drag;
      speed[1] = (speed[1] + forceY * step) * drag;
      position[0] += speed[0] * step;
      position[1] += speed[1] * step;
      bird.cursor.place(position);
    });
  };

  const handleMove = ({ clientX, clientY, pointerType, target }: PointerEvent) => {
    if (pointerType !== "mouse") return;
    const box = section.getBoundingClientRect();
    pointer = [clientX - box.left, clientY - box.top];
    overText = !!(target as Element).closest("h2, p");
    const hovered = (target as Element).closest("a");
    if (hovered === link) return;
    link = hovered;
    // The closest one takes the order.
    const [x, y] = pointer;
    const distance = ({ position }: Bird) => Math.hypot(position[0] - x, position[1] - y);
    helper = link ? [...birds].sort((a, b) => distance(a) - distance(b))[0] : undefined;
    birds.forEach((bird) => bird.cursor.say(bird === helper ? onIt : ""));
  };
  const handleLeave = () => {
    pointer = undefined;
    link = null;
    helper = undefined;
    birds.forEach(({ cursor }) => cursor.say(""));
  };

  const gather = () => {
    if (birds.length) return;
    birds = ROLES.slice(0, width < PHONE_WIDTH ? PHONE_FLOCK : ROLES.length).map((role) => {
      const cursor = new Cursor(home, role);
      return { cursor, position: cursor.edge, speed: [0, 0] };
    });
    gsap.ticker.add(update);
  };
  const dismiss = () => {
    gsap.ticker.remove(update);
    birds = [];
    helper = undefined;
    layers.replaceChildren();
  };

  const sizes = new ResizeObserver(() => {
    [width, height] = [section.clientWidth, section.clientHeight];
  });
  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? gather() : dismiss()));
  sizes.observe(section);
  visibility.observe(section);
  section.addEventListener("pointermove", handleMove);
  section.addEventListener("pointerleave", handleLeave);

  return () => {
    sizes.disconnect();
    visibility.disconnect();
    section.removeEventListener("pointermove", handleMove);
    section.removeEventListener("pointerleave", handleLeave);
    dismiss();
  };
}
