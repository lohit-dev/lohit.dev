import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { mainStack, stackRows } from '../../data';
import { extraCells } from './heart';
import { codes } from './pixelLetters';
import { Tray } from './tray';
import { Ink } from '../../components/Note';

export default function StackBox() {
  const box = useRef<HTMLUListElement>(null);
  const tray = useRef<Tray>(null);
  const [shape, setShape] = useState<string | null>(null);
  const writing = useMotionValue(0);
  const found = shape === 'heart';

  useEffect(() => {
    tray.current = new Tray(box.current!, setShape);
    return () => tray.current?.stop();
  }, []);

  // The message is written once the heart has had time to form.
  useEffect(() => {
    if (!found) {
      writing.set(0);
      return;
    }
    const run = animate(writing, 1, { delay: 0.6, duration: 1.3, ease: 'linear' });
    return () => run.stop();
  }, [found, writing]);

  function onKeyDown(e: React.KeyboardEvent<HTMLLIElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tray.current?.press(e.currentTarget);
  }

  // A chip's number across all rows, which staggers the opening animation.
  let number = 0;

  return (
    <div className="relative">
      <ul className="tray" ref={box}>
        {stackRows.map((row, rowNumber) => (
          <Fragment key={rowNumber}>
            {rowNumber > 0 && <li className="br" aria-hidden="true" />}
            {row.map((tool) => (
              <li
                key={tool}
                className={mainStack.includes(tool) ? 'chip key' : 'chip'}
                style={{ '--n': number++ } as CSSProperties}
                role="button"
                tabIndex={0}
                data-code={codes[tool]}
                onKeyDown={onKeyDown}
              >
                {tool}
              </li>
            ))}
          </Fragment>
        ))}
        {extraCells.map((_, i) => (
          <li key={'extra' + i} className="extra" aria-hidden="true" />
        ))}
      </ul>
      {found && (
        <div
          className="pointer-events-none absolute inset-x-0 top-[calc(50%+84px)] grid place-items-center text-ink"
          lang="de"
        >
          <span className="sr-only">ich liebe dich</span>
          <Ink phrase="ich liebe dich" progress={writing} size={30} />
        </div>
      )}
      <p
        data-shape-name
        className="pointer-events-none absolute inset-x-0 top-[22px] normal-nums m-0 text-center font-hand text-[24px] leading-none font-medium text-ink"
        aria-live="polite"
      >
        {!found && shape}
      </p>
    </div>
  );
}
