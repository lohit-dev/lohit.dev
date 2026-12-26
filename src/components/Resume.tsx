import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import pdf from '../assets/resume.pdf?url';
import page from '../assets/resume.webp';

// Any button can open the résumé with openResume().
export const openResume = () => dispatchEvent(new Event('open-resume'));

export default function Resume() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener('open-resume', show);
    return () => removeEventListener('open-resume', show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const behind = [document.getElementById('page')!, document.querySelector<HTMLElement>('.dock-wrap')!];
    behind.forEach((el) => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.body.style.overflow = '';
      removeEventListener('keydown', onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="overlay" key="resume">
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.div role="dialog" aria-modal="true" aria-label="Résumé" className="resume" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            <header>
              <h3>Résumé</h3>
              <a className="button primary" href={pdf} download="Dinavahi-Lohith-Sai-resume.pdf">Download PDF</a>
              <button className="button" autoFocus onClick={() => setOpen(false)}>Close</button>
            </header>
            <div><img src={page} alt="Résumé of Dinavahi Lohith Sai, one page. The same details are on this site." /></div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
