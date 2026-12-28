import flowNotes from '../assets/flownotes.svg';
import poketto from '../assets/poketto.webp';
import snake from '../assets/snake.webp';
import { mergedCount } from '../data';
import { party } from '../lib/party';

// The three proofs, written as one sentence with the real things set into it.
export default function Highlights() {
  return (
    <p className="highlights">
      I won{' '}
      <a href="#projects" onClick={(e) => party(e.clientX, e.clientY)}>
        <mark>$1,000</mark> with TravelID
      </a>
      , got{' '}
      <a href="#open-source">
        {mergedCount} pull requests merged
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 8v8M6 8c0 5 5 6 10 6" />
          <circle cx="6" cy="5.5" r="2.5" />
          <circle cx="6" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="14" r="2.5" />
        </svg>
      </a>{' '}
      into Search browser and put{' '}
      <a href="#apps" style={{ whiteSpace: 'nowrap' }}>
        <span className="icons" aria-hidden="true">
          {[flowNotes, poketto, snake].map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </span>
        3 apps
      </a>{' '}
      on the Play Store.
    </p>
  );
}
