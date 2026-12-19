import { useRef, type PointerEvent } from 'react';

// A sideways touch swipe turns the page. Mostly vertical moves are left
// alone, so scrolling a long page never turns it by accident.
export function useSwipe(onSwipeLeft: () => void, onSwipeRight: () => void, threshold = 48) {
  const start = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = (e: PointerEvent) => {
    // A second finger means a pinch, not a swipe.
    start.current = e.pointerType === 'touch' && e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
  };
  const onPointerCancel = () => {
    start.current = null;
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = start.current;
    start.current = null;
    if (!from || e.pointerType !== 'touch') return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
    if (dx < 0) onSwipeLeft();
    else onSwipeRight();
  };

  return { onPointerDown, onPointerUp, onPointerCancel };
}
