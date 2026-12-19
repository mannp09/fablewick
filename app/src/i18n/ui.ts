import type { LanguageCode } from '../context/LanguageContext';

// Every word of interface text outside the stories themselves, in the five
// languages the site ships. Strings that already shipped on the first
// Fablewick and Ramkabir pages are carried over; the rest are new with the
// 2026-12-18 redesign. The Gujarati tagline said "precious" where every
// other language said "free"; it says free now.
type Entry = Record<LanguageCode, string>;

const UI = {
  library: { en: 'Library', hi: 'पुस्तकालय', gu: 'પુસ્તકાલય', es: 'Biblioteca', fr: 'Bibliothèque' },
  ramkabir: { en: 'Ramkabir', hi: 'रामकबीर', gu: 'રામકબીર', es: 'Ramkabir', fr: 'Ramkabir' },
  about: { en: 'About', hi: 'हमारे बारे में', gu: 'અમારા વિશે', es: 'Acerca de', fr: 'À propos' },
  menu: { en: 'Menu', hi: 'मेनू', gu: 'મેનુ', es: 'Menú', fr: 'Menu' },
  language: { en: 'Language', hi: 'भाषा', gu: 'ભાષા', es: 'Idioma', fr: 'Langue' },
  tagline: {
    en: 'A free storybook library for curious kids',
    hi: 'जिज्ञासु बच्चों के लिए एक मुफ़्त कहानी पुस्तकालय',
    gu: 'જિજ્ઞાસુ બાળકો માટે મફત વાર્તા પુસ્તકાલય',
    es: 'Una biblioteca gratuita de cuentos para niños curiosos',
    fr: 'Une bibliothèque gratuite d’histoires pour enfants curieux',
  },
  startReading: {
    en: 'Start reading',
    hi: 'पढ़ना शुरू करें',
    gu: 'વાંચવાનું શરૂ કરો',
    es: 'Empezar a leer',
    fr: 'Commencer à lire',
  },
  stories: { en: 'Stories', hi: 'कहानियाँ', gu: 'વાર્તાઓ', es: 'Historias', fr: 'Histoires' },
  storiesCount: {
    en: '{n} stories in {l} languages',
    hi: '{l} भाषाओं में {n} कहानियाँ',
    gu: '{l} ભાષાઓમાં {n} વાર્તાઓ',
    es: '{n} historias en {l} idiomas',
    fr: '{n} histoires en {l} langues',
  },
  ages: {
    en: 'Ages {a} to {b}',
    hi: 'उम्र {a} से {b}',
    gu: 'ઉંમર {a} થી {b}',
    es: 'De {a} a {b} años',
    fr: 'De {a} à {b} ans',
  },
  tonight: {
    en: 'Tonight’s story',
    hi: 'आज रात की कहानी',
    gu: 'આજ રાતની વાર્તા',
    es: 'El cuento de esta noche',
    fr: 'L’histoire de ce soir',
  },
  continueReading: {
    en: 'Continue reading',
    hi: 'पढ़ना जारी रखें',
    gu: 'વાંચવાનું ચાલુ રાખો',
    es: 'Seguir leyendo',
    fr: 'Reprendre la lecture',
  },
  continueFrom: {
    en: 'Continue from page {n}',
    hi: 'पृष्ठ {n} से जारी रखें',
    gu: 'પૃષ્ઠ {n}થી ચાલુ રાખો',
    es: 'Seguir desde la página {n}',
    fr: 'Reprendre à la page {n}',
  },
  begin: {
    en: 'Begin the story',
    hi: 'कहानी शुरू करें',
    gu: 'વાર્તા શરૂ કરો',
    es: 'Empezar la historia',
    fr: 'Commencer l’histoire',
  },
  cover: { en: 'Cover', hi: 'आवरण', gu: 'કવર', es: 'Portada', fr: 'Couverture' },
  theEnd: { en: 'The End', hi: 'समाप्त', gu: 'સમાપ્ત', es: 'Fin', fr: 'Fin' },
  pageOf: { en: '{n} of {t}', hi: '{n} / {t}', gu: '{n} / {t}', es: '{n} de {t}', fr: '{n} sur {t}' },
  page: { en: 'Page {n}', hi: 'पृष्ठ {n}', gu: 'પૃષ્ઠ {n}', es: 'Página {n}', fr: 'Page {n}' },
  back: { en: 'Back', hi: 'पीछे', gu: 'પાછળ', es: 'Atrás', fr: 'Retour' },
  next: { en: 'Next', hi: 'आगे', gu: 'આગળ', es: 'Siguiente', fr: 'Suivant' },
  nextStory: {
    en: 'Next story',
    hi: 'अगली कहानी',
    gu: 'આગલી વાર્તા',
    es: 'Siguiente historia',
    fr: 'Histoire suivante',
  },
  backToLibrary: {
    en: 'Back to the library',
    hi: 'पुस्तकालय पर वापस',
    gu: 'પુસ્તકાલય પર પાછા',
    es: 'Volver a la biblioteca',
    fr: 'Retour à la bibliothèque',
  },
  backToRamkabir: {
    en: 'Back to Ramkabir',
    hi: 'रामकबीर पर वापस',
    gu: 'રામકબીર પર પાછા',
    es: 'Volver a Ramkabir',
    fr: 'Retour à Ramkabir',
  },
  readingOptions: {
    en: 'Reading options',
    hi: 'पढ़ने के विकल्प',
    gu: 'વાંચવાના વિકલ્પો',
    es: 'Opciones de lectura',
    fr: 'Options de lecture',
  },
  textSize: {
    en: 'Text size',
    hi: 'अक्षरों का आकार',
    gu: 'અક્ષરોનું કદ',
    es: 'Tamaño del texto',
    fr: 'Taille du texte',
  },
  smaller: { en: 'Smaller text', hi: 'छोटे अक्षर', gu: 'નાના અક્ષર', es: 'Texto más pequeño', fr: 'Texte plus petit' },
  larger: { en: 'Larger text', hi: 'बड़े अक्षर', gu: 'મોટા અક્ષર', es: 'Texto más grande', fr: 'Texte plus grand' },
  readingLevel: {
    en: 'Reading level',
    hi: 'पठन स्तर',
    gu: 'વાચન સ્તર',
    es: 'Nivel de lectura',
    fr: 'Niveau de lecture',
  },
  readAloud: { en: 'Read aloud', hi: 'ज़ोर से पढ़ें', gu: 'મોટેથી વાંચો', es: 'Leer en voz alta', fr: 'Lire à voix haute' },
  pause: { en: 'Pause reading', hi: 'पढ़ना रोकें', gu: 'વાંચવાનું થોભાવો', es: 'Pausar la lectura', fr: 'Mettre en pause' },
  noVoice: {
    en: 'No voice for this language on this device',
    hi: 'इस डिवाइस पर इस भाषा की आवाज़ नहीं है',
    gu: 'આ ડિવાઇસ પર આ ભાષાનો અવાજ નથી',
    es: 'Este dispositivo no tiene voz para este idioma',
    fr: 'Aucune voix pour cette langue sur cet appareil',
  },
  fullScreen: { en: 'Full screen', hi: 'पूर्ण स्क्रीन', gu: 'પૂર્ણ સ્ક્રીન', es: 'Pantalla completa', fr: 'Plein écran' },
  exitFullScreen: {
    en: 'Exit full screen',
    hi: 'पूर्ण स्क्रीन से बाहर आएँ',
    gu: 'પૂર્ણ સ્ક્રીનમાંથી બહાર નીકળો',
    es: 'Salir de pantalla completa',
    fr: 'Quitter le plein écran',
  },
  heritageEdition: {
    en: 'Heritage Edition',
    hi: 'विरासत संस्करण',
    gu: 'વારસા આવૃત્તિ',
    es: 'Edición Herencia',
    fr: 'Édition Héritage',
  },
  ramkabirLine: {
    en: 'Five stories from the Ram and Kabir tradition, in three reading levels.',
    hi: 'राम और कबीर परंपरा की पाँच कहानियाँ, तीन पठन स्तरों में।',
    gu: 'રામ અને કબીર પરંપરાની પાંચ વાર્તાઓ, ત્રણ વાચન સ્તરમાં.',
    es: 'Cinco historias de la tradición de Ram y Kabir, en tres niveles de lectura.',
    fr: 'Cinq histoires de la tradition de Ram et Kabir, en trois niveaux de lecture.',
  },
  openRamkabir: {
    en: 'Open Ramkabir',
    hi: 'रामकबीर खोलें',
    gu: 'રામકબીર ખોલો',
    es: 'Abrir Ramkabir',
    fr: 'Ouvrir Ramkabir',
  },
  aboutEdition: {
    en: 'About this edition',
    hi: 'इस संस्करण के बारे में',
    gu: 'આ આવૃત્તિ વિશે',
    es: 'Sobre esta edición',
    fr: 'À propos de cette édition',
  },
  aboutEditionBody: {
    en: 'A visual retelling of five stories from the Ram and Kabir tradition, in three reading levels for kids, adults, and seniors.',
    hi: 'राम और कबीर परंपरा की पाँच कहानियों का दृश्य रूपण, बच्चों, वयस्कों और बुज़ुर्गों के लिए तीन पठन स्तरों में।',
    gu: 'રામ અને કબીર પરંપરાની પાંચ વાર્તાઓનું દ્રશ્ય નિરૂપણ, બાળકો, પુખ્ત અને વડીલો માટે ત્રણ વાચન સ્તરમાં.',
    es: 'Un relato visual de cinco historias de la tradición de Ram y Kabir, en tres niveles de lectura para niños, adultos y mayores.',
    fr: 'Cinq histoires de la tradition de Ram et Kabir racontées en images, en trois niveaux de lecture pour enfants, adultes et aînés.',
  },
  sources: { en: 'Source material', hi: 'स्रोत सामग्री', gu: 'સ્રોત સામગ્રી', es: 'Fuentes', fr: 'Sources' },
  authored: {
    en: 'Authored by Mann Patel. Part of Fablewick.',
    hi: 'लेखक Mann Patel। Fablewick का हिस्सा।',
    gu: 'લેખક Mann Patel. Fablewick નો એક ભાગ.',
    es: 'Escrito por Mann Patel. Parte de Fablewick.',
    fr: 'Écrit par Mann Patel. Fait partie de Fablewick.',
  },
  madeWithLove: {
    en: 'Fablewick is made with love.',
    hi: 'Fablewick प्यार से बना है।',
    gu: 'Fablewick પ્રેમથી બનેલું છે.',
    es: 'Fablewick está hecho con amor.',
    fr: 'Fablewick est fait avec amour.',
  },
  notFound: {
    en: 'This page isn’t in the library',
    hi: 'यह पृष्ठ पुस्तकालय में नहीं है',
    gu: 'આ પૃષ્ઠ પુસ્તકાલયમાં નથી',
    es: 'Esta página no está en la biblioteca',
    fr: 'Cette page n’est pas dans la bibliothèque',
  },
} satisfies Record<string, Entry>;

export type UiKey = keyof typeof UI;

export function ui(key: UiKey, lang: string, vars: Record<string, string | number> = {}): string {
  const entry = UI[key] as Record<string, string>;
  const text = entry[lang] ?? entry.en;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
}
