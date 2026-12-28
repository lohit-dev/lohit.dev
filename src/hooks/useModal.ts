import { useEffect, type RefObject } from 'react';

// While a dialog is open the page behind it is switched off, Escape closes it, and focus goes back afterwards.
export function useModal(open: boolean, close: () => void, opener: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const button = opener.current;
    const behind = [document.getElementById('page')!, document.querySelector<HTMLElement>('[data-dock]')!];
    behind.forEach((el) => {
      el.inert = true;
    });
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', onKey);
    return () => {
      behind.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = '';
      removeEventListener('keydown', onKey);
      button?.focus({ preventScroll: true });
    };
  }, [open, close, opener]);
}
