import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import pdf from '../assets/resume.pdf?url';
import page from '../assets/resume.webp';
import { useModal } from '../hooks/useModal';

// Any button can open the résumé with openResume().
export const openResume = () => dispatchEvent(new Event('open-resume'));

export default function Resume() {
  const [open, setOpen] = useState(false);
  // The button that opened it, so focus can go back there.
  const opener = useRef<HTMLElement>(null);
  useEffect(() => {
    function show() {
      opener.current = document.activeElement as HTMLElement;
      setOpen(true);
    }
    addEventListener('open-resume', show);
    return () => removeEventListener('open-resume', show);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  useModal(open, close, opener);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="overlay" key="resume">
          <motion.div
            className="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Résumé"
            className="resume"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
          >
            <header>
              <h3>Résumé</h3>
              <a className="button primary" href={pdf} download="Dinavahi-Lohith-Sai-resume.pdf">
                Download PDF
              </a>
              <button className="button" autoFocus onClick={close}>
                Close
              </button>
            </header>
            <div>
              <img src={page} alt="Résumé of Dinavahi Lohith Sai, one page. The same details are on this site." />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
