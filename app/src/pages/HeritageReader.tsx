import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRamkabirBook, ramkabirBooks, type RamkabirBook } from '../data';
import { RAMKABIR_LANGUAGE_CODES, useLanguage } from '../context/LanguageContext';
import { heritagePages } from '../heritage/pages';
import { ui } from '../i18n/ui';
import { readLevel, saveLevel } from '../stage/progress';
import StoryStage from '../stage/StoryStage';
import NotFound from './NotFound';

function Story({ book }: { book: RamkabirBook }) {
  const { ramkabirLang: lang, setLang } = useLanguage();
  const [level, setLevel] = useState(readLevel);
  const next = ramkabirBooks[(ramkabirBooks.indexOf(book) + 1) % ramkabirBooks.length];
  const pages = useMemo(() => heritagePages(book, level, lang), [book, level, lang]);
  const moral = book.moral[lang] ?? book.moral.en;

  return (
    <StoryStage
      shelf="ramkabir"
      slug={book.slug}
      lang={lang}
      languages={RAMKABIR_LANGUAGE_CODES}
      onLanguage={setLang}
      level={level}
      onLevel={(l) => {
        setLevel(l);
        saveLevel(l);
      }}
      title={book.title[lang] ?? book.title.en}
      kicker={`${ui('ramkabir', lang)}, ${ui('heritageEdition', lang)}`}
      coverLine={moral}
      endLine={moral}
      cover={book.art.coverTrim1600 ?? book.art.cover ?? book.art.pages[0]}
      pages={pages}
      home={{ to: '/heritage', short: ui('ramkabir', lang), long: ui('backToRamkabir', lang) }}
      next={{ to: `/heritage/read/${next.slug}`, title: next.title[lang] ?? next.title.en }}
    />
  );
}

export default function HeritageReader() {
  const { slug = '' } = useParams();
  const book = getRamkabirBook(slug);
  return book ? <Story key={slug} book={book} /> : <NotFound />;
}
