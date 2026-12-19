import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import mark from '../assets/brand/mark.webp';
import { LANGUAGES, RAMKABIR_LANGUAGE_CODES, useLanguage, type LanguageCode } from '../context/LanguageContext';
import { ui } from '../i18n/ui';
import { IconGlobe } from './icons';
import LanguageList from './LanguageList';
import { useDismiss } from './useDismiss';
import Wordmark from './Wordmark';
import './Header.css';

// The bar on the library and Ramkabir pages. Stories have their own bar,
// so this one steps aside there.
export default function Header() {
  const { lang: siteLang, ramkabirLang, setLang } = useLanguage();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState<'menu' | 'language' | null>(null);
  const root = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const languageButton = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(null), []);

  useDismiss(open !== null, close, root, open === 'menu' ? menuButton : languageButton);
  useEffect(() => setOpen(null), [pathname, hash]);

  if (/(^|\/)read\//.test(pathname)) return null;

  const onRamkabir = pathname.startsWith('/heritage');
  const lang = onRamkabir ? ramkabirLang : siteLang;
  const languageName = LANGUAGES.find((l) => l.code === lang)?.label;
  const links = [
    { to: '/', text: ui('library', lang), current: pathname === '/' && hash !== '#about' },
    { to: '/heritage', text: ui('ramkabir', lang), current: onRamkabir },
    { to: '/#about', text: ui('about', lang), current: pathname === '/' && hash === '#about' },
  ];
  const renderLinks = () =>
    links.map((l) => (
      <Link key={l.to} to={l.to} aria-current={l.current ? 'page' : undefined} onClick={close}>
        {l.text}
      </Link>
    ));
  const pick = (code: LanguageCode) => {
    setLang(code);
    close();
    languageButton.current?.focus();
  };

  return (
    <header className="bar" ref={root}>
      <div className="bar-inner wrap">
        <Link to="/" className="bar-mark" onClick={close}>
          <img src={mark} alt="" width={30} height={26} />
          <Wordmark name="fablewick" />
        </Link>

        <nav className="bar-nav" aria-label="Fablewick">
          {renderLinks()}
        </nav>

        <div className="bar-language">
          <button
            ref={languageButton}
            type="button"
            className="bar-button"
            aria-expanded={open === 'language'}
            aria-controls="language-menu"
            aria-label={`${ui('language', lang)}: ${languageName}`}
            onClick={() => setOpen((o) => (o === 'language' ? null : 'language'))}
          >
            <IconGlobe size={18} />
            <span>{languageName}</span>
          </button>
          {open === 'language' && (
            <div className="bar-popover" id="language-menu">
              <LanguageList
                codes={onRamkabir ? RAMKABIR_LANGUAGE_CODES : undefined}
                lang={lang}
                label={ui('language', lang)}
                onChange={pick}
              />
            </div>
          )}
        </div>

        <button
          ref={menuButton}
          type="button"
          className="bar-menu-button"
          aria-label={ui('menu', lang)}
          aria-expanded={open === 'menu'}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => (o === 'menu' ? null : 'menu'))}
        >
          <span />
          <span />
        </button>
      </div>

      {open === 'menu' && (
        <nav className="bar-menu" id="site-menu" aria-label={ui('menu', lang)}>
          {renderLinks()}
        </nav>
      )}
    </header>
  );
}
