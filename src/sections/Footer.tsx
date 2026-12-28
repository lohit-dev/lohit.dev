import Contact from '../components/Contact';
import Note from '../components/Note';
import Out from '../components/Out';
import { profile } from '../data';

export default function Footer() {
  return (
    <footer id="contact" className="mt-20 grid gap-3.5">
      <h2 className="m-0 text-[24px]">Hiring a backend developer?</h2>
      <p className="text-muted">I'd like to hear about the role.</p>
      <Note shape="drop" look="hi" say="say hi" />
      <Contact />
      <Note shape="none" look="thanks" say="thanks for reading" />
      <p className="text-[13.5px] text-muted">
        Also on <Out href={profile.leetcode}>LeetCode</Out>.{' '}
        <a className="text-muted" href="#home">
          Back to top
        </a>
      </p>
    </footer>
  );
}
