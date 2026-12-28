import type { Palette } from "./drawings";

export const EMBER_SECONDS = 2.4;

/** Hexagons across the picture. */
const COLUMNS = 26;
/** Where the fire starts, as fractions of the picture. */
const ORIGIN = [0.38, 0.55];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function hexagon(path: Path2D, x: number, y: number, radius: number) {
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    const corner = [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius] as const;
    if (i) path.lineTo(...corner);
    else path.moveTo(...corner);
  }
  path.closePath();
}

/**
 * Every cell of a hexagonal grid, like the one ALMENARA uses, catches fire and
 * then shows its part of the picture. The whole frame needs three fills and one image.
 */
export function drawEmbers(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  progress: number,
  palette: Palette,
) {
  const { width, height } = context.canvas;
  const step = width / COLUMNS;
  // A little more than the exact radius, so that the finished cells leave no gaps.
  const full = (step / Math.sqrt(3)) * 1.04;
  const [originX, originY] = [width * ORIGIN[0], height * ORIGIN[1]];
  const farthest = Math.hypot(Math.max(originX, width - originX), Math.max(originY, height - originY));
  const [flames, embers, picture] = [new Path2D(), new Path2D(), new Path2D()];

  for (let row = 0, y = 0; y < height + step; row++, y += step * 0.866) {
    for (let x = row % 2 ? step / 2 : 0; x < width + step; x += step) {
      const noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const delay = (Math.hypot(x - originX, y - originY) / farthest) * 0.6 + noise * 0.12;
      const age = clamp((progress - delay) / 0.28);
      if (!age) continue;
      if (age < 1) hexagon(noise > 0.5 ? flames : embers, x, y, full * clamp(age / 0.4));
      if (age > 0.35) hexagon(picture, x, y, full * clamp((age - 0.35) / 0.65));
    }
  }

  context.clearRect(0, 0, width, height);
  context.fillStyle = `rgb(${palette.primary})`;
  context.fill(flames);
  context.fillStyle = `rgb(${palette.secondary})`;
  context.fill(embers);
  context.save();
  context.clip(picture);
  context.drawImage(image, 0, 0, width, height);
  context.restore();
}
