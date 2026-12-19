import { useEffect, useRef, useState } from 'react';

// One way to support the library: its name, the handle, and a Copy button.
export default function SupportRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable: the value is still there to select
    }
  };

  return (
    <li className="support-row">
      <span className="support-label">{label}</span>
      <span className="support-value">{value}</span>
      <button type="button" className="support-copy" aria-label={`Copy ${label}: ${value}`} onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span className="visually-hidden" role="status">
        {copied ? `${label} copied` : ''}
      </span>
    </li>
  );
}
