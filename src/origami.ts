// Dot-and-line origami models for the work cards. y points up; each model fits roughly in a unit sphere.
export type Vec3 = [number, number, number];
export type Origami = { points: Vec3[]; edges: [number, number][]; tilt: number };

function builder() {
  const points: Vec3[] = [], edges: [number, number][] = [];
  const add = (p: Vec3) => points.push(p) - 1;
  const link = (a: number, b: number) => { edges.push([a, b]); };
  const loop = (ids: number[]) => ids.forEach((id, i) => link(id, ids[(i + 1) % ids.length]));
  return { points, edges, add, link, loop };
}

// The Lofer tile: a six-lobed wavy outline, a little thickness and the embossed flower mark.
function loferTile(): Origami {
  const b = builder(), ring = 36, half = .13;
  const outline = (a: number) => 1 + .11 * Math.cos(6 * a + .3);
  const top: number[] = [], bottom: number[] = [];
  for (let i = 0; i < ring; i++) {
    const a = i / ring * Math.PI * 2, r = outline(a);
    top.push(b.add([r * Math.cos(a), half, r * Math.sin(a)]));
    bottom.push(b.add([r * Math.cos(a), -half, r * Math.sin(a)]));
  }
  b.loop(top); b.loop(bottom);
  const centre = b.add([0, half, 0]);
  top.forEach((id, i) => { if (i % 3 === 0) { b.link(id, bottom[i]); b.link(centre, id); } });
  const mark: number[] = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, r = .24 * (1 + .16 * Math.cos(6 * a));
    mark.push(b.add([r * Math.cos(a), half + .01, r * Math.sin(a)]));
  }
  b.loop(mark);
  return { points: b.points, edges: b.edges, tilt: .75 };
}

// Bench Buddy: a breadboard with rows of holes, an LED standing in it and a jumper wire.
function benchBuddy(): Origami {
  const b = builder(), y0 = -.62, y1 = -.5;
  const corners = [[-1.1, -.5], [1.1, -.5], [1.1, .5], [-1.1, .5]];
  const low = corners.map(([x, z]) => b.add([x, y0, z])), high = corners.map(([x, z]) => b.add([x, y1, z]));
  b.loop(low); b.loop(high); low.forEach((id, i) => b.link(id, high[i]));
  for (const z of [-.32, -.16, .16, .32]) {
    const row: number[] = [];
    for (let i = 0; i < 10; i++) row.push(b.add([-.9 + i * .2, y1, z]));
    row.slice(1).forEach((id, i) => b.link(row[i], id));
  }
  const legs = [-.09, .09].map(x => [b.add([x, y1, 0]), b.add([x, -.2, 0])]);
  legs.forEach(([a, c]) => b.link(a, c));
  const ring = (y: number, r: number) => Array.from({ length: 8 }, (_, i) => b.add([r * Math.cos(i * Math.PI / 4), y, r * Math.sin(i * Math.PI / 4)]));
  const base = ring(-.2, .25), shoulder = ring(.3, .25), dome = ring(.5, .16), apex = b.add([0, .62, 0]);
  [base, shoulder, dome].forEach(b.loop);
  base.forEach((id, i) => { b.link(id, shoulder[i]); b.link(shoulder[i], dome[i]); b.link(dome[i], apex); });
  const wire = [[-.7, y1, -.32], [-.62, -.2, -.32], [-.42, -.08, -.24], [-.25, -.2, -.16], [-.3, y1, -.16]].map(p => b.add(p as Vec3));
  wire.slice(1).forEach((id, i) => b.link(wire[i], id));
  return { points: b.points, edges: b.edges, tilt: .5 };
}

// Sparkling: a faceted four-point spark with two smaller sparks beside it.
function sparkling(): Origami {
  const b = builder();
  const spark = (cx: number, cy: number, s: number) => {
    const tips = [[0, 1.1], [.78, 0], [0, -1.1], [-.78, 0]].map(([x, y]) => b.add([cx + x * s, cy + y * s, 0]));
    const waists = [[.2, .2], [.2, -.2], [-.2, -.2], [-.2, .2]].map(([x, y]) => b.add([cx + x * s, cy + y * s, 0]));
    const poles = [.26, -.26].map(z => b.add([cx, cy, z * s]));
    tips.forEach((tip, i) => {
      b.link(tip, waists[i]); b.link(tip, waists[(i + 3) % 4]);
      poles.forEach(pole => b.link(pole, tip));
    });
    waists.forEach(w => poles.forEach(pole => b.link(pole, w)));
  };
  spark(-.1, -.05, .85); spark(.72, .68, .28); spark(-.78, -.7, .2);
  return { points: b.points, edges: b.edges, tilt: .12 };
}

// Vibe Trading: rising candlesticks with wicks and a trend line behind them.
function vibeTrading(): Origami {
  const b = builder(), w = .13;
  const candles = [[-.9, -.55, -.28, -.12, -.72], [-.45, -.3, -.46, -.16, -.6], [0, -.4, .04, .2, -.52], [.45, 0, .34, .5, -.12], [.9, .3, .7, .86, .18]];
  const trend: number[] = [];
  for (const [x, open, close, high, low] of candles) {
    const bottom = Math.min(open, close), top = Math.max(open, close);
    const box = [[-w, -w], [w, -w], [w, w], [-w, w]];
    const lower = box.map(([dx, dz]) => b.add([x + dx, bottom, dz])), upper = box.map(([dx, dz]) => b.add([x + dx, top, dz]));
    b.loop(lower); b.loop(upper); lower.forEach((id, i) => b.link(id, upper[i]));
    b.link(b.add([x, top, 0]), b.add([x, high, 0]));
    b.link(b.add([x, bottom, 0]), b.add([x, low, 0]));
    trend.push(b.add([x, close + .08, -.4]));
  }
  trend.slice(1).forEach((id, i) => b.link(trend[i], id));
  return { points: b.points, edges: b.edges, tilt: .32 };
}

// A box from its two opposite corners, with all twelve edges.
function box(b: ReturnType<typeof builder>, [x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3) {
  const low = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => b.add([x, y0, z]));
  const high = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => b.add([x, y1, z]));
  b.loop(low); b.loop(high); low.forEach((id, i) => b.link(id, high[i]));
  return high;
}

// Music: an octave of piano keys with a pair of beamed eighth notes above.
function music(): Origami {
  const b = builder(), key = 2 / 7;
  for (let i = 0; i < 7; i++) box(b, [-1 + i * key + .01, -.6, -.4], [-1 + (i + 1) * key - .01, -.5, .4]);
  for (const i of [1, 2, 4, 5, 6]) box(b, [-1 + i * key - .08, -.5, -.4], [-1 + i * key + .08, -.38, .05]);
  const note = (x: number, y: number, top: number) => {
    const head = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return b.add([x + .13 * Math.cos(a), y + .09 * Math.sin(a) + .03 * Math.cos(a), 0]); });
    b.loop(head);
    const foot = b.add([x + .13, y, 0]), tip = b.add([x + .13, top, 0]);
    b.link(foot, tip);
    return tip;
  };
  const left = note(-.4, .1, .78), right = note(.25, .24, .92);
  const leftLow = b.add([-.27, .7, 0]), rightLow = b.add([.38, .84, 0]);
  b.link(left, right); b.link(leftLow, rightLow); b.link(left, leftLow); b.link(right, rightLow);
  return { points: b.points, edges: b.edges, tilt: .35 };
}

// Sports: a tennis racket, its strings and a ball.
function sports(): Origami {
  const b = builder(), turn = -.45, c = Math.cos(turn), s = Math.sin(turn);
  const at = (x: number, y: number, z = 0): Vec3 => [x * c - y * s - .15, x * s + y * c + .1, z];
  const rx = .5, ry = .64, cy = .3;
  const frame = [-.04, .04].map(z => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return b.add(at(rx * Math.cos(a), cy + ry * Math.sin(a), z)); }));
  frame.forEach(b.loop); frame[0].forEach((id, i) => { if (i % 2 === 0) b.link(id, frame[1][i]); });
  for (const x of [-.3, -.15, 0, .15, .3]) { const h = ry * Math.sqrt(1 - (x / rx) ** 2); b.link(b.add(at(x, cy - h)), b.add(at(x, cy + h))); }
  for (const y of [-.4, -.2, 0, .2, .4]) { const w = rx * Math.sqrt(1 - (y / ry) ** 2); b.link(b.add(at(-w, cy + y)), b.add(at(w, cy + y))); }
  const throat = b.add(at(0, -.62));
  b.link(frame[0][16], throat); b.link(frame[0][14], throat); b.link(frame[0][17], throat);
  const grip = box(b, at(-.05, -1.1, -.05), at(.05, -.62, .05));
  b.link(throat, grip[0]);
  const ball = [.62, -.55], r = .17;
  const rings = [-.6, 0, .6].map(lat => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, rr = r * Math.cos(lat); return b.add([ball[0] + rr * Math.cos(a), ball[1] + r * Math.sin(lat), rr * Math.sin(a)]); }));
  rings.forEach(b.loop); rings[0].forEach((id, i) => { b.link(id, rings[1][i]); b.link(rings[1][i], rings[2][i]); });
  return { points: b.points, edges: b.edges, tilt: .2 };
}

// Coffee: a tapered cup with a handle on its saucer, and steam rising.
function coffee(): Origami {
  const b = builder();
  const ring = (y: number, r: number, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return b.add([r * Math.cos(a), y, r * Math.sin(a)]); });
  const cup = [ring(-.38, .32), ring(-.08, .42), ring(.22, .48)];
  cup.forEach(b.loop);
  cup[0].forEach((id, i) => { if (i % 2 === 0) { b.link(id, cup[1][i]); b.link(cup[1][i], cup[2][i]); } });
  const handle = [[.46, .1], [.68, .1], [.76, -.04], [.66, -.2], [.4, -.24]].map(([x, y]) => b.add([x, y, 0]));
  handle.slice(1).forEach((id, i) => b.link(handle[i], id));
  const saucer = [ring(-.44, .78, 20), ring(-.5, .42, 20)];
  saucer.forEach(b.loop); saucer[0].forEach((id, i) => { if (i % 2 === 0) b.link(id, saucer[1][i]); });
  for (const [x, phase] of [[-.16, 0], [.04, 1.6], [.22, 3.1]]) {
    const steam = Array.from({ length: 6 }, (_, i) => b.add([x + .06 * Math.sin(i * 1.3 + phase), .36 + i * .12, 0]));
    steam.slice(1).forEach((id, i) => b.link(steam[i], id));
  }
  return { points: b.points, edges: b.edges, tilt: .42 };
}

// Nook: its logo in four blocks, a ticked to-do, two nooks and a record.
function nook(): Origami {
  const b = builder(), t = .07, gap = .06;
  box(b, [-.95, gap, -t], [-gap, .95, t]);
  box(b, [gap, gap, -t], [.95, .95, t]);
  box(b, [-.95, -.95, -t], [-gap, -gap, t]);
  const tick = [[-.76, .5], [-.6, .33], [-.26, .7]].map(([x, y]) => b.add([x, y, t + .02]));
  b.link(tick[0], tick[1]); b.link(tick[1], tick[2]);
  const disc = (r: number, z: number, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return b.add([.5 + r * Math.cos(a), -.5 + r * Math.sin(a), z]); });
  const front = disc(.44, t), back = disc(.44, -t), label = disc(.16, t + .01, 10), hole = disc(.04, t + .01, 6);
  [front, back, label, hole].forEach(b.loop); front.forEach((id, i) => { if (i % 2 === 0) b.link(id, back[i]); });
  // Laid flat, like the Lofer tile, so it reads from above as it turns.
  return { points: b.points.map(([x, y, z]): Vec3 => [x * .85, z * 1.6, -y * .85]), edges: b.edges, tilt: .75 };
}

export const ORIGAMI = { lofer: loferTile(), benchBuddy: benchBuddy(), sparkling: sparkling(), vibeTrading: vibeTrading(), music: music(), sports: sports(), coffee: coffee(), nook: nook() };
export type OrigamiName = keyof typeof ORIGAMI;
