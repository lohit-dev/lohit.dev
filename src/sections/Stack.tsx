import Note from '../components/Note';
import StackBox from '../features/stack/StackBox';

export default function Stack() {
  return (
    <section id="stack" className="mt-20">
      <h2 data-reveal>Stack</h2>
      <div className="relative">
        <StackBox />
        <Note shape="lift" look="throw" say="go on, throw one" />
      </div>
      <p className="text-muted">
        I write most of my code by hand. The Android apps are the exception: AI helps there, and I read every change.
      </p>
    </section>
  );
}
