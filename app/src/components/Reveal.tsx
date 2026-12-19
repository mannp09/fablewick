import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './Reveal.css';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Position in a row, so neighbours arrive one after another. */
  order?: number;
}

// A soft rise as something first scrolls into view. Runs once.
export default function Reveal({ children, className, order = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Already above the screen counts too: coming back to the middle of
        // the page must never leave blank cards overhead.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={['reveal', visible ? 'in' : '', className].filter(Boolean).join(' ')}
      style={{ '--order': order } as CSSProperties}
    >
      {children}
    </div>
  );
}
