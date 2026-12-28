import Contact from '../components/Contact';
import Note from '../components/Note';
import Out from '../components/Out';
import { profile } from '../data';

export default function Footer() {
  return (
    <footer id="contact">
      <h2>Hiring a backend developer?</h2>
      <p className="muted">I'd like to hear about the role.</p>
      <Note shape="drop" className="hi" say="say hi" />
      <Contact />
      <Note shape="none" className="thanks" say="thanks for reading" />
      <p className="muted small">
        Also on <Out href={profile.leetcode}>LeetCode</Out>. <a href="#home">Back to top</a>
      </p>
    </footer>
  );
}
