import Intro from './components/Intro';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { education, profile, pulls, pullUrl, issueUrl, issues } from './data';
import Issue from './components/Issue';
import Highlights from './components/Highlights';
import Experience from './components/Experience';
import Avatar from './components/Avatar';
import Projects from './components/Projects';
import Apps from './components/Apps';
import StackBox from './components/StackBox';
import Counter from './components/Counter';
import Contributions from './components/Contributions';
import Banner from './components/Banner';
import Note from './components/Note';
import Resume, { openResume } from './components/Resume';
import Email from './components/Email';
import Dock from './components/Dock';
import Cursor from './components/Cursor';
import { revealOnScroll } from './reveal';

const order = (i: number) => ({ '--i': i }) as CSSProperties;

export function Out({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener" className={className}>{children}</a>;
}

export function Contact() {
  return (
    <div className="buttons">
      {profile.email && <a className="button primary" href={'mailto:' + profile.email}>Email me</a>}
      <Out className={'button' + (profile.email ? '' : ' primary')} href={profile.linkedin}>LinkedIn</Out>
      <Out className="button" href={profile.github}>GitHub</Out>
      <button className="button" onClick={openResume}>Résumé</button>
      {profile.email && <Email />}
    </div>
  );
}

export default function App() {
  const merged = pulls.filter((p) => p.status === 'Merged').length;
  useEffect(revealOnScroll, []);
  const [count, setCount] = useState(3);
  const total = pulls.length + issues.length;
  return (
    <>
      <Intro />
      <a className="skip" href="#work">Skip to experience</a>
      <main id="page">
        <header id="home" className="hero">
          <div className="enter top" style={order(0)}><Banner /><Avatar /><Note shape="back" className="flip" intro say="tap me, or pull me back" /></div>
          <div className="enter" style={order(1)}>
            <h1>{profile.name} <small>{profile.alias}</small></h1>
            <p className="role">Backend developer. Go, Rust, TypeScript.</p>
          </div>
          <div className="enter" style={order(2)}><Highlights merged={merged} /></div>
          <p className="enter muted" style={order(3)}>{profile.intro}</p>
          <p className="enter status" style={order(4)}>{profile.status}</p>
          <div className="enter" style={order(5)}><Contact /></div>
        </header>

        <section id="work" className="enter" style={order(6)}>
          <h2>Experience</h2>
          <Experience />
        </section>

        <Projects />

        <section id="open-source">
          <h2>Open source</h2>
          <Contributions />
          <p className="muted">Most of my open source work goes into <Out href="https://github.com/driceroland/Search">Search browser</Out>, a macOS browser I think is really good.</p>

          <ul className="rows pulls">
            {pulls.slice(0, count).map((p) => (
              <li key={p.id}>
                <div>
                  <Out className="title" href={pullUrl(p.id)}>{p.title}</Out>
                  <p><Out className="ext" href={pullUrl(p.id)}>Pull request #{p.id}</Out><Out className="ext" href={issueUrl(p.issue)}>Issue #{p.issue}</Out></p>
                </div>
                <em>{p.status}</em>
              </li>
            ))}
            {issues.slice(0, Math.max(0, count - pulls.length)).map((i) => <Issue key={i.repo + i.id} {...i} />)}
          </ul>
          {count === pulls.length && merged === pulls.length && <Note shape="upturn" className="merged" say="every one got in" />}
          {total > 3 && (
            <button className="button more" aria-expanded={count > 3} onClick={() => setCount(count < total ? count + 3 : 3)}>{count < total ? 'See more' : 'Show less'}</button>
          )}
        </section>


        <Apps />

        <section id="stack">
          <h2>Stack</h2>
          <div className="tray-wrap">
            <StackBox />
            <Note shape="lift" className="throw" say="go on, throw one" />
          </div>
          <p className="muted">I write most of my code by hand. The Android apps are the exception: AI helps there, and I read every change.</p>
        </section>

        <section id="education">
          <h2>Education and awards</h2>
          <ul className="rows timeline">
            {education.map((e) => (
              <motion.li key={e.title} className={e.win ? 'win' : undefined} whileHover={{ x: 4 }} tabIndex={-1} whileTap={{ scale: 0.98 }}><header><div><h3>{e.title}</h3><p>{e.text}</p></div><time>{e.date}</time>{e.win && <Note shape="star" className="winner" />}</header></motion.li>
            ))}
          </ul>
        </section>

        <section id="about">
          <h2>Off the keyboard</h2>
          <p className="muted">
            Anime and manhwa mostly, not movies (<Out href={profile.anilist}>my AniList</Out>). Black Myth: Wukong and Phantom Blade Zero are the best games I've played, and the Resident Evil 2 remake was the first game I paid for myself. I'm on a MacBook now. Arch with Celestia shell was great, but I'm not giving up this battery. Currently learning Japanese.
          </p>
        </section>

        <Counter />

        <footer id="contact">
          <h2>Hiring a backend developer?</h2>
          <p className="muted">I'd like to hear about the role.</p>
          <Note shape="drop" className="hi" say="say hi" />
          <Contact />
          <Note shape="none" className="thanks" say="thanks for reading" />
          <p className="muted small">Also on <Out href={profile.leetcode}>LeetCode</Out>. <a href="#home">Back to top</a></p>
        </footer>
      </main>
      <Dock />
      <Resume />
      <Cursor />
    </>
  );
}
