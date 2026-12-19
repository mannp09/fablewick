import { LANGUAGES, type LanguageCode } from '../context/LanguageContext';
import { IconCheck } from './icons';
import './LanguageList.css';

interface LanguageListProps {
  codes?: readonly LanguageCode[];
  lang: LanguageCode;
  label: string;
  onChange: (code: LanguageCode) => void;
}

// The list of languages with a check on the current one, used by the
// header menu and by the reader's options.
export default function LanguageList({ codes, lang, label, onChange }: LanguageListProps) {
  const options = codes ? LANGUAGES.filter((l) => codes.includes(l.code)) : LANGUAGES;
  return (
    <div className="lang-list" role="group" aria-label={label}>
      {options.map((l) => (
        <button
          key={l.code}
          type="button"
          className="lang-option"
          lang={l.code}
          aria-pressed={l.code === lang}
          onClick={() => onChange(l.code)}
        >
          <span>{l.label}</span>
          {l.code === lang && <IconCheck size={18} />}
        </button>
      ))}
    </div>
  );
}
