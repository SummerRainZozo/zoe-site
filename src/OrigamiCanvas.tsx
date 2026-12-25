import { useEffect, useRef } from 'react';
import { ORIGAMI, type OrigamiName } from './origami';
import { ease } from './geometry';

// One full turn takes about 30.6s at rest.
const SPIN = Math.PI * 2 / 30.6;

// Draws one origami model. Hovering spins it faster and flexes its folds;
// unfolding flattens it onto the page, spreads it out and lets it fade into the card behind the text.
export default function OrigamiCanvas({ name, hovered = false, unfolded = false, className }: { name: OrigamiName; hovered?: boolean; unfolded?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const props = useRef({ hovered, unfolded });
  props.current = { hovered, unfolded };

  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext('2d');
    if (!node || !ctx) return;
    const model = ORIGAMI[name];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, raf = 0, last = performance.now(), visible = true;
    let time = 0, angle = .6, hover = 0, unfold = props.current.unfolded ? 1 : 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const u = ease(unfold);
      const scale = Math.min(width, height) * .34 * (1 + u * .45);
      const cx = width / 2, cy = height / 2;
      const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(model.tilt), st = Math.sin(model.tilt);
      const projected = model.points.map(([x, y, z]) => {
        const flex = 1 + .08 * hover * Math.sin(time * 2.6 + (x + y + z) * 2.2);
        x *= flex; y *= flex; z *= flex;
        const rx = x * ca - z * sa, rz = x * sa + z * ca;
        const ry = y * ct - rz * st, depth = (y * st + rz * ct) * (1 - u);
        const perspective = 1 / (1 - depth * .16);
        return { x: cx + rx * scale * perspective, y: cy - ry * scale * perspective, depth: Math.min(1, Math.max(0, (depth + 1) / 2)) };
      });
      const fade = 1 - .6 * u;
      ctx.lineWidth = 1;
      for (const [a, b] of model.edges) {
        const p = projected[a], q = projected[b];
        ctx.strokeStyle = `rgba(168, 135, 63, ${(.32 + .3 * (p.depth + q.depth) / 2 + .18 * hover) * fade})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      for (const p of projected) {
        ctx.fillStyle = `rgba(47, 53, 59, ${(.5 + .4 * p.depth) * fade})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + 1.1 * p.depth, 0, Math.PI * 2); ctx.fill();
      }
    };
    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, .05); last = now;
      const target = props.current;
      if (reduced) { hover = 0; unfold = target.unfolded ? 1 : 0; }
      else {
        time += delta;
        hover += ((target.hovered ? 1 : 0) - hover) * Math.min(1, delta * 6);
        unfold += Math.sign((target.unfolded ? 1 : 0) - unfold) * Math.min(Math.abs((target.unfolded ? 1 : 0) - unfold), delta / .9);
        angle += delta * (SPIN + 1.1 * hover);
      }
      if (visible) draw();
      raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = node.clientWidth; height = node.clientHeight;
      node.width = width * ratio; node.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const sizeObserver = new ResizeObserver(resize); sizeObserver.observe(node);
    const viewObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); viewObserver.observe(node);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); sizeObserver.disconnect(); viewObserver.disconnect(); };
  }, [name]);

  return <canvas className={className} ref={canvas} aria-hidden="true" />;
}
