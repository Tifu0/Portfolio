import { gsap } from "gsap";
import { parseColour } from "./drawings";
import type { Silk } from "./palette";

/**
 * The silk behind the page: a WebGL shader without libraries. The colours live
 * outside the canvas, so they survive when React mounts it again.
 */
const BLANK: Silk = { ground: "#ffffff", first: "#ffffff", second: "#ffffff" };

let from = BLANK;
let to = BLANK;
/** The new colours grow in a circle from (x, y). `progress` goes from 0 to 1. */
const wipe = { progress: 1, x: 0.5, y: 0.5 };
let redraw = () => {};

export function setBackground(silk: Silk | null) {
  gsap.killTweensOf(wipe);
  from = to = silk ?? BLANK;
  wipe.progress = 1;
  redraw();
}

export function wipeBackground(silk: Silk, x: number, y: number, duration: number) {
  from = to;
  to = silk;
  Object.assign(wipe, { x, y, progress: 0 });
  return gsap.to(wipe, { progress: 1, duration, ease: "power2.inOut", overwrite: true });
}

const VERTEX = "attribute vec2 corner;void main(){gl_Position=vec4(corner,0,1);}";

const FRAGMENT = `
precision highp float;
uniform vec2 size, origin;
uniform float time, progress;
/* Where the pointer is, and how much it stirs the silk. */
uniform vec3 pointer;
uniform vec3 ground0, first0, second0, ground1, first1, second1;

float silk(vec2 p) {
  for (int i = 1; i < 5; i++) {
    float f = float(i);
    p += vec2(.55 / f * sin(f * p.y * 1.3 + time * .22 + f), .45 / f * cos(f * p.x * 1.1 + time * .17));
  }
  return .5 + .5 * sin(p.x * 1.7 + p.y * 2.1);
}

vec3 paint(vec3 ground, vec3 first, vec3 second, float s, float mask) {
  vec3 base = mix(ground, first, smoothstep(.45, .95, s) * mask);
  return mix(base, second, smoothstep(.8, 1., s) * mask);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 aspect = vec2(size.x / size.y, 1.);
  vec2 p = (uv - .5) * aspect * 1.5;
  vec2 away = (uv - pointer.xy) * aspect;
  float stir = pointer.z * exp(-dot(away, away) * 9.);
  p += stir * (away * 1.6 + vec2(-away.y, away.x) * 2.4);
  float s = silk(p);
  float mask = smoothstep(.05, 1.1, uv.x * .75 + uv.y * .6);
  float d = distance(uv * aspect, origin * aspect) + .05 * silk(p * 2.);
  float radius = progress * (length(aspect) + .1);
  float inside = progress >= 1. ? 1. : smoothstep(radius, radius - .02, d);
  gl_FragColor = vec4(mix(paint(ground0, first0, second0, s, mask), paint(ground1, first1, second1, s, mask), inside), 1.);
}`;

/** The silk is soft, so it is drawn at a lower resolution to save battery. */
const SCALE = 0.6;
/** Starts the animation, and freezes the still version, at a moment that looks good. */
const START_TIME = 8;

/** Adds the canvas to the host. Returns false if the browser has no WebGL. */
export function mountBackground(host: HTMLElement, animated: boolean): (() => void) | false {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  const program = gl && createProgram(gl);
  if (!gl || !program) return false;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    size: uniform("size"),
    origin: uniform("origin"),
    time: uniform("time"),
    progress: uniform("progress"),
    pointer: uniform("pointer"),
    from: [uniform("ground0"), uniform("first0"), uniform("second0")],
    to: [uniform("ground1"), uniform("first1"), uniform("second1")],
  };
  const paint = (locations: (WebGLUniformLocation | null)[], silk: Silk) =>
    [silk.ground, silk.first, silk.second].forEach((colour, i) =>
      gl.uniform3fv(locations[i], parseColour(colour).map((channel) => channel / 255)),
    );

  // The silk follows the pointer with some delay and settles when it stops.
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, stir: 0 };
  const handlePointer = ({ clientX, clientY, pointerType }: PointerEvent) => {
    if (pointerType !== "mouse") return;
    pointer.targetX = clientX / innerWidth;
    pointer.targetY = 1 - clientY / innerHeight;
  };
  const follow = (_time: number, delta: number) => {
    const ease = 1 - Math.exp(-delta / 180);
    const [stepX, stepY] = [(pointer.targetX - pointer.x) * ease, (pointer.targetY - pointer.y) * ease];
    pointer.x += stepX;
    pointer.y += stepY;
    const speed = Math.min(1, (Math.hypot(stepX, stepY) / delta) * 1200);
    pointer.stir += (speed - pointer.stir) * (1 - Math.exp(-delta / 350));
  };

  const draw = () => {
    gl.uniform2f(uniforms.size, canvas.width, canvas.height);
    gl.uniform2f(uniforms.origin, wipe.x, 1 - wipe.y);
    gl.uniform1f(uniforms.time, START_TIME + (animated ? gsap.ticker.time : 0));
    gl.uniform1f(uniforms.progress, wipe.progress);
    gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.stir);
    paint(uniforms.from, from);
    paint(uniforms.to, to);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    canvas.width = Math.ceil(innerWidth * SCALE);
    canvas.height = Math.ceil(innerHeight * SCALE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  };
  const unmount = () => {
    removeEventListener("resize", resize);
    removeEventListener("pointermove", handlePointer);
    gsap.ticker.remove(follow);
    gsap.ticker.remove(draw);
    if (redraw === draw) redraw = () => {};
    canvas.remove();
  };

  // Without the canvas, the CSS gradient underneath takes over.
  canvas.addEventListener("webglcontextlost", unmount);
  addEventListener("resize", resize);
  host.append(canvas);
  resize();
  if (animated) {
    addEventListener("pointermove", handlePointer, { passive: true });
    gsap.ticker.add(follow);
    gsap.ticker.add(draw);
  } else redraw = draw;
  return unmount;
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
