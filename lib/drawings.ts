/**
 * The project pictures, drawn on a 2D canvas. Every function takes the time in
 * seconds, so the same code gives a still frame or an animation.
 */
type Context = CanvasRenderingContext2D;
type RGB = readonly [number, number, number];

export type Palette = {
  ink: RGB;
  ground: RGB;
  primary: RGB;
  secondary: RGB;
};

export type DrawingName = "network" | "ecosystem" | "fires" | "branches";

/** Where the pointer is on the drawing. `strength` goes from 0 to 1 as it arrives and leaves. */
export type Pointer = { x: number; y: number; strength: number };

export type Frame = {
  context: Context;
  width: number;
  height: number;
  time: number;
  palette: Palette;
  /** 0 to 1, how far the drawing has put itself together. */
  assembly: number;
  pointer: Pointer;
};

export type EcosystemOptions = {
  /** Index of the part shown in the core. */
  part: number;
  /** Leaves room for the HTML buttons that name each part. */
  labelled: boolean;
  /** 0 to 1, how far the core has opened. */
  reveal?: number;
};

const TAU = Math.PI * 2;

const rgba = ([r, g, b]: RGB, alpha = 1) => `rgba(${r},${g},${b},${alpha})`;

/**
 * Accepts #rgb, because the production build shortens colours like #ffffff,
 * and rgb(), which is what GSAP writes while it blends two styles.
 */
export function parseColour(value: string): RGB {
  const colourText = value.trim();
  if (!colourText.startsWith("#")) {
    const [r, g, b] = (colourText.match(/[\d.]+/g) ?? [0, 0, 0]).map(Number);
    return [r, g, b];
  }
  const hex = colourText.slice(1);
  const digits = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
  const colour = parseInt(digits, 16);
  return [colour >> 16, (colour >> 8) & 255, colour & 255];
}

/** Reads the active style from the CSS custom properties in globals.css. */
export function readPalette(element: Element): Palette {
  const styles = getComputedStyle(element);
  const read = (name: string) => parseColour(styles.getPropertyValue(name));
  return {
    ink: read("--ink"),
    ground: read("--ground"),
    primary: read("--draw-1"),
    secondary: read("--draw-2"),
  };
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Goes a little too far and comes back. */
const easeBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

function dot(context: Context, x: number, y: number, radius: number) {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
}

const NETWORK_LAYERS = [9, 7, 5, 3];

/**
 * The 784-256-128-10 network of AI from Scratch, thinned out so it reads at any
 * size. It assembles layer by layer: the neurons fly in and then they connect.
 */
export function drawNetwork({ context, width, height, time, palette, assembly, pointer }: Frame) {
  const reach = height * 0.22;
  const arrival = (layer: number, i: number) => clamp((assembly - layer * 0.17 - i * 0.012) / 0.32);
  const connected = (layer: number) => easeOut(clamp((assembly - 0.3 - layer * 0.17) / 0.32));

  const layers = NETWORK_LAYERS.map((count, layer) =>
    Array.from({ length: count }, (_, i): [number, number] => {
      let x = width * (0.12 + (0.76 * layer) / 3);
      let y = height * (0.5 + (i - (count - 1) / 2) * (0.8 / 9));
      // They come in from a wide spiral.
      const away = 1 - easeOut(arrival(layer, i));
      const angle = i * 2.4 + layer + away * 2.5;
      x += Math.cos(angle) * away * width * 0.4;
      y += Math.sin(angle) * away * height * 0.5;
      // And they lean towards the pointer.
      const [toX, toY] = [pointer.x - x, pointer.y - y];
      const pull = 0.3 * pointer.strength * Math.exp(-(toX * toX + toY * toY) / (reach * reach));
      return [x + toX * pull, y + toY * pull];
    }),
  );

  // The neuron under the pointer lights up everything it is connected to.
  let picked: { layer: number; i: number } | undefined;
  if (pointer.strength > 0.3) {
    let nearest = reach * 0.6;
    layers.forEach((neurons, layer) =>
      neurons.forEach(([x, y], i) => {
        const distance = Math.hypot(pointer.x - x, pointer.y - y);
        if (distance < nearest) [nearest, picked] = [distance, { layer, i }];
      }),
    );
  }

  for (let layer = 0; layer < layers.length - 1; layer++) {
    const next = layers[layer + 1];
    const reached = connected(layer);
    if (!reached) continue;
    const connect = (from: [number, number], to: [number, number]) => {
      context.moveTo(...from);
      context.lineTo(from[0] + (to[0] - from[0]) * reached, from[1] + (to[1] - from[1]) * reached);
    };
    context.lineWidth = 1;
    context.strokeStyle = rgba(palette.ink, 0.2);
    context.beginPath();
    for (const from of layers[layer]) for (const to of next) connect(from, to);
    context.stroke();

    if (picked && (picked.layer === layer || picked.layer === layer + 1)) {
      context.lineWidth = 2;
      context.strokeStyle = rgba(palette.primary, pointer.strength);
      context.beginPath();
      if (picked.layer === layer) for (const to of next) connect(layers[layer][picked.i], to);
      else for (const from of layers[layer]) connect(from, next[picked.i]);
      context.stroke();
    }

    if (reached < 1) continue;
    context.fillStyle = rgba(palette.secondary);
    layers[layer].forEach(([x, y], i) => {
      for (let k = 0; k < 2; k++) {
        const [toX, toY] = next[(i * 3 + k * 2) % next.length];
        const travelled = (time * 0.45 + i * 0.37 + k * 0.5 + layer * 0.2) % 1;
        dot(
          context,
          x + (toX - x) * travelled,
          y + (toY - y) * travelled,
          Math.max(1.6, height * 0.007),
        );
      }
    });
  }

  layers.forEach((neurons, layer) =>
    neurons.forEach(([x, y], i) => {
      const arrived = arrival(layer, i);
      if (!arrived) return;
      const isPrediction = layer === 3 && i === 1;
      const isPicked = picked?.layer === layer && picked.i === i;
      const activation = 0.5 + 0.5 * Math.sin(time * 1.6 - layer * 1.2 + i * 2.1);
      context.fillStyle =
        isPrediction || isPicked
          ? rgba(palette.primary)
          : rgba(palette.ink, 0.35 + 0.65 * activation);
      dot(context, x, y, height * 0.028 * easeBack(arrived) * (isPicked ? 1.4 : 1));
    }),
  );
}

/** How long the ecosystem stays on each part when nobody has picked one. */
export const PART_SECONDS = 2.8;

/** Hot spots on a hexagonal grid, like the one ALMENARA uses. */
export function drawFires({ context, width, height, time, palette, pointer }: Frame) {
  const step = Math.max(9, width / 24);
  const reach = width * 0.16;
  for (let row = 0, y = 0; y < height + step; row++, y += step * 0.87) {
    for (let x = row % 2 ? step / 2 : 0; x < width + step; x += step) {
      const noise =
        Math.sin((x / width) * 7 + time * 0.35) +
        Math.sin((y / height) * 5 - time * 0.28 + (x / width) * 3) +
        Math.sin(((x + y) / width) * 4 + time * 0.2);
      // The pointer sets fire to what it touches.
      const distance = Math.hypot(pointer.x - x, pointer.y - y) / reach;
      const lit = pointer.strength * Math.exp(-distance * distance);
      const heat = clamp(noise / 2.6 + lit);
      if (heat > 0.35) {
        const colour = heat > 0.65 ? palette.secondary : palette.primary;
        context.fillStyle = rgba(colour, 0.4 + heat * 0.6);
      } else {
        context.fillStyle = rgba(palette.ink, 0.16);
      }
      dot(context, x, y, step * (0.2 + heat * 0.27));
    }
  }
}

/**
 * Where the six parts sit around the core. With labels, globals.css places the
 * buttons with the same formula (see .ecosystem-part): change both together.
 * `spread` goes from 0 to 1 as the parts spiral out of the core.
 */
export const PART_ANGLES = [-122, -58, 0, 58, 122, 180];
const CAPTION_HEIGHT = 52;
const SPIRAL_DEGREES = 200;

/** How far the parts are from the core at each moment of the assembly. */
export const ecosystemSpread = (assembly: number) => easeOut(assembly);

/** Everything in its place for this frame, with the parts and the core leaning towards the pointer. */
export function ecosystemLayout(
  { width, height, assembly, pointer }: Pick<Frame, "width" | "height" | "assembly" | "pointer">,
  labelled: boolean,
) {
  const spread = ecosystemSpread(assembly);
  const usable = labelled ? height - CAPTION_HEIGHT : height;
  const side = Math.min(width, usable);
  const rx = labelled
    ? Math.min(width * 0.5 - 74, side * 0.72)
    : Math.min(width * 0.4, side * 0.5);
  const ry = labelled ? usable * 0.5 - 40 : usable * 0.4;
  const [centreX, centreY] = [width / 2, usable / 2];
  const reach = side * 0.32;

  const parts = PART_ANGLES.map((degrees) => {
    const angle = ((degrees - (1 - spread) * SPIRAL_DEGREES) * Math.PI) / 180;
    const x = centreX + Math.cos(angle) * rx * spread;
    const y = centreY + Math.sin(angle) * ry * spread;
    const [toX, toY] = [pointer.x - x, pointer.y - y];
    const distance = Math.hypot(toX, toY);
    const pull = 0.24 * pointer.strength * Math.exp(-((distance / reach) ** 2));
    return { x: x + toX * pull, y: y + toY * pull, pullX: toX * pull, pullY: toY * pull, distance };
  });
  const closest = parts.reduce((best, part, i) => (part.distance < parts[best].distance ? i : best), 0);

  return {
    centreX,
    centreY,
    x: centreX + (pointer.x - centreX) * 0.06 * pointer.strength,
    y: centreY + (pointer.y - centreY) * 0.06 * pointer.strength,
    rx: rx * spread,
    ry: ry * spread,
    radius: labelled ? Math.min(side * 0.25, rx - 62) : side * 0.23,
    reach,
    parts,
    /** The part the pointer is on or next to. */
    pointed: pointer.strength > 0.3 && parts[closest].distance < reach ? closest : undefined,
  };
}

type PartFrame = {
  context: Context;
  /** Each part fits a square from -size to size. */
  size: number;
  time: number;
  reveal: number;
  palette: Palette;
};

/** In the same order as portfolioMaster.parts. The shapes are illustrative and show no real figures. */
const PARTS: ((frame: PartFrame) => void)[] = [
  function portfolio({ context, size, reveal, palette }) {
    const colours = [
      rgba(palette.primary),
      rgba(palette.secondary),
      rgba(palette.ink, 0.85),
      rgba(palette.ink, 0.35),
    ];
    let start = -Math.PI / 2;
    context.lineWidth = size * 0.42;
    [0.38, 0.24, 0.2, 0.18].forEach((share, i) => {
      const end = start + share * TAU * reveal;
      context.strokeStyle = colours[i];
      context.beginPath();
      context.arc(0, 0, size * 0.72, start + 0.04, Math.max(start + 0.05, end - 0.04));
      context.stroke();
      start = end;
    });
  },
  function watchlist({ context, size, time, palette }) {
    for (let row = 0; row < 4; row++) {
      const y = size * (-0.72 + row * 0.48);
      context.fillStyle = rgba(palette.ink, 0.8);
      dot(context, -size * 0.82, y, size * 0.1);
      context.fillRect(-size * 0.6, y - size * 0.05, size * 0.42, size * 0.1);
      context.strokeStyle = rgba(row % 3 ? palette.primary : palette.secondary);
      context.lineWidth = Math.max(1.5, size * 0.05);
      context.beginPath();
      for (let k = 0; k <= 12; k++) {
        const wave = Math.sin(k * 0.9 + row * 2 + time * 1.4) * 0.09;
        context.lineTo(size * k * 0.075, y + size * (wave - (k - 6) * 0.012));
      }
      context.stroke();
    }
  },
  function heatmap({ context, size, time, palette }) {
    const colours = [palette.primary, palette.secondary, palette.ink];
    const blocks = [
      [-1, -0.8, 0.95, 1],
      [0, -0.8, 0.95, 0.55],
      [0, -0.2, 0.5, 0.4],
      [0.55, -0.2, 0.4, 0.4],
      [-1, 0.25, 0.55, 0.5],
      [-0.4, 0.25, 0.75, 0.5],
      [0.4, 0.25, 0.55, 0.5],
    ];
    blocks.forEach(([x, y, w, h], i) => {
      const change = 0.5 + 0.5 * Math.sin(time * 1.1 + i * 1.9);
      context.fillStyle = rgba(colours[i % 3], 0.45 + 0.55 * change);
      context.fillRect(x * size, y * size, w * size, h * size);
    });
  },
  function screener({ context, size, time, palette }) {
    const half = 0.5 + 0.3 * Math.sin(time * 0.9);
    for (let i = 0; i < 34; i++) {
      const x = Math.sin(i * 12.9) * 0.9;
      const y = Math.cos(i * 7.7) * 0.85;
      const matches = Math.abs(x) < half && Math.abs(y) < half * 0.8;
      context.fillStyle = matches ? rgba(palette.primary) : rgba(palette.ink, 0.35);
      dot(context, x * size, y * size, size * (matches ? 0.085 : 0.05));
    }
    context.strokeStyle = rgba(palette.secondary);
    context.lineWidth = Math.max(1.5, size * 0.04);
    context.strokeRect(-half * size, -half * 0.8 * size, 2 * half * size, 1.6 * half * size);
  },
  function calendar({ context, size, time, palette }) {
    const cell = size * 0.36;
    const earnings = new Set([7, 16]);
    const dividends = new Set([3, 13]);
    for (let day = 0; day < 20; day++) {
      const pulse = 0.75 + 0.25 * Math.sin(time * 3 + day);
      if (earnings.has(day)) context.fillStyle = rgba(palette.primary, pulse);
      else if (dividends.has(day)) context.fillStyle = rgba(palette.secondary, pulse);
      else context.fillStyle = rgba(palette.ink, 0.22);
      context.fillRect(
        cell * ((day % 5) - 2.5 + 0.08),
        cell * (Math.floor(day / 5) - 2 + 0.08),
        cell * 0.84,
        cell * 0.84,
      );
    }
  },
  function transactions({ context, size, time, reveal, palette }) {
    context.fillStyle = rgba(palette.ink, 0.5);
    context.fillRect(-size * 0.95, -1, size * 1.9, 2);
    [0.5, -0.25, 0.7, 0.35, -0.5, 0.8, -0.15, 0.6, 0.95].forEach((amount, i) => {
      const bar = amount * reveal * (0.92 + 0.08 * Math.sin(time * 2 + i)) * size * 0.85;
      context.fillStyle = rgba(bar > 0 ? palette.primary : palette.secondary);
      context.fillRect(size * (-0.93 + i * 0.21), bar > 0 ? -bar : 0, size * 0.15, Math.abs(bar));
    });
  },
];

/** PortfolioMaster: six parts around one core, exchanging data. The pointer is one more source. */
export function drawEcosystem(frame: Frame, { part, labelled, reveal = 1 }: EcosystemOptions) {
  const { context, time, palette, pointer } = frame;
  const { centreX, centreY, x, y, rx, ry, radius, reach, parts } = ecosystemLayout(frame, labelled);
  // The box can be momentarily too small while the page is laid out.
  if (rx < 0 || ry < 0 || radius <= 2) return;
  const particle = labelled ? 3.4 : 1.9;

  context.lineWidth = 1.5;
  context.strokeStyle = rgba(palette.ink, 0.16);
  context.beginPath();
  context.ellipse(centreX, centreY, rx, ry, 0, 0, TAU);
  context.stroke();

  // While the pointer is here, the core keeps sending waves to the ring.
  for (let k = 0; k < 3 && pointer.strength > 0.01; k++) {
    const grown = (time * 0.55 + k / 3) % 1;
    context.strokeStyle = rgba(palette.primary, 0.55 * (1 - grown) * pointer.strength);
    context.beginPath();
    context.ellipse(
      x,
      y,
      radius + Math.max(0, rx - radius) * grown,
      radius + Math.max(0, ry - radius) * grown,
      0,
      0,
      TAU,
    );
    context.stroke();
  }

  parts.forEach(({ x: partX, y: partY, distance }, i) => {
    const active = i === part;
    context.strokeStyle = active ? rgba(palette.primary, 0.9) : rgba(palette.ink, 0.22);
    context.lineWidth = active ? 2.5 : 1.5;
    context.beginPath();
    context.moveTo(partX, partY);
    context.lineTo(x, y);
    context.stroke();

    context.fillStyle = active ? rgba(palette.primary) : rgba(palette.secondary, 0.75);
    for (let k = 0; k < 3; k++) {
      let travelled = (time * (active ? 0.6 : 0.28) + k / 3 + i * 0.17) % 1;
      if ((i + k) % 2) travelled = 1 - travelled;
      dot(context, partX + (x - partX) * travelled, partY + (y - partY) * travelled, particle);
    }

    // The pointer feeds the parts around it.
    const fed = pointer.strength * Math.exp(-((distance / (reach * 1.7)) ** 2));
    if (fed > 0.02) {
      context.lineWidth = 1.5;
      context.strokeStyle = rgba(palette.secondary, 0.7 * fed);
      context.beginPath();
      context.moveTo(pointer.x, pointer.y);
      context.lineTo(partX, partY);
      context.stroke();
      context.fillStyle = rgba(palette.secondary, fed);
      for (let k = 0; k < 2; k++) {
        const travelled = (time * 0.9 + k / 2 + i * 0.23) % 1;
        dot(
          context,
          pointer.x + (partX - pointer.x) * travelled,
          pointer.y + (partY - pointer.y) * travelled,
          particle,
        );
      }
    }

    if (!labelled) {
      context.fillStyle = active ? rgba(palette.primary) : rgba(palette.ink);
      dot(context, partX, partY, radius * (active ? 0.24 : 0.17));
    }
  });

  // A pulse runs round the ring: every part sees the same market data.
  const angle = time * 0.5;
  context.fillStyle = rgba(palette.primary);
  dot(context, centreX + Math.cos(angle) * rx, centreY + Math.sin(angle) * ry, labelled ? 5 : 2.6);

  context.fillStyle = rgba(palette.ground);
  dot(context, x, y, radius);
  context.strokeStyle = rgba(palette.primary);
  context.lineWidth = labelled ? 4 : 2;
  context.stroke();

  context.save();
  context.beginPath();
  context.arc(x, y, radius - 2, 0, TAU);
  context.clip();
  context.translate(x, y);
  context.globalAlpha = reveal;
  context.scale(0.8 + 0.2 * reveal, 0.8 + 0.2 * reveal);
  PARTS[part]({ context, size: radius * 0.66, time, reveal, palette });
  context.restore();
}

/** The three commits of every branch, in the order of the workflow. */
const COMMITS = ["spec", "test", "code"];
const BRANCH = { every: 4.6, length: 6, lanes: [0.24, 0.55] };

/**
 * How a change reaches the project: each branch writes the spec, then a test
 * that fails, then the code that makes it pass, and only then it is merged.
 * The graph grows at its right end and never stops.
 */
export function drawBranches(
  { context, width, height, time, palette, assembly }: Frame,
  font: string,
) {
  const unit = Math.max(46, width / 9);
  const head = time * 0.75 + 12;
  const headX = width * (0.1 + 0.8 * easeOut(assembly));
  const toX = (moment: number) => headX - (head - moment) * unit;
  const main = height * 0.86;
  const size = Math.max(5, Math.min(9, height * 0.03));
  const lineWidth = Math.max(2, size * 0.4);

  context.lineWidth = lineWidth;
  context.lineCap = "round";
  context.font = `600 ${width < 380 ? 13 : 15}px ${font}`;
  context.textAlign = "center";
  context.strokeStyle = rgba(palette.ink, 0.45);
  context.beginPath();
  context.moveTo(0, main);
  context.lineTo(headX, main);
  context.stroke();

  const oldest = Math.floor((head - headX / unit - BRANCH.length) / BRANCH.every);
  for (let i = oldest; i * BRANCH.every < head; i++) {
    const start = i * BRANCH.every;
    const lane = height * BRANCH.lanes[((i % 2) + 2) % 2];
    const age = head - start;
    const merged = age - BRANCH.length;
    const colour = i % 2 ? palette.primary : palette.secondary;

    // The branch leaves main, runs along its lane and comes back.
    context.strokeStyle = rgba(colour);
    context.save();
    context.beginPath();
    context.rect(0, 0, headX, height);
    context.clip();
    context.beginPath();
    context.moveTo(toX(start), main);
    context.bezierCurveTo(toX(start + 0.6), main, toX(start + 0.4), lane, toX(start + 1), lane);
    context.lineTo(toX(start + 5), lane);
    context.bezierCurveTo(toX(start + 5.6), lane, toX(start + 5.4), main, toX(start + 6), main);
    context.stroke();
    context.restore();

    COMMITS.forEach((name, k) => {
      const moment = 1.4 + k * 1.6;
      const shown = clamp((age - moment) * 3);
      if (!shown) return;
      const x = toX(start + moment);
      const radius = size * easeBack(shown);
      // The test stays hollow until the code arrives.
      const failing = name === "test" && age < 1.4 + 2 * 1.6;
      context.fillStyle = failing ? rgba(palette.ground) : rgba(colour);
      dot(context, x, lane, radius);
      if (failing) {
        context.strokeStyle = rgba(colour);
        context.stroke();
        context.strokeStyle = rgba(colour, 0.5 - 0.5 * ((time * 1.2) % 1));
        context.beginPath();
        context.arc(x, lane, radius * (1 + 1.4 * ((time * 1.2) % 1)), 0, TAU);
        context.stroke();
      }
      context.fillStyle = rgba(palette.ink, shown);
      context.fillText(name, x, lane - size * 2.2);
    });

    context.fillStyle = rgba(palette.ink);
    dot(context, toX(start), main, size * 0.7);
    if (merged > 0) {
      const x = toX(start + BRANCH.length);
      dot(context, x, main, size * easeBack(clamp(merged * 3)));
      const ripple = clamp(merged / 1.4);
      context.strokeStyle = rgba(palette.ink, 0.6 * (1 - ripple));
      context.beginPath();
      context.arc(x, main, size * (1 + 3 * easeOut(ripple)), 0, TAU);
      context.stroke();
    }
  }
}
