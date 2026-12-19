import { useLocation } from 'react-router-dom';
import { Spark } from '../components/icons';
import './NightSky.css';

// The one sky behind every page: the dusk gradient, the twinkling stars
// and the glow on the horizon. It stays mounted across pages, so the
// stars never restart when a story opens. Ramkabir warms it with a
// lamp-coloured glow. Positions come from a fixed seed, so it is the
// same sky every night.
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

const rand = seededRandom(42);
const STARS = Array.from({ length: 84 }, (_, i) => {
  const spark = i % 3 === 0;
  return {
    id: i,
    spark,
    // Every third star waits for a wider screen, so phones stay calm.
    wide: i % 3 === 1,
    left: (rand() * 99).toFixed(2),
    top: (Math.pow(rand(), 1.25) * 92).toFixed(2),
    size: (spark ? 7 + rand() * 9 : 2 + rand() * 2.6).toFixed(1),
    duration: (3.2 + rand() * 4.2).toFixed(2),
    delay: (-rand() * 7).toFixed(2),
  };
});

export default function NightSky() {
  const { pathname } = useLocation();
  const warm = pathname.startsWith('/heritage');

  return (
    <div className={`sky${warm ? ' sky-warm' : ''}`} aria-hidden="true">
      <div className="sky-horizon" />
      <div className="sky-lamp" />
      <div className="sky-stars">
        {STARS.map((s) => (
          <span
            key={s.id}
            className={`star${s.spark ? ' star-spark' : ' star-dot'}${s.wide ? ' star-wide' : ''}`}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDuration: `${s.duration}s`,
              animationDelay: `${s.delay}s`,
            }}
          >
            {s.spark && <Spark />}
          </span>
        ))}
      </div>
    </div>
  );
}
