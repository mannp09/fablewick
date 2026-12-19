import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import headshot from '../assets/brand/headshot-2026-12.jpg';
import Button from '../components/Button';
import { IconEnvelope, IconGlobe, IconLinkedIn } from '../components/icons';
import PageMeta from '../components/PageMeta';
import Reveal from '../components/Reveal';
import SiteFooter from '../components/SiteFooter';
import StoryCard from '../components/StoryCard';
import SupportRow from '../components/SupportRow';
import Wordmark from '../components/Wordmark';
import { LANGUAGES, useLanguage, type LanguageCode } from '../context/LanguageContext';
import { fablewickBooks, ramkabirBooks } from '../data';
import { ui } from '../i18n/ui';
import { leadStory } from '../stage/progress';
import './Library.css';

const CONTACT_EMAIL = 'mann09patel@gmail.com';
const CONTACT_LINKEDIN = 'https://www.linkedin.com/in/mann09patel/';

// Wraps the mailto navigation so a Playwright test can intercept it by
// defining window.__openMail before the click, without touching the real
// path visitors use.
function openMail(href: string) {
  const w = window as unknown as { __openMail?: (href: string) => void };
  if (typeof w.__openMail === 'function') w.__openMail(href);
  else window.location.href = href;
}

const STEPS = [
  { title: 'Outline it', text: 'Write how the story goes. Short is fine. This part stays yours.' },
  { title: 'Let AI write it', text: 'Give the outline to a model and let it write the pages.' },
  {
    title: 'Find the style',
    text: 'Use a continuity keeping image tool, let it write a prompt per scene, then let it compile the pictures with the story.',
  },
  { title: 'Put it online', text: 'One file, one link, and it is shareable.' },
];

// Ages in every language; the themes exist in English only.
function note(book: (typeof fablewickBooks)[number], lang: LanguageCode): string | undefined {
  const ages = book.ageRange && ui('ages', lang, { a: book.ageRange[0], b: book.ageRange[1] });
  const themes = lang === 'en' ? book.themes.join(', ') : '';
  return [ages, themes && themes[0].toUpperCase() + themes.slice(1)].filter(Boolean).join('. ') || undefined;
}

export default function Library() {
  const { lang, ramkabirLang, setLang } = useLanguage();
  const [lead] = useState(() => leadStory('fablewick', fablewickBooks));
  const shelf = [lead.book, ...fablewickBooks.filter((b) => b !== lead.book)];
  const [emailLabel, setEmailLabel] = useState('Email');
  const emailTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(emailTimer.current), []);

  const onEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setEmailLabel('Copied');
    } catch {
      setEmailLabel('Opening mail');
    }
    clearTimeout(emailTimer.current);
    emailTimer.current = setTimeout(() => setEmailLabel('Email'), 1600);
    openMail(`mailto:${CONTACT_EMAIL}`);
  };

  return (
    <main>
      <PageMeta title="Fablewick" lang={lang} />

      <section className="hero wrap">
        <h1 className="hero-logo">
          <span className="hero-candle" aria-hidden="true" />
          <Wordmark name="fablewick" />
        </h1>
        <p className="hero-line">{ui('tagline', lang)}</p>
        <Button to={`/read/${lead.book.slug}`}>{ui(lead.resumed ? 'continueReading' : 'startReading', lang)}</Button>
        <div className="hero-languages" role="group" aria-label={ui('language', lang)}>
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" lang={l.code} aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="shelf wrap" id="library">
        <div className="section-head">
          <h2 className="section-title">{ui('stories', lang)}</h2>
          <p className="section-line">{ui('storiesCount', lang, { n: fablewickBooks.length, l: LANGUAGES.length })}</p>
        </div>
        <div className="story-grid story-grid-wide">
          {shelf.map((book, i) => (
            <Reveal key={book.slug} order={i === 0 ? 0 : i % 3}>
              <StoryCard
                to={`/read/${book.slug}`}
                title={book.i18n.titles[lang] ?? book.title}
                line={lang === 'en' ? book.lesson : (book.i18n.ends[lang] ?? book.lesson)}
                note={note(book, lang)}
                cover={book.art.coverTrim}
                coverLarge={book.art.coverTrim1600}
                lead={i === 0 ? ui(lead.resumed ? 'continueReading' : 'tonight', lang) : undefined}
              />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="heritage wrap" id="ramkabir">
        <Reveal>
          <div className="heritage-tile">
            <div className="heritage-art">
              <img
                src="/fablewick/art/heritage/the-foot-that-said-ram/cover-trim-1600.jpg"
                alt=""
                width={1600}
                height={900}
                loading="lazy"
                draggable={false}
              />
              <span className="heritage-lamp" aria-hidden="true" />
            </div>
            <div className="heritage-words">
              <p className="hero-kicker">{ui('heritageEdition', lang)}</p>
              <h2 className="heritage-logo">
                <Wordmark name="ramkabir" />
                {(lang === 'hi' || lang === 'gu') && <span className="native-name">{ui('ramkabir', lang)}</span>}
              </h2>
              <p className="section-line">{ui('ramkabirLine', lang)}</p>
              <p className="heritage-languages" lang="en">
                English, <span lang="hi">हिन्दी</span>, <span lang="gu">ગુજરાતી</span>
              </p>
              <Button to="/heritage">{ui('openRamkabir', lang)}</Button>
            </div>
          </div>
        </Reveal>
        <div className="heritage-strip">
          {ramkabirBooks.map((book, i) => (
            <Reveal key={book.slug} order={i}>
              <Link to={`/heritage/read/${book.slug}`} lang={ramkabirLang}>
                <span className="heritage-cover">
                  <img src={book.art.coverTrim ?? ''} alt="" width={800} height={450} loading="lazy" draggable={false} />
                </span>
                {book.title[ramkabirLang] ?? book.title.en}
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="about wrap" id="about" lang="en">
        <Reveal className="about-words">
          <h2 className="section-title" lang={lang}>
            {ui('about', lang)}
          </h2>
          <img className="about-photo" src={headshot} alt="Mann Patel" width={160} height={160} loading="lazy" />
          <p className="about-name">Mann Patel</p>
          <p>A story read to you by someone who loves you builds the room the rest of your life gets built around.</p>
          <p>I wrote these with my AI stack. The stories come from people I love: Dada in his garden, Ba in her kitchen.</p>
          <p>Fablewick is how any child, anywhere, gets that room too.</p>
          <div className="actions">
            <Button href="https://mannp.com">
              <IconGlobe size={18} /> mannp.com
            </Button>
            <Button
              type="button"
              variant="quiet"
              onClick={onEmail}
              title="Copy address and open mail"
              aria-label="Email, copies the address and opens your mail app"
            >
              <IconEnvelope size={18} />
              <span aria-live="polite">{emailLabel}</span>
            </Button>
            <Button href={CONTACT_LINKEDIN} variant="quiet">
              <IconLinkedIn size={18} /> LinkedIn
            </Button>
          </div>
        </Reveal>

        <h3 className="sub-title">How a story gets made</h3>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal order={i}>
                <span className="step-number">{i + 1}</span>
                <span className="step-title">{step.title}</span>
                <span className="step-text">{step.text}</span>
              </Reveal>
            </li>
          ))}
        </ol>

        <h3 className="sub-title">Support the library</h3>
        <ul className="support">
          <SupportRow label="Venmo" value="@youngceltic18" />
          <SupportRow label="Zelle" value="732-491-3448" />
        </ul>
      </section>

      <SiteFooter lang={lang} />
    </main>
  );
}
