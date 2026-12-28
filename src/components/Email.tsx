import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '../data';
import { party } from '../lib/party';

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
    <button className="address" onClick={copy} aria-label={'Copy ' + profile.email}>
      <span>{profile.email}</span>
      <span className="copy">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.em
            key={String(copied)}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
          >
            {copied ? 'Copied' : 'Copy'}
          </motion.em>
        </AnimatePresence>
      </span>
      <span className="sr" role="status">
        {copied ? 'Email address copied' : ''}
      </span>
    </button>
  );
}
