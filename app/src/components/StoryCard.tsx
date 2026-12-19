import { Link } from 'react-router-dom';
import './StoryCard.css';

interface StoryCardProps {
  to: string;
  title: string;
  line: string;
  note?: string;
  cover: string | null;
  coverLarge: string | null;
  /** Set on the one wide card that leads the grid: its small heading. */
  lead?: string;
}

export default function StoryCard({ to, title, line, note, cover, coverLarge, lead }: StoryCardProps) {
  return (
    <Link className={`story${lead ? ' story-lead' : ''}`} to={to}>
      <div className="story-art">
        {cover && (
          <img
            src={cover}
            srcSet={coverLarge ? `${cover} 800w, ${coverLarge} 1600w` : undefined}
            sizes={lead ? '(min-width: 735px) 66vw, 100vw' : '(min-width: 1600px) 24vw, (min-width: 1069px) 32vw, (min-width: 735px) 48vw, 100vw'}
            alt=""
            width={800}
            height={450}
            loading={lead ? 'eager' : 'lazy'}
            draggable={false}
          />
        )}
      </div>
      <div className="story-words">
        {lead && <p className="story-kicker">{lead}</p>}
        <h3 className="story-title">{title}</h3>
        <p className="story-line">{line}</p>
        {note && <p className="story-note">{note}</p>}
      </div>
    </Link>
  );
}
