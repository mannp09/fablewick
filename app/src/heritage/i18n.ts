// Reading level names, copied from the first Ramkabir page.
const HERITAGE_LEVEL_LABELS: Record<string, Record<string, string>> = {
  en: { kids: 'Kids', adults: 'Adults', seniors: 'Seniors' },
  gu: { kids: 'બાળકો', adults: 'પુખ્ત', seniors: 'વડીલો' },
  hi: { kids: 'बच्चे', adults: 'वयस्क', seniors: 'बुज़ुर्ग' },
};

export function heritageLevelLabel(lang: string, level: string): string {
  return HERITAGE_LEVEL_LABELS[lang]?.[level] ?? HERITAGE_LEVEL_LABELS.en[level] ?? level;
}
