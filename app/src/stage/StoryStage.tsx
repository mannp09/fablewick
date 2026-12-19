import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import LanguageList from '../components/LanguageList';
import PageMeta from '../components/PageMeta';
import {
  IconChevronLeft,
  IconChevronRight,
  IconExpand,
  IconPause,
  IconShrink,
  IconSpeaker,
  Spark,
} from '../components/icons';
import { useDismiss } from '../components/useDismiss';
import type { LanguageCode } from '../context/LanguageContext';
import LevelControl from '../heritage/LevelControl';
import { ui } from '../i18n/ui';
import { useFullscreen } from '../reader/useFullscreen';
import { useIdle } from '../reader/useIdle';
import { useReadAloud } from '../reader/useReadAloud';
import { useSwipe } from '../reader/useSwipe';
import {
  clearProgress,
  readProgress,
  readTextSize,
  saveProgress,
  saveTextSize,
  TEXT_SIZES,
  type Shelf,
} from './progress';
import './StoryStage.css';

export interface StoryStageProps {
  shelf: Shelf;
  slug: string;
  lang: LanguageCode;
  languages?: readonly LanguageCode[];
  onLanguage: (code: LanguageCode) => void;
  level?: string;
  onLevel?: (level: string) => void;
  title: string;
  kicker?: string;
  coverLine: string;
  endLine: string;
  cover: string;
  pages: { art: string; paragraphs: string[] }[];
  home: { to: string; short: string; long: string };
  next: { to: string; title: string };
}

// A picture with its own light: a blurred copy of the art glows behind it
// in the art's own colours.
function GlowArt({ src }: { src: string }) {
  return (
    <div className="glow-art">
      <img className="glow-art-halo" src={src} alt="" aria-hidden="true" draggable={false} />
      <img className="glow-art-picture" src={src} alt="" width={1600} height={900} draggable={false} />
    </div>
  );
}

// One reader for both libraries. Page 0 is the cover, then the story
// pages, then the ending. Mounted fresh for each story (keyed by slug).
export default function StoryStage(props: StoryStageProps) {
  const { shelf, slug, lang, pages, title, home, next } = props;
  const navigate = useNavigate();
  const last = pages.length + 1;
  const [page, setPage] = useState(0);
  const saved = page === 0 ? readProgress(shelf, slug) : null;
  const resume = saved !== null && saved <= pages.length ? saved : null;
  const [textSize, setTextSize] = useState(readTextSize);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const options = useRef<HTMLDivElement>(null);
  const optionsButton = useRef<HTMLButtonElement>(null);
  const closeOptions = useCallback(() => setOptionsOpen(false), []);
  useDismiss(optionsOpen, closeOptions, options, optionsButton);

  const goTo = useCallback((n: number) => setPage(Math.max(0, Math.min(n, last))), [last]);
  const forward = useCallback(() => setPage((n) => Math.min(n + 1, last)), [last]);
  const backward = useCallback(() => setPage((n) => Math.max(n - 1, 0)), []);
  const swipe = useSwipe(forward, backward);
  const fullscreen = useFullscreen();
  const idle = useIdle(fullscreen.isFullscreen && !optionsOpen);

  const content = page >= 1 && page <= pages.length ? pages[page - 1] : null;
  const ending = page === last;

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') forward();
      else if (e.key === 'ArrowLeft') backward();
      else if (e.key === 'Escape' && !document.fullscreenElement) navigate(home.to);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [forward, backward, navigate, home.to]);

  useEffect(() => {
    if (page >= 1 && page < last) saveProgress(shelf, slug, page);
    else if (page === last) clearProgress(shelf, slug);
  }, [shelf, slug, page, last]);

  // The button just pressed can leave with its page (Begin, the last Next,
  // Back to the cover). Keyboard focus then moves to the new page instead
  // of being dropped.
  const view = useRef<HTMLDivElement>(null);
  const turned = useRef(false);
  useEffect(() => {
    if (!turned.current) {
      turned.current = page !== 0;
      if (page === 0) return;
    }
    if (document.activeElement && document.activeElement !== document.body) return;
    const leaf = view.current?.querySelector<HTMLElement>('.leaf');
    if (!leaf) return;
    leaf.dataset.quiet = '';
    leaf.addEventListener('blur', () => delete leaf.dataset.quiet, { once: true });
    leaf.focus({ preventScroll: true });
  }, [page]);

  // Fetch the next picture early so a page turn never waits for it.
  useEffect(() => {
    const upcoming = pages[page]?.art;
    if (upcoming) new Image().src = upcoming;
  }, [pages, page]);

  const spoken = useMemo(() => {
    if (content) return content.paragraphs.join(' ');
    return ending ? props.endLine : `${title}. ${props.coverLine}`;
  }, [content, ending, title, props.endLine, props.coverLine]);
  const voice = useReadAloud({ text: spoken, lang });
  const speaking = voice.status === 'speaking';
  const voiceLabel = voice.hasVoice ? ui(speaking ? 'pause' : 'readAloud', lang) : ui('noVoice', lang);
  const fullscreenLabel = ui(fullscreen.isFullscreen ? 'exitFullScreen' : 'fullScreen', lang);

  const resize = (step: number) => {
    const n = Math.max(0, Math.min(textSize + step, TEXT_SIZES.length - 1));
    setTextSize(n);
    saveTextSize(n);
  };

  const place = content
    ? ui('pageOf', lang, { n: page, t: pages.length })
    : ui(ending ? 'theEnd' : 'cover', lang);
  const hidden = idle ? ' is-idle' : '';

  return (
    <main className="stage" style={{ '--reading': TEXT_SIZES[textSize] } as CSSProperties}>
      <PageMeta title={`${title} | Fablewick`} lang={lang} />

      <div className={`stage-top${hidden}`}>
        <Link className="stage-home" to={home.to} aria-label={home.long}>
          <IconChevronLeft size={22} />
          <span>{home.short}</span>
        </Link>
        <p className="stage-title">{content ? title : ''}</p>
        <div className="stage-tools">
          <button
            type="button"
            className={`tool tool-voice${speaking ? ' is-on' : ''}`}
            aria-label={voiceLabel}
            title={voiceLabel}
            disabled={!voice.hasVoice}
            onClick={voice.toggle}
          >
            {speaking ? <IconPause /> : <IconSpeaker />}
          </button>
          {fullscreen.supported && (
            <button
              type="button"
              className="tool tool-fullscreen"
              aria-label={fullscreenLabel}
              title={fullscreenLabel}
              onClick={fullscreen.toggle}
            >
              {fullscreen.isFullscreen ? <IconShrink /> : <IconExpand />}
            </button>
          )}
          <div className="stage-options" ref={options}>
            <button
              ref={optionsButton}
              type="button"
              className="tool tool-aa"
              aria-label={ui('readingOptions', lang)}
              title={ui('readingOptions', lang)}
              aria-expanded={optionsOpen}
              aria-controls="reading-options"
              onClick={() => setOptionsOpen((o) => !o)}
            >
              <span aria-hidden="true" lang="en">
                Aa
              </span>
            </button>
            {optionsOpen && (
              <div className="options" id="reading-options" role="group" aria-label={ui('readingOptions', lang)}>
                <p className="options-label">{ui('textSize', lang)}</p>
                <div className="text-size">
                  <button
                    type="button"
                    aria-label={ui('smaller', lang)}
                    disabled={textSize === 0}
                    onClick={() => resize(-1)}
                  >
                    <span className="text-size-small" lang="en">
                      A
                    </span>
                  </button>
                  <span className="text-size-steps" aria-hidden="true">
                    {TEXT_SIZES.map((s, i) => (
                      <i key={s} className={i <= textSize ? 'on' : ''} />
                    ))}
                  </span>
                  <button
                    type="button"
                    aria-label={ui('larger', lang)}
                    disabled={textSize === TEXT_SIZES.length - 1}
                    onClick={() => resize(1)}
                  >
                    <span className="text-size-large" lang="en">
                      A
                    </span>
                  </button>
                </div>
                {props.level && props.onLevel && (
                  <>
                    <p className="options-label">{ui('readingLevel', lang)}</p>
                    <LevelControl level={props.level} lang={lang} onChange={props.onLevel} />
                  </>
                )}
                <p className="options-label">{ui('language', lang)}</p>
                <LanguageList
                  codes={props.languages}
                  lang={lang}
                  label={ui('language', lang)}
                  onChange={props.onLanguage}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className="stage-view"
        ref={view}
        onPointerDown={swipe.onPointerDown}
        onPointerUp={swipe.onPointerUp}
        onPointerCancel={swipe.onPointerCancel}
      >
        {page === 0 && (
          <div className="leaf leaf-cover" key="cover" tabIndex={-1}>
            <GlowArt src={props.cover} />
            <div className="leaf-words">
              {props.kicker && <p className="leaf-kicker">{props.kicker}</p>}
              <h1>{title}</h1>
              <p className="leaf-line">{props.coverLine}</p>
              <div className="leaf-actions">
                {resume !== null && (
                  <Button type="button" onClick={() => goTo(resume)}>
                    {ui('continueFrom', lang, { n: resume })}
                  </Button>
                )}
                <Button type="button" variant={resume !== null ? 'quiet' : 'filled'} onClick={() => goTo(1)}>
                  {ui('begin', lang)}
                </Button>
              </div>
            </div>
          </div>
        )}

        {content && (
          // Focusable, so a keyboard can scroll a long page.
          <div className="leaf leaf-story" key={`page-${page}`} tabIndex={0} role="region" aria-label={place}>
            <div className="leaf-art">
              <GlowArt src={content.art} />
            </div>
            <div className="leaf-text">
              {content.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        )}

        {ending && (
          <div className="leaf leaf-cover leaf-ending" key="end" tabIndex={-1}>
            <GlowArt src={props.cover} />
            <div className="leaf-words">
              <Spark className="ending-spark" />
              <h1>{ui('theEnd', lang)}</h1>
              <p className="leaf-line">{props.endLine}</p>
              <div className="leaf-actions">
                <Button to={next.to}>
                  {ui('nextStory', lang)}: {next.title}
                </Button>
                <Button to={home.to} variant="quiet">
                  {home.long}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={`stage-bottom${hidden}`}>
        <button type="button" className="turn turn-back" disabled={page === 0} onClick={backward}>
          <IconChevronLeft />
          <span>{ui('back', lang)}</span>
        </button>
        <div className="stage-place">
          <div className="dots">
            {Array.from({ length: last + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                className="dot"
                aria-label={
                  i === 0 ? ui('cover', lang) : i === last ? ui('theEnd', lang) : ui('page', lang, { n: i })
                }
                aria-current={i === page ? 'step' : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <p aria-live="polite">{place}</p>
        </div>
        <button type="button" className="turn turn-next" disabled={ending || page === 0} onClick={forward}>
          <span>{ui('next', lang)}</span>
          <IconChevronRight />
        </button>
      </div>
    </main>
  );
}
