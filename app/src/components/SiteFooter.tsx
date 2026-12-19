import { ui } from '../i18n/ui';

export default function SiteFooter({ lang }: { lang: string }) {
  return (
    <footer className="site-footer wrap">
      <p>
        {ui('madeWithLove', lang)} © {new Date().getFullYear()}
      </p>
    </footer>
  );
}
