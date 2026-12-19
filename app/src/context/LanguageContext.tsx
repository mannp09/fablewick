import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

// The five languages Fablewick ships in. Each name is written in its own
// script, so the choice itself is proof the language is really there.
export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

// Ramkabir ships three of the five. A reader who picked Spanish or French
// sees Ramkabir in English, and gets their own language back in the library.
export const RAMKABIR_LANGUAGE_CODES: readonly LanguageCode[] = ['en', 'hi', 'gu'];

const STORAGE_KEY = 'fablewick.lang';

function readStoredLanguage(): LanguageCode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && LANGUAGES.some((l) => l.code === stored)) return stored as LanguageCode;
  } catch {
    // storage unavailable: the default below still works
  }
  return 'en';
}

interface LanguageContextValue {
  lang: LanguageCode;
  ramkabirLang: LanguageCode;
  setLang: (code: LanguageCode) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

// The one place the chosen language lives. The header, both library pages
// and both readers all read it here, so they can never disagree.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<LanguageCode>(() => readStoredLanguage());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // the choice still holds for this visit
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, ramkabirLang: RAMKABIR_LANGUAGE_CODES.includes(lang) ? lang : 'en' }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside a LanguageProvider');
  return ctx;
}
