import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Project } from './content';
import OrigamiCanvas from './OrigamiCanvas';
import { siteUrl } from './paths';

type Rect = { left: number; top: number; width: number; height: number };

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const toStyle = (r: Rect) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
const EASING = 'cubic-bezier(.7, 0, .2, 1)';

// The open card takes two thirds of the viewport in each direction; small screens get nearly all of it.
function openRect(): Rect {
  const w = window.innerWidth, h = window.innerHeight, small = w < 760;
  const width = small ? w - 24 : w * 2 / 3, height = small ? h - 32 : h * 2 / 3;
  return { left: (w - width) / 2, top: (h - height) / 2, width, height };
}

function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

// A record spinning slowly behind the music taste section.
function Vinyl() {
  return <svg className="vinyl" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="98" fill="#2a2e33" />
    {[90, 82, 74, 66, 58, 50].map(r => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#4a5058" strokeWidth=".6" />)}
    <path d="M100 8 A92 92 0 0 1 180 54" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="5" strokeLinecap="round" />
    <circle cx="100" cy="100" r="30" fill="#b08a3e" />
    <circle cx="100" cy="100" r="22" fill="none" stroke="#8e6e2c" strokeWidth=".8" />
    <circle cx="100" cy="100" r="3" fill="#eeedea" />
  </svg>;
}

type Image = { src: string; caption: string };
type Slide = NonNullable<Project['gallery']>[number];

// A screenshot placed in the story, after the paragraph or highlight named by its `after`.
// Clicking it opens the zoom view.
function Figures({ project, at, onZoom }: { project: Project; at: string; onZoom: (image: Image) => void }) {
  return <>{project.images?.filter(image => image.after === at).map(image => <figure className="story-figure" key={image.src}>
    <button className="story-figure-zoom" onClick={() => onZoom(image)} aria-label={`Zoom in: ${image.caption}`}>
      <img src={siteUrl(image.src)} width={image.width} height={image.height} alt={`${project.name}: ${image.caption}`} decoding="async"
        onLoad={event => event.currentTarget.classList.add('is-loaded')} ref={img => { if (img?.complete) img.classList.add('is-loaded'); }} />
    </button>
    <figcaption>{image.caption}</figcaption>
  </figure>)}</>;
}

// One picture at a time in a frame of fixed shape, so the card never jumps as pictures change.
// Previews underneath, arrows and the arrow keys switch; clicking the picture opens the zoom view.
function Gallery({ project, slides, onZoom }: { project: Project; slides: Slide[]; onZoom: (image: Image) => void }) {
  const [index, setIndex] = useState(0);
  const go = (to: number) => setIndex((to + slides.length) % slides.length);
  const slide = slides[index];
  return <figure className="gallery" aria-roledescription="gallery" aria-label={`${project.name} screenshots`}
    onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); } }}>
    <button className="gallery-stage" onClick={() => onZoom(slide)} aria-label={`Zoom in: ${slide.caption}`}>
      <img key={slide.src} src={siteUrl(slide.src)} width={slide.width} height={slide.height} alt={`${project.name}: ${slide.caption}`} decoding="async" />
    </button>
    <figcaption className="gallery-bar">
      <span className="gallery-caption" aria-live="polite">{slide.caption}</span>
      <span className="gallery-controls">
        <span className="gallery-count">{index + 1} / {slides.length}</span>
        <button onClick={() => go(index - 1)} aria-label="Previous screenshot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button onClick={() => go(index + 1)} aria-label="Next screenshot"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </span>
    </figcaption>
    <div className="gallery-thumbs">{slides.map((item, i) => <button key={item.src} aria-current={i === index} onClick={() => setIndex(i)} aria-label={`Show: ${item.caption}`}>
      <img src={siteUrl(item.thumb)} alt="" />
    </button>)}</div>
  </figure>;
}

// A screenshot shown over the card: fitted to the screen first, then at full size on click.
function Zoom({ image, alt, onClose }: { image: Image; alt: string; onClose: () => void }) {
  const [full, setFull] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true });
    // Capture first, so Escape closes the zoom view and not the card underneath.
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return <div className={full ? 'zoom is-full' : 'zoom'} role="dialog" aria-modal="true" aria-label={image.caption} onClick={onClose}>
    <button className="zoom-close" ref={closeButton} onClick={onClose} aria-label="Close zoom">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/></svg>
    </button>
    <div className="zoom-frame">
      <img src={siteUrl(image.src)} alt={alt} onClick={e => { e.stopPropagation(); setFull(f => !f); }} />
    </div>
    <p className="zoom-caption">{image.caption} · {full ? 'Click the image to fit it to the screen' : 'Click the image to see it at full size'}</p>
  </div>;
}

// Types the hook out once the card is open (about 9s), holds it for a moment,
// and only then lets the rest of the card in.
const TYPE_DELAY = 34, HOLD_AFTER_TYPING = 1500;
function useTyping(texts: string[] | undefined, active: boolean) {
  const total = texts ? texts.join('').length : 0;
  const instant = !texts || prefersReduced();
  const [count, setCount] = useState(instant ? Infinity : 0);
  const [revealed, setRevealed] = useState(instant);
  useEffect(() => {
    if (!active || !texts || revealed) return;
    if (count >= total) {
      const id = window.setTimeout(() => setRevealed(true), HOLD_AFTER_TYPING);
      return () => window.clearTimeout(id);
    }
    const delay = count === 0 ? 700 : count === texts[0].length ? 500 : TYPE_DELAY;
    const id = window.setTimeout(() => setCount(c => c + 1), delay);
    return () => window.clearTimeout(id);
  }, [active, count, texts, total, revealed]);
  return { count, typed: count >= total, done: revealed, finish: () => { setCount(Infinity); setRevealed(true); } };
}

function Typed({ text, shown, caret }: { text: string; shown: number; caret: boolean }) {
  const n = Math.max(0, Math.min(text.length, shown));
  return <>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true">{text.slice(0, n)}{caret && <span className="typing-caret" />}<span className="typing-rest">{text.slice(n)}</span></span>
  </>;
}

function ExpandedProject({ project, origin, onClosed }: { project: Project; origin: HTMLElement; onClosed: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState<Image | null>(null);
  const typing = useTyping(project.hook, open);

  // Start fetching the screenshots as soon as the card opens, so they are ready by the time
  // the reader reaches them (Lofer only shows them once its question has been typed out).
  useEffect(() => { [...project.images ?? [], ...project.gallery ?? []].forEach(image => { new window.Image().src = siteUrl(image.src); }); }, [project]);

  const close = () => {
    const node = card.current;
    if (!node || closing.current) return;
    closing.current = true;
    setOpen(false);
    const animation = node.animate([toStyle(node.getBoundingClientRect()), toStyle(origin.getBoundingClientRect())], { duration: prefersReduced() ? 0 : 640, delay: prefersReduced() ? 0 : 160, easing: EASING, fill: 'forwards' });
    // The card it came from stays hidden until onClosed re-renders, and a hidden button can't take focus.
    animation.onfinish = () => { flushSync(onClosed); origin.focus({ preventScroll: true }); };
  };

  useLayoutEffect(() => {
    const node = card.current;
    if (!node) return;
    const to = openRect();
    Object.assign(node.style, toStyle(to));
    const animation = node.animate([toStyle(origin.getBoundingClientRect()), toStyle(to)], { duration: prefersReduced() ? 0 : 720, easing: EASING });
    animation.onfinish = () => closeButton.current?.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() => setOpen(true));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onResize = () => { if (!closing.current) Object.assign(node.style, toStyle(openRect())); };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = overflow; window.removeEventListener('resize', onResize); };
  }, [origin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const titleId = `project-${project.origami}`;
  return <>
    <div className={open ? 'expanded-backdrop is-open' : 'expanded-backdrop'} onClick={close} />
    <div className={`expanded-card${open ? ' is-open' : ''}`} ref={card} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <OrigamiCanvas className="expanded-origami" name={project.origami} unfolded={open} />
      <button className="expanded-close" ref={closeButton} onClick={close} aria-label={`Close ${project.name}`}>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/></svg>
      </button>
      <div className="expanded-content">
        <div className="expanded-text">
          <h2 id={titleId}>{project.name}</h2>
          {project.facts && <p className="expanded-facts">{project.facts}</p>}
          {project.hook && <div className="expanded-hook" onClick={typing.finish}>
            <p className="expanded-hook-question"><Typed text={project.hook[0]} shown={typing.count} caret={!typing.typed && typing.count <= project.hook[0].length} /></p>
            <p><Typed text={project.hook[1]} shown={typing.count - project.hook[0].length} caret={!typing.typed && typing.count > project.hook[0].length} /></p>
            {!typing.done && <button className="typing-skip" onClick={typing.finish}>Skip</button>}
          </div>}
          {typing.done && <div className={project.hook ? 'expanded-rest is-revealed' : 'expanded-rest'}>
          {[project.summary ?? project.description].flat().map(paragraph => <p className="expanded-summary" key={paragraph}>{paragraph}</p>)}
          <Figures project={project} at="summary" onZoom={setZoomed} />
          {project.gallery && <Gallery project={project} slides={project.gallery} onZoom={setZoomed} />}
          {project.musicTaste && <section className="music-taste" aria-labelledby="music-taste-title">
            <Vinyl />
            <h3 id="music-taste-title">Zoe’s music taste</h3>
            <dl>
              <div><dt>Favourite genres</dt><dd>{project.musicTaste.genres.join(' · ')}</dd></div>
              <div><dt>Favourite band</dt><dd>{project.musicTaste.band}</dd></div>
            </dl>
          </section>}
          {project.highlights && <>
            <h3>{project.highlightsTitle}</h3>
            <div className="expanded-highlights">{project.highlights.map(item => <div key={item.title}>
              <div className="highlight"><h4>{item.title}</h4><p>{item.text}</p></div>
              <Figures project={project} at={item.title} onZoom={setZoomed} />
            </div>)}</div>
          </>}
          {project.note && <p className="expanded-note">{project.note}</p>}
          <Figures project={project} at="note" onZoom={setZoomed} />
          {project.url && <div className="expanded-link-row">
            <a className="expanded-link" href={project.url} target="_blank" rel="noreferrer">{project.linkLabel ?? 'Visit'} <Arrow /></a>
            {project.linkNote && <p>{project.linkNote}</p>}
          </div>}
          </div>}
        </div>
      </div>
    </div>
    {zoomed && <Zoom image={zoomed} alt={`${project.name}: ${zoomed.caption}`} onClose={() => setZoomed(null)} />}
  </>;
}

// A small status tag with a softly pulsing dot, for featured projects.
function Badge({ text }: { text: string }) {
  return <span className="badge"><span className="badge-dot" aria-hidden="true" />{text}</span>;
}

// Cards with an origami each; a click unfolds the card into a larger one with the details.
export default function OrigamiGallery({ items }: { items: Project[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState<{ project: Project; origin: HTMLElement } | null>(null);

  // A link like /work?open=lofer opens that card once the page is ready.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const project = items.find(item => item.origami === params.get('open'));
    const origin = project && document.querySelector<HTMLElement>(`[data-origami="${project.origami}"]`);
    if (!project || !origin) return;
    history.replaceState(null, '', window.location.pathname);
    // Arriving through a page transition, wait until the origami has landed in its card, then unfold it.
    let cancelled = false;
    const revealed = (window as unknown as { __pageRevealed?: Promise<void> }).__pageRevealed ?? Promise.resolve();
    revealed.then(() => requestAnimationFrame(() => { if (!cancelled) setActive({ project, origin }); }));
    return () => { cancelled = true; };
  }, [items]);

  return <>
    <div className={`origami-grid${items.length === 3 ? ' origami-grid-three' : ''}`}>{items.map(project => <button key={project.name} className="origami-card"
      data-active={active?.project === project || undefined} data-origami={project.origami}
      onPointerEnter={() => setHovered(project.name)} onPointerLeave={() => setHovered(null)}
      onFocus={() => setHovered(project.name)} onBlur={() => setHovered(null)}
      onClick={e => setActive({ project, origin: e.currentTarget })}
      aria-haspopup="dialog">
      <OrigamiCanvas className="origami-card-canvas" name={project.origami} hovered={hovered === project.name} assemble transitionName={`origami-${project.origami}`} />
      <span className="origami-card-text">
        {project.badge && <Badge text={project.badge} />}
        <span className="origami-card-title">{project.name}</span>
        <span className="origami-card-description">{project.description}</span>
        <span className="origami-card-cue">Unfold</span>
      </span>
    </button>)}</div>
    {active && <ExpandedProject project={active.project} origin={active.origin} onClosed={() => setActive(null)} />}
  </>;
}

// A compact row of origamis for the home page; each one links to its card on the full page.
export function OrigamiLinks({ items, page, cue, featured = false }: { items: Project[]; page: string; cue: string; featured?: boolean }) {
  const [hovered, setHovered] = useState<string | null>(null);
  return <ul className={featured ? 'origami-links origami-links-featured' : 'origami-links'}>{items.map(item => <li key={item.name}>
    <a href={siteUrl(`${page}?open=${item.origami}`)}
      onPointerEnter={() => setHovered(item.name)} onPointerLeave={() => setHovered(null)}
      onFocus={() => setHovered(item.name)} onBlur={() => setHovered(null)}>
      <OrigamiCanvas className="origami-link-canvas" name={item.origami} hovered={hovered === item.name} assemble transitionName={`origami-${item.origami}`} />
      {item.badge && <Badge text={item.badge} />}
      <span className="origami-link-name">{item.name}</span>
      <span className="origami-link-type">{item.type}</span>
      <span className="origami-link-cue">{cue}</span>
    </a>
  </li>)}</ul>;
}
