import { ui } from '../i18n/ui';
import { heritageLevelLabel } from './i18n';
import './LevelControl.css';

// Kids, Adults, Seniors: in reading-age order, whatever order the data has.
const LEVEL_NAMES = ['kids', 'adults', 'seniors'] as const;

interface LevelControlProps {
  level: string;
  lang: string;
  onChange: (level: string) => void;
}

export default function LevelControl({ level, lang, onChange }: LevelControlProps) {
  const index = Math.max(0, (LEVEL_NAMES as readonly string[]).indexOf(level));
  return (
    <div className="segmented" role="group" aria-label={ui('readingLevel', lang)}>
      <span className="segmented-thumb" style={{ transform: `translateX(${index * 100}%)` }} aria-hidden="true" />
      {LEVEL_NAMES.map((l) => (
        <button key={l} type="button" aria-pressed={l === level} onClick={() => onChange(l)}>
          {heritageLevelLabel(lang, l)}
        </button>
      ))}
    </div>
  );
}
