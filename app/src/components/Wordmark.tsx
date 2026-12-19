import fablewick from '../assets/brand/fablewick.svg';
import ramkabir from '../assets/brand/ramkabir.svg';

// The two logos: the same letters, a flame for the dot of the i. Drawn by
// scripts/wordmarks/logo.py. Never translated; a page in another script
// sets its own word beside them.
const LOGOS = {
  fablewick: { src: fablewick, alt: 'Fablewick', width: 1868, height: 394 },
  ramkabir: { src: ramkabir, alt: 'Ramkabir', width: 1785, height: 394 },
};

export default function Wordmark({ name }: { name: keyof typeof LOGOS }) {
  return <img className="wordmark" {...LOGOS[name]} lang="en" draggable={false} />;
}
