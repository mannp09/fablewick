// Where each reader left off. The key prefixes are the ones the site has
// always used, so nobody's place was lost in the redesign.
export type Shelf = 'fablewick' | 'ramkabir';

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable: reading still works, it just isn't remembered
  }
}

/** The story page last open (1 is the first page after the cover), or null. */
export function readProgress(shelf: Shelf, slug: string): number | null {
  const n = Number(read(`${shelf}.progress.${slug}`));
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function saveProgress(shelf: Shelf, slug: string, page: number) {
  write(`${shelf}.progress.${slug}`, String(page));
  write(`${shelf}.last`, slug);
}

/** A finished story starts over from its cover next time. */
export function clearProgress(shelf: Shelf, slug: string) {
  write(`${shelf}.progress.${slug}`, null);
  if (read(`${shelf}.last`) === slug) write(`${shelf}.last`, null);
}

/** The story to offer first: the one half read, else tonight's pick. */
export function leadStory<T extends { slug: string }>(shelf: Shelf, books: T[]): { book: T; resumed: boolean } {
  const last = read(`${shelf}.last`);
  const half = books.find((b) => b.slug === last && readProgress(shelf, b.slug) !== null);
  if (half) return { book: half, resumed: true };
  const now = new Date();
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return { book: books[day % books.length], resumed: false };
}

const LEVELS = ['kids', 'adults', 'seniors'];

export function readLevel(): string {
  const saved = read('ramkabir.level');
  return saved && LEVELS.includes(saved) ? saved : 'kids';
}
export function saveLevel(level: string) {
  write('ramkabir.level', level);
}

export const TEXT_SIZES = [0.88, 1, 1.15, 1.32, 1.5];
export function readTextSize(): number {
  const raw = read('fablewick.textsize');
  const n = Number(raw);
  return raw !== null && Number.isInteger(n) && n >= 0 && n < TEXT_SIZES.length ? n : 1;
}
export function saveTextSize(index: number) {
  write('fablewick.textsize', String(index));
}
