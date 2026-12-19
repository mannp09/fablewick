import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { fablewickBooks, getFablewickBook, type FablewickBook } from '../data';
import { useLanguage } from '../context/LanguageContext';
import { ui } from '../i18n/ui';
import StoryStage from '../stage/StoryStage';
import { textToParagraphs } from '../reader/pages';
import NotFound from './NotFound';

function Story({ book }: { book: FablewickBook }) {
  const { lang, setLang } = useLanguage();
  const next = fablewickBooks[(fablewickBooks.indexOf(book) + 1) % fablewickBooks.length];
  const { titles, covers, ends, pageTexts } = book.i18n;

  const pages = useMemo(() => {
    const texts = pageTexts[lang] ?? pageTexts.en;
    return book.art.pages.map((art, i) => ({ art, paragraphs: textToParagraphs(texts[i] ?? '') }));
  }, [book, pageTexts, lang]);

  return (
    <StoryStage
      shelf="fablewick"
      slug={book.slug}
      lang={lang}
      onLanguage={setLang}
      title={titles[lang] ?? book.title}
      coverLine={covers[lang] ?? covers.en}
      endLine={ends[lang] ?? ends.en}
      cover={book.art.coverTrim1600 ?? book.art.cover ?? book.art.pages[0]}
      pages={pages}
      home={{ to: '/', short: ui('library', lang), long: ui('backToLibrary', lang) }}
      next={{ to: `/read/${next.slug}`, title: next.i18n.titles[lang] ?? next.title }}
    />
  );
}

export default function Reader() {
  const { slug = '' } = useParams();
  const book = getFablewickBook(slug);
  return book ? <Story key={slug} book={book} /> : <NotFound />;
}
