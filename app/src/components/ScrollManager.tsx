import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const positions = new Map<string, number>();
const isStory = (path: string) => /(^|\/)read\//.test(path);

// Where the page sits after a move: an #anchor scrolls to its section,
// closing a story returns to the spot it was opened from, and any other
// move starts at the top.
export default function ScrollManager() {
  const { pathname: address, hash, key } = useLocation();
  // A page opened from its own link carries a closing slash; in-app links don't.
  const pathname = address.replace(/\/+$/, '') || '/';
  const last = useRef({ path: pathname, first: true });

  useLayoutEffect(() => {
    const from = last.current;
    last.current = { path: pathname, first: false };
    if (!isStory(pathname)) {
      if (hash) {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const smooth = !from.first && from.path === pathname && !still;
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
      } else if (!from.first && isStory(from.path)) {
        window.scrollTo(0, positions.get(pathname) ?? 0);
      } else if (!from.first) {
        window.scrollTo(0, 0);
      }
    }
    const onScroll = () => {
      if (!isStory(pathname)) positions.set(pathname, window.scrollY);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname, hash, key]);

  return null;
}
