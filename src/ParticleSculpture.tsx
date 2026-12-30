import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { N, SHAPES, SHAPE_NAMES, HOLD, DISPERSE, REBUILD, PERIOD, ease, connections, patternAt, introPattern, INTRO_DURATION } from './geometry';

const CYCLE = PERIOD * SHAPES.length;

// The visitor's pointer is a soft field: within it, dots part a little and lines warm.
// Displacement happens on screen, after projection, so lines stay joined to their dots.
const FIELD = `
  uniform vec2 pointer; uniform float field; uniform float aspect;
  float applyField(inout vec4 position){
    vec2 ndc = position.xy / position.w;
    vec2 d = (ndc - pointer) * vec2(aspect, 1.0);
    float r = length(d);
    float f = field * exp(-r * r / .075);
    vec2 dir = r > .0001 ? d / r : vec2(0.0);
    ndc += dir * f * .075 / vec2(aspect, 1.0);
    position.xy = ndc * position.w;
    return f;
  }
`;


const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function FallbackSphere(){
  const points=SHAPES[0].map(([x,y,z])=>({x:150+x*80,y:150+y*80,z}));
  return <svg className="sculpture-fallback" viewBox="0 0 300 300" aria-hidden="true">
    {connections(SHAPES[0]).map(({a,b,strength})=><line key={a+':'+b} x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y} stroke="#A8873F" strokeWidth="1" opacity={strength*.55}/>)}
    {points.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={1.8+.3*p.z} fill="#2F353B" opacity={.45+.13*p.z}/>)}
  </svg>;
}

// While `clock` holds a time, the intro timeline drives the animation instead of the internal clock.
export default function ParticleSculpture({clock}:{clock?:{current:number|null}}){
  const stage = useRef<HTMLDivElement>(null);
  const [paused,setPaused] = useState(prefersReduced);
  const [available,setAvailable] = useState(false);
  const pauseRef = useRef(paused);
  useEffect(()=>{pauseRef.current=paused;},[paused]);
  // The shape timeline: dragging sets the time within the shape cycle; arrow keys step between shapes.
  const timeline = useRef<HTMLDivElement>(null);
  const scrub = useRef<number|null>(null);
  const jump = useRef(0);
  const [introOver,setIntroOver] = useState(()=>!clock || clock.current===null);
  const [shape,setShape] = useState(0);

  useEffect(()=>{
    const node=stage.current;
    if(!node || prefersReduced()) return;
    let renderer: THREE.WebGLRenderer;
    try{ renderer = new THREE.WebGLRenderer({alpha:true,antialias:true}); }
    catch {return;}
    renderer.setClearColor(0,0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
    renderer.domElement.setAttribute('aria-hidden','true');
    node.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,1,.1,30);
    camera.position.set(0,0,5.6);
    const group=new THREE.Group();
    scene.add(group);

    const pixelRatio=renderer.getPixelRatio();
    const fieldUniforms={pointer:{value:new THREE.Vector2(0,0)}, field:{value:0}, aspect:{value:1}};
    const pointBuffer=new Float32Array(N*3);
    const pointGeo=new THREE.BufferGeometry();
    pointGeo.setAttribute('position',new THREE.BufferAttribute(pointBuffer,3).setUsage(THREE.DynamicDrawUsage));
    const pointMaterial=new THREE.ShaderMaterial({
      uniforms:{ tint:{value:new THREE.Color('#2F353B')}, warm:{value:new THREE.Color('#8E6E2C')}, ratio:{value:pixelRatio}, pointer:fieldUniforms.pointer, field:fieldUniforms.field, aspect:fieldUniforms.aspect},
      vertexShader:FIELD+`
        uniform float ratio; varying float opacity; varying float glow;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_Position = projectionMatrix * mv;
          glow = applyField(gl_Position);
          float d=clamp((7.0+mv.z)/2.8,0.0,1.0);
          gl_PointSize=(3.0+2.0*d)*(1.0+.3*glow)*ratio;
          opacity=.55+.4*d;
        }
      `,
      fragmentShader:`
        uniform vec3 tint; uniform vec3 warm; varying float opacity; varying float glow;
        void main(){
          float d=length(gl_PointCoord-vec2(.5));
          float edge=1.0-smoothstep(.31,.5,d);
          if(edge < .01) discard;
          gl_FragColor=vec4(mix(tint,warm,glow*.7),opacity*edge);
          #include <colorspace_fragment>
        }
      `,
      transparent:true, depthWrite:false, depthTest:false
    });
    const dots=new THREE.Points(pointGeo,pointMaterial); dots.frustumCulled=false; dots.renderOrder=2;
    group.add(dots);

    const maxEdges=N*3;
    const lineBuffer=new Float32Array(maxEdges*2*3);
    const strengths=new Float32Array(maxEdges*2);
    const lineGeo=new THREE.BufferGeometry();
    lineGeo.setAttribute('position',new THREE.BufferAttribute(lineBuffer,3).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setAttribute('strength',new THREE.BufferAttribute(strengths,1).setUsage(THREE.DynamicDrawUsage));
    const lineMaterial=new THREE.ShaderMaterial({
      uniforms:{tint:{value:new THREE.Color('#A8873F')}, warm:{value:new THREE.Color('#C49A3C')}, visibility:{value:1}, pointer:fieldUniforms.pointer, field:fieldUniforms.field, aspect:fieldUniforms.aspect},
      vertexShader:FIELD+`
        attribute float strength; varying float opacity; varying float glow;
        uniform float visibility;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.0);
          gl_Position=projectionMatrix*mv;
          glow=applyField(gl_Position);
          float d=clamp((7.0+mv.z)/2.8,0.0,1.0);
          opacity=min(1.0,(.28+.32*d)*strength*visibility*(1.0+1.8*glow));
        }
      `,
      fragmentShader:`
        uniform vec3 tint; uniform vec3 warm; varying float opacity; varying float glow;
        void main(){
          gl_FragColor=vec4(mix(tint,warm,glow),opacity);
          #include <colorspace_fragment>
        }
      `,
      transparent:true, depthWrite:false, depthTest:false
    });
    const lines=new THREE.LineSegments(lineGeo,lineMaterial); lines.frustumCulled=false;
    group.add(lines);
    // Without an intro to drive it, start straight at the shape cycle.
    let elapsed=clock&&clock.current===null?INTRO_DURATION:0, last=performance.now(), raf=0, destroyed=false;
    let rendered=false, introEnded=false, shownShape=0;
    const resize=()=>{
      const w=node.clientWidth,h=node.clientHeight;
      if(w>0&&h>0){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();fieldUniforms.aspect.value=w/h;renderer.render(scene,camera);}
    };
    const observer=new ResizeObserver(resize); observer.observe(node); resize();
    let pointerX=0,pointerY=0,smoothX=0,smoothY=0;
    // The field follows a mouse while it is over the sculpture, and a finger while it touches it.
    // Dragging sideways spins the sculpture; it keeps turning a little after release, then settles.
    let fieldTarget=0, field=0, spin=0, spinVelocity=0, dragging=false, dragX=0, dragTime=0;
    const locate=(e:PointerEvent)=>{
      const rect=node.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width, y=(e.clientY-rect.top)/rect.height;
      fieldUniforms.pointer.value.set(x*2-1,1-y*2);
      return rect;
    };
    const move=(e:PointerEvent)=>{
      const rect=locate(e);
      if(e.pointerType!=='touch'){pointerX=(e.clientX-rect.left)/rect.width-.5;pointerY=(e.clientY-rect.top)/rect.height-.5;fieldTarget=1;}
      if(dragging){
        const now=performance.now(), step=(e.clientX-dragX)/rect.width*3.2, dt=Math.max(.008,(now-dragTime)/1000);
        spin+=step; spinVelocity=spinVelocity*.6+(step/dt)*.4; dragX=e.clientX; dragTime=now;
      }
    };
    const down=(e:PointerEvent)=>{
      if(e.button>0||(clock?.current ?? null)!==null)return;
      locate(e); dragging=true; dragX=e.clientX; dragTime=performance.now(); spinVelocity=0; fieldTarget=1;
      node.setPointerCapture(e.pointerId); node.classList.add('is-dragging');
    };
    const up=(e:PointerEvent)=>{
      if(!dragging)return;
      dragging=false; node.classList.remove('is-dragging');
      if(performance.now()-dragTime>80)spinVelocity=0;
      if(e.pointerType==='touch')fieldTarget=0;
    };
    const leave=(e:PointerEvent)=>{if(dragging)return;pointerX=0;pointerY=0;fieldTarget=0;void e;};
    node.addEventListener('pointermove',move);node.addEventListener('pointerleave',leave);
    node.addEventListener('pointerdown',down);node.addEventListener('pointerup',up);node.addEventListener('pointercancel',up);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduced=()=>setPaused(reduced.matches);
    reduced.addEventListener('change',onReduced);
    const onLost=(event:Event)=>{event.preventDefault();setAvailable(false);};
    renderer.domElement.addEventListener('webglcontextlost',onLost);
    const animate=(now:number)=>{
      if(destroyed)return;
      const delta=Math.min((now-last)/1000,.05);last=now;
      const introTime=clock?.current ?? null;
      if(introTime===null&&!introEnded){introEnded=true;setIntroOver(true);elapsed=Math.max(elapsed,INTRO_DURATION);}
      if(jump.current&&introTime===null){
        const current=Math.floor((((elapsed-INTRO_DURATION)%CYCLE)+CYCLE)%CYCLE/PERIOD);
        elapsed=INTRO_DURATION+((current+jump.current+SHAPES.length)%SHAPES.length)*PERIOD;
        jump.current=0; rendered=false;
      }
      if(!pauseRef.current||!rendered||introTime!==null||scrub.current!==null){
        if(scrub.current!==null)elapsed=INTRO_DURATION+scrub.current;
        else if(introTime!==null)elapsed=introTime;
        else if(!pauseRef.current)elapsed+=delta;
        const inIntro = elapsed < INTRO_DURATION;
        const {particles,visibility} = inIntro ? introPattern(elapsed) : patternAt(elapsed-INTRO_DURATION);
        const {index,phase} = inIntro ? {index: 0, phase: 0} : patternAt(elapsed-INTRO_DURATION);
        for(let i=0;i<N;i++){const p=particles[i];pointBuffer.set(p,i*3);}
        pointGeo.attributes.position.needsUpdate=true;
        const visiblePoints = Math.min(N, Math.ceil(N * elapsed / 1.4));
        pointGeo.setDrawRange(0, visiblePoints);
        const edges=connections(particles);
        let cursor=0;
        for(const edge of edges){
          if (edge.a >= visiblePoints || edge.b >= visiblePoints) continue;
          if(cursor>=maxEdges*2-1)break;
          lineBuffer.set(particles[edge.a],cursor*3);strengths[cursor++]=edge.strength;
          lineBuffer.set(particles[edge.b],cursor*3);strengths[cursor++]=edge.strength;
        }
        lineGeo.setDrawRange(0,cursor);
        lineGeo.attributes.position.needsUpdate=true;
        lineGeo.attributes.strength.needsUpdate=true;
        lineMaterial.uniforms.visibility.value=visibility;
        smoothX+=(pointerX-smoothX)*.045;smoothY+=(pointerY-smoothY)*.045;
        // No field while the opening plays, so the Virgo-to-ZOE sequence stays untouched.
        field+=((introTime===null?fieldTarget:0)-field)*Math.min(1,delta*(fieldTarget>field?7:3));
        fieldUniforms.field.value=field;
        if(!dragging){spin+=spinVelocity*delta;spinVelocity*=Math.exp(-delta*2.2);}
        const wordBlend = index === 0 ? 1 - ease((phase-HOLD)/DISPERSE) : index === SHAPES.length-1 ? ease((phase-HOLD-DISPERSE)/REBUILD) : 0;
        const rotationY = elapsed*.159+smoothX*.35+spin;
        const frontY = Math.round((rotationY-.3)/(Math.PI*2))*Math.PI*2+.3;
        group.rotation.set((.65+.25*Math.sin(elapsed*.175)+smoothY*.28)*(1-wordBlend) - .16*wordBlend, rotationY+(frontY-rotationY)*wordBlend, (.06+.08*Math.sin(elapsed*.11))*(1-wordBlend));
        renderer.render(scene,camera);
        if(!inIntro){
          timeline.current?.style.setProperty('--progress',String((((elapsed-INTRO_DURATION)%CYCLE)+CYCLE)%CYCLE/CYCLE));
          if(index!==shownShape){shownShape=index;setShape(index);}
        }
        if(!rendered){rendered=true;setAvailable(true);}
      }
      raf=requestAnimationFrame(animate);
    };
    raf=requestAnimationFrame(animate);
    return ()=>{
      destroyed=true; cancelAnimationFrame(raf);observer.disconnect();
      reduced.removeEventListener('change',onReduced);
      node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);
      node.removeEventListener('pointerdown',down);node.removeEventListener('pointerup',up);node.removeEventListener('pointercancel',up);
      renderer.domElement.removeEventListener('webglcontextlost',onLost);
      pointGeo.dispose();pointMaterial.dispose();lineGeo.dispose();lineMaterial.dispose();renderer.dispose();
      renderer.domElement.remove();
    };
  },[]);

  const scrubTo=(e:React.PointerEvent<HTMLDivElement>)=>{
    const track=e.currentTarget.querySelector('.shape-timeline-track')!.getBoundingClientRect();
    scrub.current=Math.min(.9999,Math.max(0,(e.clientX-track.left)/track.width))*CYCLE;
  };
  const stopScrub=()=>{scrub.current=null;};

  return <div className="sculpture" role="group" aria-label="Mathematical particle sculpture">
    {!available&&<FallbackSphere/>}
    <div className="sculpture-stage" ref={stage} style={{opacity:available?1:0}} aria-hidden="true"/>
    {available&&<button className="motion-control" onClick={()=>setPaused(p=>!p)} aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'}>
      {paused?<svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3l8 5-8 5z"/></svg>:<svg viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="2.5" height="10"/><rect x="9.5" y="3" width="2.5" height="10"/></svg>}
    </button>}
    {available&&introOver&&<div className="shape-timeline" ref={timeline} role="slider" tabIndex={0} aria-label="Shape timeline" aria-valuetext={SHAPE_NAMES[shape]} aria-valuemin={1} aria-valuemax={SHAPES.length} aria-valuenow={shape+1}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scrubTo(e);}}
      onPointerMove={e=>{if(scrub.current!==null)scrubTo(e);}}
      onPointerUp={stopScrub} onPointerCancel={stopScrub}
      onKeyDown={e=>{const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(step){e.preventDefault();jump.current=step;}}}>
      <span className="shape-timeline-label">{SHAPE_NAMES[shape]}</span>
      <span className="shape-timeline-track">
        {SHAPES.slice(1).map((_,i)=><span key={i} className="shape-timeline-tick" style={{left:`${(i+1)/SHAPES.length*100}%`}}/>)}
        <span className="shape-timeline-fill"/><span className="shape-timeline-thumb"/>
      </span>
    </div>}
  </div>;
}
