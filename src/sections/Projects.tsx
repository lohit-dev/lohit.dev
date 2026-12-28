import { button, buttonRow, extLink, overlay, primaryButton, scrim } from '../components/classes';
import Note from '../components/Note';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { projects, type ProjectId } from '../data';
import Out from '../components/Out';
import Visual from '../features/projects/Visuals';
import { useModal } from '../hooks/useModal';

const card =
  'relative grid grid-rows-[auto_1fr] content-stretch gap-2 rounded-[14px]! border border-line bg-card px-2 pt-2 pb-4.5';
const wideCard =
  'col-[1/-1] min-[700px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[700px]:grid-rows-[auto] min-[700px]:gap-3 min-[700px]:pb-2';
// The highlighted prize money.
const amount = 'm-0 inline-block rounded-lg bg-accent px-[9px] py-[3px] text-[17px] text-page tabular-nums';

export default function Projects() {
  const [open, setOpen] = useState<ProjectId | null>(null);
  const project = projects.find((p) => p.id === open);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(null), []);
  useModal(open !== null, close, opener);
  useEffect(() => {
    if (open) dialog.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    // Short movements, so opening and closing a project feels quick.
    <MotionConfig transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
      <section id="projects" className="mt-20">
        <h2 data-reveal>Projects</h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 min-[700px]:grid-cols-2">
          {projects.map((p, i) => {
            // The first project is the big one, across both columns.
            const wide = p.id === 'travelid';
            return (
              <motion.article
                key={p.id}
                data-reveal
                layoutId={'card-' + p.id}
                layoutDependency={open}
                className={wide ? card + ' ' + wideCard : card + ' col-[1/-1] min-[700px]:col-auto'}
                whileHover={{ x: 4 }}
                tabIndex={-1}
                whileTap={{ scale: 0.98 }}
                style={{ borderRadius: 24, '--n': i } as CSSProperties}
              >
                <motion.div
                  layout="position"
                  layoutDependency={open}
                  className="pointer-events-none grid h-60 place-items-center overflow-hidden rounded-md bg-page"
                  aria-hidden="true"
                >
                  <Visual id={p.id} />
                </motion.div>
                <div className={'grid min-w-0 content-start gap-2' + (wide ? ' min-[700px]:content-center' : '')}>
                  <motion.h3 layout="position" layoutDependency={open} className="mt-1.5 px-2.5">
                    {p.name}
                  </motion.h3>
                  <motion.p
                    layout="position"
                    layoutDependency={open}
                    className="px-2.5 text-[14px] leading-[1.55] text-muted"
                  >
                    {p.line}
                  </motion.p>
                  {p.prize && (
                    <motion.p
                      layout="position"
                      layoutDependency={open}
                      className="flex items-center gap-5 px-3.5 py-2.5 text-[14px] leading-[1.4] text-muted"
                    >
                      <span className="relative inline-block flex-none">
                        <b className={amount}>{p.prize[0]}</b>
                        <Note shape="ring" look="around" />
                      </span>{' '}
                      {p.prize[1]}
                    </motion.p>
                  )}
                  <p className="relative z-2 mt-0.5 -mb-2 flex flex-wrap gap-x-3.5 justify-self-start px-2.5 text-[14px] leading-[1.55]">
                    {p.links.map(([label, href]) => (
                      <Out key={label} className={extLink} href={href}>
                        {label}
                        <span className="sr-only"> for {p.name}</span>
                      </Out>
                    ))}
                  </p>
                </div>
                <button
                  data-cover
                  className="absolute inset-0 rounded-[inherit]"
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    setOpen(p.id);
                  }}
                >
                  <span className="sr-only">How {p.name} works</span>
                </button>
              </motion.article>
            );
          })}
        </div>
        {createPortal(
          <AnimatePresence>
            {project && (
              <div className={overlay} key="overlay">
                <motion.div
                  className={scrim}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={close}
                />
                <motion.div
                  ref={dialog}
                  tabIndex={-1}
                  role="dialog"
                  aria-modal="true"
                  aria-label={project.name}
                  layoutId={'card-' + project.id}
                  className="relative grid max-h-[calc(100dvh-32px)] w-[min(560px,100%)] gap-3.5 overflow-auto overscroll-contain rounded-2xl! border border-line bg-card px-2 pt-2 pb-5 focus:outline-none"
                  style={{ borderRadius: 28 }}
                >
                  <motion.div
                    layout="position"
                    className="grid min-h-[178px] place-items-center overflow-hidden rounded-lg bg-page"
                  >
                    <Visual id={project.id} live />
                  </motion.div>
                  <motion.h3 layout="position" className="px-2.5 text-[22px]">
                    {project.name}
                  </motion.h3>
                  <motion.div
                    className="grid gap-3.5 px-2.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 0.22 } }}
                    exit={{ opacity: 0 }}
                  >
                    {project.prize && (
                      <p className="flex items-center gap-5 text-[13px] leading-[1.4] text-muted">
                        <b className={amount}>{project.prize[0]}</b> {project.prize[1]}
                      </p>
                    )}
                    {project.detail.map((text) => (
                      <p key={text} className="text-muted">
                        {text}
                      </p>
                    ))}
                    <ul className="flex flex-wrap gap-1.5">
                      {project.tags.map((t) => (
                        <li key={t} className="rounded-lg border border-line px-[11px] py-0.5 text-[12.5px] text-muted">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <div className={buttonRow}>
                      {project.links.map(([label, href]) => (
                        <Out key={label} button className={button} href={href}>
                          {label}
                        </Out>
                      ))}
                      <button
                        data-button
                        data-primary
                        className={primaryButton + ' ml-auto cursor-pointer'}
                        onClick={close}
                      >
                        Close
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      </section>
    </MotionConfig>
  );
}
