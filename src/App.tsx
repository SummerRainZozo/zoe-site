import { profile, sections, life, journey, featuredProjects, moreProjects } from './content';
import ParticleSculpture from './ParticleSculpture';
import BackgroundField from './BackgroundField';
import OrigamiGallery, { OrigamiLinks } from './OrigamiGallery';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clamp } from './geometry';
import { siteUrl, pagePath } from './paths';

type SectionId = typeof sections[number]['id'];

function Arrow({ expanded = false }: { expanded?: boolean }) {
  return <svg className={expanded ? 'arrow expanded' : 'arrow'} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function Details({ id }: { id: SectionId }) {
  switch (id) {
    case 'about':
      return <ol className="journey">{journey.map(step => <li key={step.stage}>
        <span className="journey-stage">{step.stage}</span>
        <div><h3>{step.title}</h3><p>{step.text}</p></div>
      </li>)}</ol>;
    case 'work':
      return <>
        <h3 className="group-title">Current focus</h3>
        <OrigamiGallery items={featuredProjects} />
        <h3 className="group-title">More projects</h3>
        <OrigamiGallery items={moreProjects} />
      </>;
    case 'life':
      return <OrigamiGallery items={life} />;
  }
}

// Highlights sweep in the first time the section scrolls into view.
function Goal() {
  const node = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!node.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } }, { threshold: .35 });
    observer.observe(node.current);
    return () => observer.disconnect();
  }, []);
  return <div className={seen ? 'goal is-seen' : 'goal'} ref={node}>{profile.goal.map(paragraph => <p key={paragraph}>
    {paragraph.split('**').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}
  </p>)}</div>;
}

// The intro plays on a fresh visit or a refresh, not when arriving from another page of the site.
function arrivedFromSite() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'reload') return false;
  if (navigation?.type === 'back_forward') return true;
  try { return new URL(document.referrer).origin === window.location.origin; } catch { return false; }
}

// The intro plays on one timeline shared by the sculpture, its move to the side and the veil.
const INTRO_LENGTH = 7.4, INTRO_SPEED = 1.4, VEIL_FADE_START = .78;

function HeroVisual() {
  const visual = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const clock = useRef<number | null>(window.matchMedia('(prefers-reduced-motion: reduce)').matches || arrivedFromSite() ? null : 0);
  const scrubbing = useRef(false);
  const seek = useRef((_time: number) => {});
  const [introDone, setIntroDone] = useState(clock.current === null);

  useLayoutEffect(() => {
    const node = visual.current;
    if (!node || clock.current === null) return;
    const rect = node.getBoundingClientRect();
    const scale = Math.max(1, Math.min(window.innerWidth * .85 / rect.width, window.innerHeight * .8 / rect.height));
    const x = window.innerWidth / 2 - (rect.left + rect.width / 2);
    const y = window.innerHeight / 2 - (rect.top + rect.height / 2);
    const animation = node.animate([
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, offset: 0 },
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, offset: .78 },
      { transform: 'translate(0, 0) scale(1)', offset: 1 },
    ], { duration: INTRO_LENGTH * 1000, easing: 'ease-in-out' });
    animation.pause();
    let raf = 0, last = performance.now();
    const finish = () => { cancelAnimationFrame(raf); animation.cancel(); clock.current = null; setIntroDone(true); };
    seek.current = time => {
      const t = Math.max(0, Math.min(INTRO_LENGTH, time));
      if (t >= INTRO_LENGTH) return finish();
      clock.current = t;
      animation.currentTime = t * 1000;
      veil.current?.style.setProperty('opacity', String(1 - clamp((t / INTRO_LENGTH - VEIL_FADE_START) / (1 - VEIL_FADE_START))));
      timeline.current?.style.setProperty('--progress', String(t / INTRO_LENGTH));
      timeline.current?.setAttribute('aria-valuenow', String(Math.round(t / INTRO_LENGTH * 100)));
    };
    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, .05); last = now;
      if (!scrubbing.current) seek.current((clock.current ?? 0) + delta * INTRO_SPEED);
      if (clock.current !== null) raf = requestAnimationFrame(tick);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', onKey);
    seek.current(0);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); animation.cancel(); window.removeEventListener('keydown', onKey); };
  }, []);

  const scrubTo = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seek.current((e.clientX - rect.left) / rect.width * INTRO_LENGTH);
  };
  const stopScrub = () => { scrubbing.current = false; };

  return <>
    {!introDone && <div className="intro-veil" ref={veil} aria-hidden="true" />}
    <div className="hero-visual" ref={visual}><ParticleSculpture clock={clock} /></div>
    {!introDone && <div className="intro-controls">
      <div className="intro-timeline" ref={timeline} role="slider" tabIndex={0} aria-label="Intro animation timeline" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
        onPointerDown={e => { scrubbing.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrubTo(e); }}
        onPointerMove={e => { if (scrubbing.current) scrubTo(e); }}
        onPointerUp={stopScrub} onPointerCancel={stopScrub}
        onKeyDown={e => {
          const step = e.key === 'ArrowRight' ? .5 : e.key === 'ArrowLeft' ? -.5 : 0;
          if (step) { e.preventDefault(); seek.current((clock.current ?? 0) + step); }
        }}>
        <span className="intro-timeline-track"><span className="intro-timeline-fill" /><span className="intro-timeline-thumb" /></span>
      </div>
      <button className="intro-skip" onClick={() => seek.current(INTRO_LENGTH)}>Skip intro</button>
    </div>}
  </>;
}

export default function App() {
  const page = pagePath();
  const currentPage = sections.find(s => s.id === page && s.id !== 'about');

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <BackgroundField />
    <div className="site">
      <header className="site-header">
        <a className="masthead" href={siteUrl('/')} aria-label="Zoe Gong home">{profile.name}</a>
        <nav aria-label="Main navigation">
          {sections.map(s => <a key={s.id} href={siteUrl(s.id === 'about' ? '/#about' : '/'+s.id)} aria-current={currentPage?.id === s.id ? 'page' : undefined}>{s.id === 'work' ? 'Work' : s.id === 'life' ? 'Life' : s.title}</a>)}
        </nav>
      </header>
      <main id="main">
        {currentPage ? <section className="work-page" aria-labelledby="page-title">
          <a className="back-link" href={siteUrl('/')}>← Back to home</a>
          <h1 id="page-title">{currentPage.title}</h1>
          <p className="work-intro">{currentPage.description}</p>
          <Details id={currentPage.id} />
        </section> : <>
        <section className="hero" aria-labelledby="name">
          <div className="hero-copy">
            <img className="portrait" src={siteUrl('/profile.jpg')} alt="Portrait of Zoe Gong" width="599" height="760" />
            <h1 id="name">{profile.name}</h1>
            <p className="descriptor">{profile.descriptor}</p>
            <div className="intro"><p>{profile.bio}</p></div>
            <div className="hero-actions">
              <a className="button" href={siteUrl('/work')}>See my work</a>
              <a className="intro-link" href="#goal">More about me</a>
            </div>
          </div>
          <HeroVisual />
        </section>
        <section className="about-section goal-section" id="goal" aria-labelledby="goal-title">
          <h2 id="goal-title">What drives me</h2>
          <Goal />
        </section>
        <section className="about-section" id="about" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <Details id="about" />
        </section>
        <section className="about-section" id="work" aria-labelledby="work-title">
          <div className="section-head">
            <h2 id="work-title">Selected work</h2>
            <a className="intro-link" href={siteUrl('/work')}>See all work</a>
          </div>
          <h3 className="group-title">Current focus</h3>
          <OrigamiLinks items={featuredProjects} page="/work" cue="View project" featured />
          <h3 className="group-title">More projects</h3>
          <OrigamiLinks items={moreProjects} page="/work" cue="View project" />
        </section>
        <section className="about-section" id="life" aria-labelledby="life-title">
          <div className="section-head">
            <h2 id="life-title">Life beyond work</h2>
            <a className="intro-link" href={siteUrl('/life')}>More on life</a>
          </div>
          <p className="section-lede">{sections.find(s => s.id === 'life')!.description}</p>
          <OrigamiLinks items={life} page="/life" cue="Read more" />
        </section>
        <section className="about-section contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Get in touch</h2>
          <p className="section-lede">The easiest way to reach me is a message on LinkedIn. My résumé has the full detail.</p>
          <div className="hero-actions">
            {profile.email && <a className="button" href={`mailto:${profile.email}`}>Email me</a>}
            <a className={profile.email ? 'button button-quiet' : 'button'} href={profile.linkedin} target="_blank" rel="noreferrer">Message me on LinkedIn <Arrow /></a>
            <a className="button button-quiet" href={siteUrl('/zoe-gong-resume.pdf')} target="_blank" rel="noreferrer">Open my résumé <Arrow /></a>
          </div>
        </section>
        </>}
      </main>
      <footer>
        <span>{profile.location}</span>
        <div className="footer-links">
          <a href={siteUrl('/zoe-gong-resume.pdf')} target="_blank" rel="noreferrer">Résumé <Arrow/></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow/></a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub <Arrow/></a>
        </div>
      </footer>
    </div>
  </>;
}
