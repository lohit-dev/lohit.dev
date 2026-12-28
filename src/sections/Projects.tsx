import Note from '../components/Note';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { projects, type ProjectId } from '../data';
import Out from '../components/Out';
import Visual from '../components/Visuals';
import { useModal } from '../hooks/useModal';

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
    <section id="projects">
      <h2>Projects</h2>
      <div className="cards">
        {projects.map((p, i) => (
          <motion.article
            key={p.id}
            layoutId={'card-' + p.id}
            layoutDependency={open}
            className={'card ' + p.id}
            whileHover={{ x: 4 }}
            tabIndex={-1}
            whileTap={{ scale: 0.98 }}
            style={{ borderRadius: 24, '--n': i } as CSSProperties}
          >
            <motion.div layout="position" layoutDependency={open} className="preview" aria-hidden="true">
              <Visual id={p.id} />
            </motion.div>
            <div className="about">
              <motion.h3 layout="position" layoutDependency={open}>
                {p.name}
              </motion.h3>
              <motion.p layout="position" layoutDependency={open} className="muted">
                {p.line}
              </motion.p>
              {p.prize && (
                <motion.p layout="position" layoutDependency={open} className="prize">
                  <span className="ringed">
                    <b>{p.prize[0]}</b>
                    <Note shape="ring" className="around" />
                  </span>{' '}
                  {p.prize[1]}
                </motion.p>
              )}
              <p className="links">
                {p.links.map(([label, href]) => (
                  <Out key={label} className="ext" href={href}>
                    {label}
                    <span className="sr"> for {p.name}</span>
                  </Out>
                ))}
              </p>
            </div>
            <button
              className="cover"
              onClick={(e) => {
                opener.current = e.currentTarget;
                setOpen(p.id);
              }}
            >
              <span className="sr">How {p.name} works</span>
            </button>
          </motion.article>
        ))}
      </div>
      {createPortal(
        <AnimatePresence>
          {project && (
            <div className="overlay" key="overlay">
              <motion.div
                className="scrim"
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
                className="sheet"
                style={{ borderRadius: 28 }}
              >
                <motion.div layout="position" className="preview">
                  <Visual id={project.id} live />
                </motion.div>
                <motion.h3 layout="position">{project.name}</motion.h3>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.22 } }}
                  exit={{ opacity: 0 }}
                >
                  {project.prize && (
                    <p className="prize">
                      <b>{project.prize[0]}</b> {project.prize[1]}
                    </p>
                  )}
                  {project.detail.map((text) => (
                    <p key={text} className="muted">
                      {text}
                    </p>
                  ))}
                  <ul className="tags">
                    {project.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <div className="buttons">
                    {project.links.map(([label, href]) => (
                      <Out key={label} className="button" href={href}>
                        {label}
                      </Out>
                    ))}
                    <button className="button primary close" onClick={close}>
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
  );
}
