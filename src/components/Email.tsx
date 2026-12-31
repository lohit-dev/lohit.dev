import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '../data';
import { party } from '../lib/party';
import { badge } from './classes';

export default function Email() {
  const [copied, setCopied] = useState(false);
  function copy(e: React.MouseEvent) {
    const { clientX, clientY } = e;
    navigator.clipboard?.writeText(profile.email).then(
      () => {
        party(clientX, clientY);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => {},
    );
  }
  return (
    // The wrapper takes the whole row, so the button stays only as wide as its words.
    <div className="basis-full phone:col-span-2">
      <button
        className="flex min-h-11 items-center gap-2.5 text-[14px] text-muted hover:text-ink"
        onClick={copy}
        aria-label={'Copy ' + profile.email}
      >
        <span className="select-text">{profile.email}</span>
        <span className="inline-grid justify-items-start">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.em
              className={badge + ' [grid-area:1/1]'}
              key={String(copied)}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
            >
              {copied ? 'Copied' : 'Copy'}
            </motion.em>
          </AnimatePresence>
        </span>
        <span className="sr-only" role="status">
          {copied ? 'Email address copied' : ''}
        </span>
      </button>
    </div>
  );
}
