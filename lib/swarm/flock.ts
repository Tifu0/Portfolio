import { gsap } from "gsap";
import { Cursor, type Home, type Point, type Role } from "./cursor";

const ROLES: Role[] = ["layout", "type", "colour", "projects", "copy", "review", "about"];
const PHONE_WIDTH = 768;
/** On a phone there is only room for a few above the title. */
const PHONE_FLOCK = 3;

/** Distance to the pointer while they surround it. It opens up on a link, so that it can be read. */
const RING = 100;
const RING_ON_LINK = 165;
/** Where the one that takes an order waits, next to the pointer. */
const AT_HAND: Point = [26, 34];
/** Closer than this, two cursors push each other away. */
const PERSONAL_SPACE = 80;
/** How hard the pointer pulls. The first one reacts at once and the rest trail behind it. */
const PULL = { first: 190, last: 75, idle: 14 };
/** Speed they get when the visitor clicks. */
const SCATTER = 1100;
/** While the pointer is on the text, they step back. */
const FADED = "0.7";

/** Whether the point is on a line of text, and not just in the empty part of its paragraph. */
function isOnText(element: Element | null | undefined, x: number, y: number) {
  if (!element) return false;
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()].some(
    ({ left, right, top, bottom }) => x >= left && x <= right && y >= top && y <= bottom,
  );
}

type Bird = { cursor: Cursor; position: Point; speed: Point; aim: number };

/**
 * The swarm at the end of the page. It surrounds the pointer and points at it,
 * and on a link one agent comes to help. Each cursor hangs from its place by a
 * spring and is pushed by its neighbours. They only exist while the section is
 * on screen.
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
  /** In window coordinates, because scrolling also moves the section under the pointer. */
  let mouse: Point | undefined;
  let link: Element | null = null;
  let helper: Bird | undefined;

  /** The pointer in the coordinates of the section, if it is inside. */
  const findPointer = (): Point | undefined => {
    if (!mouse) return;
    const box = section.getBoundingClientRect();
    const [x, y] = [mouse[0] - box.left, mouse[1] - box.top];
    return y >= 0 && y <= height ? [x, y] : undefined;
  };

  /** Where a cursor wants to be. */
  const place = (i: number, time: number, pointer?: Point): Point => {
    const share = i / birds.length;
    if (pointer) {
      if (birds[i] === helper) return [pointer[0] + AT_HAND[0], pointer[1] + AT_HAND[1]];
      const angle = share * Math.PI * 2 + time * 0.6;
      const ring = link ? RING_ON_LINK : RING;
      return [pointer[0] + Math.cos(angle) * ring * 1.3, pointer[1] + Math.sin(angle) * ring];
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
    const pointer = findPointer();
    birds.forEach((bird, i) => {
      const { position, speed } = bird;
      const [x, y] = place(i, time, pointer);
      const pull = pointer
        ? PULL.first + ((PULL.last - PULL.first) * i) / Math.max(1, birds.length - 1)
        : PULL.idle;
      // A little less than what would stop it dead, so it overshoots slightly.
      const drag = 1.6 * Math.sqrt(pull);
      let [forceX, forceY] = [(x - position[0]) * pull, (y - position[1]) * pull];
      for (const other of birds) {
        if (other === bird) continue;
        const [awayX, awayY] = [position[0] - other.position[0], position[1] - other.position[1]];
        const distance = Math.hypot(awayX, awayY) || 1;
        if (distance > PERSONAL_SPACE) continue;
        const push = ((PERSONAL_SPACE - distance) / distance) * pull * 0.6;
        forceX += awayX * push;
        forceY += awayY * push;
      }
      const slow = Math.exp(-drag * step);
      speed[0] = (speed[0] + forceX * step) * slow;
      speed[1] = (speed[1] + forceY * step) * slow;
      position[0] += speed[0] * step;
      position[1] += speed[1] * step;
      bird.cursor.place(position);

      // The arrow at rest already points up and to the left, which is -135 degrees.
      const direction = pointer && Math.atan2(pointer[1] - position[1], pointer[0] - position[0]);
      const target = direction === undefined ? 0 : (direction * 180) / Math.PI + 135;
      const turn = ((((target - bird.aim) % 360) + 540) % 360) - 180;
      bird.aim += turn * (1 - Math.exp(-step * 14));
      bird.cursor.aim(bird.aim);
    });
  };

  const attend = (hovered: Element | null) => {
    if (hovered === link) return;
    link = hovered;
    const pointer = link && findPointer();
    // The closest one takes the order.
    const distance = ({ position }: Bird) =>
      pointer ? Math.hypot(position[0] - pointer[0], position[1] - pointer[1]) : 0;
    helper = pointer ? [...birds].sort((a, b) => distance(a) - distance(b))[0] : undefined;
    birds.forEach((bird) => bird.cursor.say(bird === helper ? onIt : ""));
  };

  const handleMove = ({ clientX, clientY, pointerType, target }: PointerEvent) => {
    if (pointerType !== "mouse") return;
    mouse = [clientX, clientY];
    if (!birds.length) return;
    const over = section.contains(target as Node) ? (target as Element) : null;
    layers.style.opacity = isOnText(over?.closest("h2, p"), clientX, clientY) ? FADED : "";
    attend(over?.closest("a") ?? null);
  };
  const handleLeave = () => {
    mouse = undefined;
    layers.style.opacity = "";
    attend(null);
  };
  const handlePress = ({ pointerType }: PointerEvent) => {
    const pointer = pointerType === "mouse" && findPointer();
    if (!pointer) return;
    for (const { position, speed } of birds) {
      const [awayX, awayY] = [position[0] - pointer[0], position[1] - pointer[1]];
      const distance = Math.hypot(awayX, awayY) || 1;
      speed[0] += (awayX / distance) * SCATTER;
      speed[1] += (awayY / distance) * SCATTER;
    }
  };

  const gather = () => {
    if (birds.length) return;
    birds = ROLES.slice(0, width < PHONE_WIDTH ? PHONE_FLOCK : ROLES.length).map((role) => {
      const cursor = new Cursor(home, role);
      return { cursor, position: cursor.edge, speed: [0, 0], aim: 0 };
    });
    gsap.ticker.add(update);
  };
  const dismiss = () => {
    gsap.ticker.remove(update);
    birds = [];
    link = null;
    helper = undefined;
    layers.replaceChildren();
  };

  const sizes = new ResizeObserver(() => {
    [width, height] = [section.clientWidth, section.clientHeight];
  });
  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? gather() : dismiss()));
  const root = document.documentElement;
  sizes.observe(section);
  visibility.observe(section);
  addEventListener("pointermove", handleMove, { passive: true });
  root.addEventListener("pointerleave", handleLeave);
  section.addEventListener("pointerdown", handlePress);

  return () => {
    sizes.disconnect();
    visibility.disconnect();
    removeEventListener("pointermove", handleMove);
    root.removeEventListener("pointerleave", handleLeave);
    section.removeEventListener("pointerdown", handlePress);
    dismiss();
  };
}
