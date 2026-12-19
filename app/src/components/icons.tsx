import type { ReactNode } from 'react';

// One small drawn icon set (24 grid, round caps), so nothing on the page
// depends on an emoji or arrow glyph that each phone draws its own way.
function Icon({ size = 20, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconGlobe = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z" />
  </Icon>
);
export const IconCheck = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M5 12.5l4.6 4.6L19 7.5" />
  </Icon>
);
export const IconChevronLeft = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M14.5 5.5L8 12l6.5 6.5" />
  </Icon>
);
export const IconChevronRight = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M9.5 5.5L16 12l-6.5 6.5" />
  </Icon>
);
export const IconSpeaker = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" />
    <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
  </Icon>
);
export const IconPause = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M8.5 6v12M15.5 6v12" strokeWidth="3.2" />
  </Icon>
);
export const IconExpand = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M14 4.5h5.5V10M19.5 4.5L13.5 10.5M10 19.5H4.5V14M4.5 19.5l6-6" />
  </Icon>
);
export const IconShrink = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M13.5 5v5.5H19M13.5 10.5l6-6M10.5 19v-5.500H5M10.5 13.500l-6 6" />
  </Icon>
);
export const IconEnvelope = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3.500 7.500l8.500 6 8.500-6" />
  </Icon>
);
export const IconLinkedIn = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <circle cx="6.500" cy="7" r="1.500" fill="currentColor" stroke="none" />
    <path d="M6.500 11v8M12 19v-8M12 14.500c0-2.200 1.300-3.500 3-3.500 1.900 0 3 1.300 3 3.700V19" />
  </Icon>
);
export const Spark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 0 L13.500 10.500 L24 12 L13.500 13.500 L12 24 L10.500 13.500 L0 12 L10.500 10.500 Z" fill="currentColor" />
  </svg>
);
