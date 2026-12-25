// The site is served under a base path (/zoe-site/ on GitHub Pages). Paths in the code are written
// from the site root, like '/work' or '/lofer/hero.jpg', and pass through here to get the base.
const BASE = import.meta.env.BASE_URL;
export const siteUrl = (path: string) => BASE + path.replace(/^\//, '');
export const pagePath = () => window.location.pathname.slice(BASE.length - 1).replace(/\/$/, '').slice(1);
