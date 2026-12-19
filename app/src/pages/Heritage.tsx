import { useState } from 'react';
import Button from '../components/Button';
import { IconChevronRight } from '../components/icons';
import PageMeta from '../components/PageMeta';
import Reveal from '../components/Reveal';
import SiteFooter from '../components/SiteFooter';
import StoryCard from '../components/StoryCard';
import Wordmark from '../components/Wordmark';
import { LANGUAGES, RAMKABIR_LANGUAGE_CODES, useLanguage } from '../context/LanguageContext';
import { ramkabirBooks } from '../data';
import LevelControl from '../heritage/LevelControl';
import { ui } from '../i18n/ui';
import { leadStory, readLevel, saveLevel } from '../stage/progress';
import './Library.css';

export default function Heritage() {
  const { ramkabirLang: lang, setLang } = useLanguage();
  const [level, setLevel] = useState(readLevel);
  const [lead] = useState(() => leadStory('ramkabir', ramkabirBooks));
  const shelf = [lead.book, ...ramkabirBooks.filter((b) => b !== lead.book)];

  return (
    <main>
      <PageMeta title="Ramkabir, the Heritage Edition | Fablewick" lang={lang} />

      <section className="hero hero-ramkabir wrap">
        <p className="hero-kicker">{ui('heritageEdition', lang)}</p>
        <h1 className="hero-logo">
          <span className="hero-candle" aria-hidden="true" />
          <Wordmark name="ramkabir" />
          {lang !== 'en' && <span className="native-name">{ui('ramkabir', lang)}</span>}
        </h1>
        <p className="hero-line">{ui('ramkabirLine', lang)}</p>
        <div className="hero-controls">
          <LevelControl
            level={level}
            lang={lang}
            onChange={(l) => {
              setLevel(l);
              saveLevel(l);
            }}
          />
          <div className="hero-languages" role="group" aria-label={ui('language', lang)}>
            {LANGUAGES.filter((l) => RAMKABIR_LANGUAGE_CODES.includes(l.code)).map((l) => (
              <button key={l.code} type="button" lang={l.code} aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="shelf wrap" id="stories">
        <h2 className="visually-hidden">{ui('stories', lang)}</h2>
        <div className="story-grid">
          {shelf.map((book, i) => (
            <Reveal key={book.slug} order={i === 0 ? 0 : i % 3}>
              <StoryCard
                to={`/heritage/read/${book.slug}`}
                title={book.title[lang] ?? book.title.en}
                line={book.moral[lang] ?? book.moral.en}
                cover={book.art.coverTrim}
                coverLarge={book.art.coverTrim1600}
                lead={i === 0 ? ui(lead.resumed ? 'continueReading' : 'tonight', lang) : undefined}
              />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="about wrap" id="about-heritage">
        <Reveal className="about-words">
          <h2 className="section-title">{ui('aboutEdition', lang)}</h2>
          <p className="section-line">{ui('aboutEditionBody', lang)}</p>
          <p className="sources-label">{ui('sources', lang)}</p>
          <div className="actions" lang="en">
            <Button href="https://ramkabir.org" variant="quiet">
              Ramkabir.org <IconChevronRight size={16} />
            </Button>
            <Button href="https://www.njbhagatsamaj.org" variant="quiet">
              NJ Bhagat Samaj <IconChevronRight size={16} />
            </Button>
          </div>
          <p className="authored">{ui('authored', lang)}</p>
        </Reveal>
      </section>

      <SiteFooter lang={lang} />
    </main>
  );
}
