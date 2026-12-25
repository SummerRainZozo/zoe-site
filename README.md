# Zoe Gong — personal website

Initial draft of a personal website: a mathematical landing page with understated motion, a Selected work page and a Life page. No tracking, server or Vercel.

## Run locally
1. Install Node.js 22+.
2. In this folder, run:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. To test the production build, run `npm run build` then `npm run preview`.

## Edit content and design
- `src/content.ts` — profile, goal, projects and Life cards. Phrases wrapped in `**` in the goal are highlighted; project images use `after` to sit after the summary, a highlight or the note.
- `src/App.tsx` — landing page, intro timeline, About cards and page routing (`/work`, `/life`).
- `src/OrigamiGallery.tsx` — origami cards that unfold into a larger card, used by Work and Life.
- `src/origami.ts` — dot-and-line origami models; `src/OrigamiCanvas.tsx` draws and animates them.
- `src/ParticleSculpture.tsx` and `src/geometry.ts` — the landing sculpture (ZOE, sphere, torus, Möbius strip, trefoil knot) and its shape timeline.
- `src/BackgroundField.tsx` — faint twisting line forms behind the page.
- `src/style.css` — linen grey, graphite and ochre gold palette; layout and typography.
- `public/` — résumé and project screenshots.

Optima is the preferred local typeface; Belleza (SIL OFL, via Fontsource) is bundled as a close fallback. Visitors with reduced motion see static versions of every animation.

## Publish with GitHub Pages
The site is built to be served from the root of a domain, such as the `<username>.github.io` user site or a custom domain. `npm run build` also writes `404.html`, so `/work` and `/life` load when opened directly.

1. In the repository, go to **Settings → Pages** and select **GitHub Actions** as the source.
2. Go to **Actions → Deploy personal website → Run workflow**.

The workflow is manual: pushing alone doesn't redeploy. It can be switched to run on pushes to `main` later.

## Portable preview
`npm run preview:file` produces a single self-contained HTML file that opens offline. `npm test` verifies the sculpture geometry and transition continuity.
