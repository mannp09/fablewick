import { useEffect } from 'react';

// Keeps the tab title and the page language in step with what is on
// screen. The static pages scripts/prerender.mjs writes carry the same
// titles, so a shared link and an in-app visit read alike.
export default function PageMeta({ title, lang }: { title: string; lang: string }) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;
  }, [title, lang]);
  return null;
}
