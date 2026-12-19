import Button from '../components/Button';
import PageMeta from '../components/PageMeta';
import { useLanguage } from '../context/LanguageContext';
import { ui } from '../i18n/ui';
import './Library.css';

export default function NotFound() {
  const { lang } = useLanguage();
  return (
    <main className="lost wrap">
      <PageMeta title="Fablewick" lang={lang} />
      <h1>{ui('notFound', lang)}</h1>
      <Button to="/">{ui('backToLibrary', lang)}</Button>
    </main>
  );
}
