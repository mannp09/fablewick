import { useEffect, type RefObject } from 'react';

// Closes an open menu on a press outside it, on Escape, or when keyboard
// focus leaves it. Escape hands focus back to the button that opened it.
export function useDismiss(
  open: boolean,
  close: () => void,
  root: RefObject<HTMLElement | null>,
  trigger: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const outside = (t: EventTarget | null) => t instanceof Node && !root.current?.contains(t);
    const onPointer = (e: PointerEvent) => {
      if (outside(e.target)) close();
    };
    const onFocus = (e: FocusEvent) => {
      if (outside(e.target)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open, close, root, trigger]);
}
