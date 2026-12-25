import { useEffect, useRef } from 'react';

// Faint ruled surfaces, after the twisting string forms in the reference paintings.
// Each line joins a point on one ring to a point on a second, twisted ring.
type Form = { x: number; y: number; size: number; start: number; span: number; tilt: number; roll: number; speed: number; twist: number; seed: number };

const FORMS: Form[] = [
  { x: 1.08, y: -.12, size: .36, start: -.4, span: 3.6, tilt: .55, roll: -.5, speed: .028, twist: 2.2, seed: 0 },
  { x: .02, y: .96, size: .4, start: 1.2, span: 3.2, tilt: -.45, roll: .7, speed: -.022, twist: 2.5, seed: 2.4 },
];
const LINES = 54;

export default function BackgroundField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext('2d');
    if (!node || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, raf = 0, now = 0;

    const draw = () => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      const fade = width < 700 ? .55 : 1;
      const scroll = window.scrollY * .0005;
      ctx.lineWidth = 1;
      for (const f of FORMS) {
        const radius = Math.min(width, height) * f.size;
        const cx = f.x * width, cy = f.y * height;
        const rotation = f.seed + t * f.speed + scroll;
        const twist = f.twist + .5 * Math.sin(t * .06 + f.seed);
        const ct = Math.cos(f.tilt), st = Math.sin(f.tilt), cr = Math.cos(f.roll), sr = Math.sin(f.roll);
        const project = (angle: number, y: number, r: number) => {
          const x = r * Math.cos(angle + rotation), z = r * Math.sin(angle + rotation);
          const ty = y * ct - z * st, tz = y * st + z * ct;
          return [cx + (x * cr - ty * sr) * radius, cy + (x * sr + ty * cr) * radius, tz];
        };
        for (let i = 0; i < LINES; i++) {
          const angle = f.start + i / (LINES - 1) * f.span;
          const [x1, y1, z1] = project(angle, -.6, 1);
          const [x2, y2, z2] = project(angle + twist, .6, .72);
          const depth = (z1 + z2) / 2;
          ctx.strokeStyle = i % 6 === 0
            ? `rgba(170, 134, 58, ${(.17 + .07 * depth) * fade})`
            : `rgba(38, 43, 49, ${(.06 + .03 * depth) * fade})`;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      node.width = width * ratio; node.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const loop = (time: number) => { now = time; draw(); raf = requestAnimationFrame(loop); };

    resize();
    window.addEventListener('resize', resize);
    if (reduced) window.addEventListener('scroll', draw, { passive: true });
    else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('scroll', draw); };
  }, []);

  return <canvas className="background-field" ref={canvas} aria-hidden="true" />;
}
