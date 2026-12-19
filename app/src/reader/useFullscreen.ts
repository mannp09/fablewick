import { useCallback, useEffect, useState } from 'react';

// Full screen takes the whole page rather than the story alone, so the
// stars behind it come along. Closing the story closes full screen.
// iPhone Safari has no full screen for a page, so `supported` lets the
// reader leave the button out there instead of showing one that does nothing.
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(() => document.fullscreenElement !== null);
  const supported = document.fullscreenEnabled === true;

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    };
  }, []);

  const toggle = useCallback(() => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    request.catch(() => undefined);
  }, []);

  return { supported, isFullscreen, toggle };
}
