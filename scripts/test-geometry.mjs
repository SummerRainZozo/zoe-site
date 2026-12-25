import assert from 'node:assert/strict';
import { N, SHAPES, PERIOD, HOLD, DISPERSE, patternAt, connections, introPattern, INTRO_DURATION, VIRGO } from '../src/geometry.ts';
assert.equal(SHAPES.length, 5);
for (let t=0;t<PERIOD*SHAPES.length;t+=.1) {
  const pattern=patternAt(t);
  assert.equal(pattern.particles.length,N);
  assert(pattern.particles.flat().every(Number.isFinite));
  assert(pattern.visibility>=.299&&pattern.visibility<=1.001);
  for(const e of connections(pattern.particles)){
    assert(e.a>=0&&e.b<N&&e.a<e.b);
    assert(e.strength>0&&e.strength<=1);
  }
}
function maxDifference(a,b){return Math.max(...a.map((p,i)=>Math.hypot(...p.map((x,j)=>x-b[i][j]))));}
for(let k=0;k<SHAPES.length;k++){
  const t=k*PERIOD;
  assert(maxDifference(patternAt(t).particles,SHAPES[k])<1e-8);
  for(const end of [HOLD,HOLD+DISPERSE,PERIOD]){
    assert(maxDifference(patternAt(t+end-1e-5).particles,patternAt(t+end+1e-5).particles)<1e-4);
  }
}
assert(maxDifference(patternAt(PERIOD*SHAPES.length).particles,SHAPES[0])<1e-8);
assert(maxDifference(introPattern(0).particles, VIRGO)<1e-8);
assert(maxDifference(introPattern(INTRO_DURATION).particles, SHAPES[0])<1e-8);
for (const t of [1.8, 3, 4.8, INTRO_DURATION]) {
  assert(maxDifference(introPattern(t-1e-5).particles, introPattern(t+1e-5).particles)<1e-4);
}
console.log('PASS: five shapes, seamless cycle, finite points, continuous transitions, valid connections.');
