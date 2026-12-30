import { useEffect, useRef } from 'react';
import { ORIGAMI, type OrigamiName } from './origami';
import { ease, clamp } from './geometry';

// One full turn takes about 30.6s at rest.
const SPIN = Math.PI * 2 / 30.6;

// A fixed scatter for each model, so its dots always arrive from the same places.
const rand = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ASSEMBLE = 1.5;

// Draws one origami model. With `assemble`, its dots drift in from a loose scatter and settle into shape
// the first time it scrolls into view. Hovering flexes its folds and leans it towards the pointer;
// unfolding flattens it onto the page, spreads it out and lets it fade into the card behind the text.
export default function OrigamiCanvas({ name, hovered = false, unfolded = false, assemble = false, transitionName, className }: { name: OrigamiName; hovered?: boolean; unfolded?: boolean; assemble?: boolean; transitionName?: string; className?: string }) {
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
    // Assembly runs once, from the moment the model is mostly in view. A deep-linked card arrives already whole.
    const deepLinked = new URLSearchParams(window.location.search).get('open') === name;
    let built = !assemble || reduced || deepLinked ? ASSEMBLE : -1;
    const scatter = model.points.map((_, i) => {
      const seed = i * 7.3 + name.length * 13.1, a = rand(seed) * Math.PI * 2, b = Math.acos(rand(seed + 1) * 2 - 1), r = .7 + rand(seed + 2) * .9;
      return { offset: [r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], delay: rand(seed + 3) * .5 };
    });
    // Leaning towards the pointer: where it is over the card, from -1 to 1 each way.
    let leanX = 0, leanY = 0, aimX = 0, aimY = 0;
    const host = node.closest('a, button') as HTMLElement | null;
    const aim = (e: PointerEvent) => { if (e.pointerType === 'touch' || !host) return; const r = host.getBoundingClientRect(); aimX = (e.clientX - r.left) / r.width * 2 - 1; aimY = (e.clientY - r.top) / r.height * 2 - 1; };
    const release = () => { aimX = 0; aimY = 0; };
    host?.addEventListener('pointermove', aim); host?.addEventListener('pointerleave', release);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const u = ease(unfold);
      const scale = Math.min(width, height) * .34 * (1 + u * .45);
      const cx = width / 2, cy = height / 2;
      const yaw = angle + leanX * .55, tilt = model.tilt + leanY * .3;
      const ca = Math.cos(yaw), sa = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
      const settle = model.points.map((_, i) => ease(clamp((Math.max(built, 0) - scatter[i].delay) / (ASSEMBLE - .5))));
      const projected = model.points.map(([x, y, z], i) => {
        const away = 1 - settle[i], o = scatter[i].offset;
        x += o[0] * away; y += o[1] * away; z += o[2] * away;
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
        const p = projected[a], q = projected[b], joined = Math.min(settle[a], settle[b]) ** 3;
        if (joined < .01) continue;
        ctx.strokeStyle = `rgba(168, 135, 63, ${(.32 + .3 * (p.depth + q.depth) / 2 + .18 * hover) * fade * joined})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      for (const [i, p] of projected.entries()) {
        ctx.fillStyle = `rgba(47, 53, 59, ${(.5 + .4 * p.depth) * fade * (.25 + .75 * settle[i])})`;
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
        angle += delta * (SPIN + .45 * hover);
        if (built >= 0 && built < ASSEMBLE) built += delta;
        leanX += (aimX - leanX) * Math.min(1, delta * 4); leanY += (aimY - leanY) * Math.min(1, delta * 4);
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
    // A model already in view when the page opens is simply there; only ones scrolled to assemble.
    let first = true;
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (built < 0 && entry.intersectionRatio >= .5) built = first ? ASSEMBLE : 0;
      first = false;
    }, { threshold: [0, .5] });
    viewObserver.observe(node);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); sizeObserver.disconnect(); viewObserver.disconnect(); host?.removeEventListener('pointermove', aim); host?.removeEventListener('pointerleave', release); };
  }, [name, assemble]);

  return <canvas className={className} ref={canvas} aria-hidden="true" style={transitionName ? { viewTransitionName: transitionName } : undefined} />;
}
