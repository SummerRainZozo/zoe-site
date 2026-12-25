export type Vec3 = [number, number, number];
export const N = 132;
export const SHAPE_NAMES = ['ZOE', 'Sphere', 'Torus', 'Möbius strip', 'Trefoil knot'] as const;
export const HOLD = 4.5;
export const DISPERSE = 1.2;
export const REBUILD = 1.8;
export const PERIOD = HOLD + DISPERSE + REBUILD;
const TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;
const GOLDEN_ANGLE = TAU * (1 - 1 / PHI);
const fract = (x: number) => x - Math.floor(x);
const rand = (seed: number) => fract(Math.sin(seed * 127.1 + 311.7) * 43758.5453123);
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => {const t = clamp(x); return t * t * t * (10 + t * (-15 + t * 6));};
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

export function positionFor(shape: number, i: number): Vec3 {
  const u = GOLDEN_ANGLE * i;
  const v = TAU * fract(i * Math.sqrt(2));
  const y = 1 - 2 * (i + .5) / N;
  const r = Math.sqrt(1-y*y);
  if (shape === 0) {
    // Extruded pixel letters: four points per occupied cell, on front and back faces.
    const letters = [
      ['111','001','010','100','111'],
      ['111','101','101','101','111'],
      ['111','100','110','100','111'],
    ];
    const cells: [number, number][] = [];
    letters.forEach((letter, letterIndex) => letter.forEach((row, rowIndex) => {
      [...row].forEach((pixel, column) => { if (pixel === '1') cells.push([letterIndex*4+column, rowIndex]); });
    }));
    const sample = Math.floor(i * cells.length * 4 / N);
    const [column, row] = cells[Math.floor(sample/4)];
    const corner = sample%4;
    return [(column-5)*.22 + (corner%2 ? .085 : -.085), (2-row)*.22, corner < 2 ? -.16 : .16];
  }
  if (shape === 1) return [1.05*r*Math.cos(u), 1.05*y, 1.05*r*Math.sin(u)];
  if (shape === 2) {
    const radial = .75 + .31*Math.cos(v);
    return [radial*Math.cos(u), .31*Math.sin(v), radial*Math.sin(u)];
  }
  if (shape === 3) {
    const angle = TAU * i / N;
    const w = .34 * (2 * fract(i / PHI) - 1);
    const radial = .83 + w * Math.cos(angle/2);
    return [radial*Math.cos(angle), w*Math.sin(angle/2), radial*Math.sin(angle)];
  }
  // The trefoil is a (2,3) torus knot, with a small tubular cross-section.
  const a = TAU*i/N, radial = .70 + .28*Math.cos(3*a);
  const spread = .047;
  return [(radial+spread*Math.cos(v))*Math.cos(2*a), .28*Math.sin(3*a)+spread*Math.sin(v), (radial+spread*Math.cos(v))*Math.sin(2*a)];
}
export const SHAPES = Array.from({length:SHAPE_NAMES.length},(_,k)=>Array.from({length:N},(_,i)=>positionFor(k,i)));

function scatterPoint(i: number, shape: number): Vec3 {
  const z = rand(i*3+shape*501+17)*2-1;
  const u = rand(i*3+shape*503+18)*TAU;
  const r = .55 + rand(i*3+shape*509+19)*.95;
  const side = Math.sqrt(1-z*z);
  return [r*side*Math.cos(u), r*z, r*side*Math.sin(u)];
}

export function patternAt(time: number) {
  const cycle = ((time%(PERIOD*SHAPES.length))+PERIOD*SHAPES.length)%(PERIOD*SHAPES.length);
  const index = Math.floor(cycle/PERIOD);
  const phase = cycle-index*PERIOD;
  const next = (index+1)%SHAPES.length;
  const scattering = clamp((phase-HOLD)/DISPERSE);
  const rebuilding = clamp((phase-HOLD-DISPERSE)/REBUILD);
  const particles: Vec3[] = SHAPES[index].map((point,i)=>{
    const scatter = scatterPoint(i,index);
    const delay = rand(i+23)*.26;
    if (phase < HOLD) return point;
    if (phase < HOLD+DISPERSE) {
      const t = ease((scattering-delay)/(1-delay));
      const p = mix(point,scatter,t);
      const arc = Math.sin(t*Math.PI)*.14; 
      return [p[0]+arc*Math.sin(i),p[1]+arc*Math.cos(i*.83),p[2]+arc*Math.sin(i*.39)];
    }
    const t=ease((rebuilding-delay)/(1-delay));
    const p=mix(scatter,SHAPES[next][i],t);
    const arc=Math.sin(t*Math.PI)*.12;
    return [p[0]+arc*Math.cos(i*.77),p[1]-arc*Math.sin(i*.46),p[2]+arc*Math.sin(i*.95)];
  });
  const visibility = phase < HOLD ? 1 : phase < HOLD+DISPERSE ? 1-.70*ease(scattering) : .30+.70*ease(rebuilding);
  return {particles, visibility, index, phase};
}

// A single continuous path gives the opening constellation the form of Virgo (♍).
const VIRGO_PATH: [number, number][] = [
  [-1.02, .72], [-.91, .73], [-.79, .64], [-.74, .49], [-.74, -.72],
  [-.74, .39], [-.68, .59], [-.56, .70], [-.44, .70], [-.32, .61],
  [-.27, .45], [-.27, -.72], [-.27, .38], [-.20, .59], [-.08, .70],
  [.05, .70], [.17, .60], [.21, .43], [.21, -.45], [.25, -.66],
  [.38, -.78], [.55, -.78], [.70, -.66], [.79, -.48], [.82, -.28],
  [.78, -.10], [.69, .00], [.57, -.01], [.48, -.13], [.49, -.30],
  [.62, -.49], [.86, -.68], [1.01, -.73],
];
function samplePath(path: [number, number][], fraction: number): [number, number] {
  const lengths = path.slice(1).map((point, i) => Math.hypot(point[0]-path[i][0], point[1]-path[i][1]));
  let distance = fraction * lengths.reduce((sum, length) => sum + length, 0);
  for (let i=0; i<lengths.length; i++) {
    if (distance <= lengths[i] || i === lengths.length-1) {
      const t = Math.min(1, distance / lengths[i]);
      return [path[i][0] + (path[i+1][0]-path[i][0])*t, path[i][1] + (path[i+1][1]-path[i][1])*t];
    }
    distance -= lengths[i];
  }
  return path[path.length-1];
}
export const VIRGO = Array.from({length:N}, (_, i): Vec3 => {
  const [x,y] = samplePath(VIRGO_PATH, Math.floor(i/2)/(N/2-1));
  return [x, y, i%2 ? .10 : -.10];
});
export const INTRO_DURATION = 5.8;
export function introPattern(time: number) {
  const scatter = ease((time-1.8)/1.2);
  const gather = ease((time-3.0)/1.8);
  const particles = VIRGO.map((point, i) => {
    const dispersed = scatterPoint(i, 11);
    if (time < 3) return mix(point, dispersed, scatter);
    return mix(dispersed, SHAPES[0][i], gather);
  });
  return {particles, visibility: time < 3 ? 1-.7*scatter : .3+.7*gather};
}

// Up to three nearest neighbours per particle. Temporary edges naturally appear
// as dispersed particles move closer, and fade by distance instead of snapping.
export function connections(points: Vec3[], threshold=.52) {
  const seen = new Set<number>();
  const edges: {a:number;b:number;strength:number}[] = [];
  for(let i=0;i<points.length;i++){
    const [x,y,z] = points[i];
    const closest: {j:number;d:number}[] = [];
    for(let j=0;j<points.length;j++){
      if (j===i) continue;
      const p=points[j];
      const d=(x-p[0])**2+(y-p[1])**2+(z-p[2])**2;
      if(d<threshold**2) closest.push({j,d});
    }
    closest.sort((a,b)=>a.d-b.d);
    for(const {j,d} of closest.slice(0,3)){
      const a=Math.min(i,j),b=Math.max(i,j),key=a*N+b;
      if(seen.has(key))continue;
      seen.add(key);
      edges.push({a,b,strength: .18+.82*(1-Math.sqrt(d)/threshold)});
    }
  }
  return edges;
}
