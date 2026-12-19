#!/usr/bin/env node
// After the build: gives every page its own index.html, so GitHub Pages
// answers a shared story link with 200 (it used to be the 404 page) and
// the link shows that story's own title, line and cover in Messages. The
// app still draws the page; only the <head> differs.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(APP, 'dist');
const SITE = 'https://mannp09.github.io/fablewick/';
const HOST = 'https://mannp09.github.io';

const template = readFileSync(path.join(DIST, 'index.html'), 'utf8');
const data = (name) => JSON.parse(readFileSync(path.join(APP, `src/data/${name}.json`), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const SLOT = /<!-- page:start -->[\s\S]*?<!-- page:end -->/;
if (!SLOT.test(template)) throw new Error('prerender: index.html has lost its page:start / page:end block');

function head({ route, title, description, image, width, height }) {
  const url = SITE + (route ? `${route}/` : '');
  return [
    '<!-- page:start -->',
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${route.includes('read/') ? 'book' : 'website'}" />`,
    `<meta property="og:site_name" content="Fablewick" />`,
    `<meta property="og:title" content="${esc(title.replace(/ \| Fablewick$/, ''))}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${HOST}${image}" />`,
    `<meta property="og:image:width" content="${width}" />`,
    `<meta property="og:image:height" content="${height}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    '<!-- page:end -->',
  ].join('\n    ');
}

const wide = { width: 1200, height: 630 };
const cover = { width: 1600, height: 900 };
const pages = [
  {
    route: '',
    title: 'Fablewick',
    description: 'A free storybook library for curious kids, in five languages.',
    image: '/fablewick/og/fablewick-logo.jpg',
    ...wide,
  },
  {
    route: 'heritage',
    title: 'Ramkabir, the Heritage Edition | Fablewick',
    description: 'Five stories from the Ram and Kabir tradition, in three reading levels. English, Hindi and Gujarati.',
    image: '/fablewick/og/ramkabir-logo.jpg',
    ...wide,
  },
  ...data('fablewick').map((b) => ({
    route: `read/${b.slug}`,
    title: `${b.title} | Fablewick`,
    description: b.i18n.covers.en,
    image: b.art.coverTrim1600,
    ...cover,
  })),
  ...data('ramkabir').map((b) => ({
    route: `heritage/read/${b.slug}`,
    title: `${b.title.en} | Fablewick`,
    description: b.moral.en,
    image: b.art.coverTrim1600,
    ...cover,
  })),
];

for (const page of pages) {
  const dir = path.join(DIST, page.route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), template.replace(SLOT, () => head(page)));
}

// Any other address still opens the app, which says the page isn't here.
writeFileSync(
  path.join(DIST, '404.html'),
  template.replace(SLOT, () => '<title>Fablewick</title>\n    <meta name="robots" content="noindex" />'),
);

// public/.gitignore is for public/ only. Copied along to the repo root it
// would replace the root's own, which keeps private files out of git.
rmSync(path.join(DIST, '.gitignore'), { force: true });

console.log(`prerender: ${pages.length} pages and 404.html`);
