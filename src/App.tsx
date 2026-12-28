import { useEffect } from 'react';
import Counter from './components/Counter';
import Cursor from './components/Cursor';
import Dock from './features/dock/Dock';
import Intro from './components/Intro';
import Resume from './components/Resume';
import { order } from './lib/order';
import { revealOnScroll } from './lib/reveal';
import About from './sections/About';
import Apps from './sections/Apps';
import Education from './sections/Education';
import Experience from './sections/Experience';
import Footer from './sections/Footer';
import Hero from './sections/Hero';
import OpenSource from './sections/OpenSource';
import Projects from './sections/Projects';
import Stack from './sections/Stack';

export default function App() {
  useEffect(revealOnScroll, []);
  return (
    <>
      <Intro />
      <a className="absolute -top-[60px] left-3 z-70 rounded-lg bg-card px-3.5 py-2 focus:top-3" href="#work">
        Skip to experience
      </a>
      <main id="page" className="mx-auto max-w-[640px] px-5 pt-[clamp(48px,10vh,96px)] pb-[140px]">
        <Hero />
        <section id="work" className="mt-20 animate-enter" style={order(6)}>
          <h2>Experience</h2>
          <Experience />
        </section>
        <Projects />
        <OpenSource />
        <Apps />
        <Stack />
        <Education />
        <About />
        <Counter />
        <Footer />
      </main>
      <Dock />
      <Resume />
      <Cursor />
    </>
  );
}
