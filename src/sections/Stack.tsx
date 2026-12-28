import Note from '../components/Note';
import StackBox from '../components/StackBox';

export default function Stack() {
  return (
    <section id="stack">
      <h2>Stack</h2>
      <div className="tray-wrap">
        <StackBox />
        <Note shape="lift" className="throw" say="go on, throw one" />
      </div>
      <p className="muted">
        I write most of my code by hand. The Android apps are the exception: AI helps there, and I read every change.
      </p>
    </section>
  );
}
