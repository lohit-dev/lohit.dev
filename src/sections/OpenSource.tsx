import { useState } from 'react';
import Contributions from '../components/Contributions';
import Issue from '../components/Issue';
import Note from '../components/Note';
import Out from '../components/Out';
import { issues, issueUrl, mergedCount, pulls, pullUrl } from '../data';

const PAGE = 3;
const total = pulls.length + issues.length;

export default function OpenSource() {
  const [count, setCount] = useState(PAGE);
  return (
    <section id="open-source">
      <h2>Open source</h2>
      <Contributions />
      <p className="muted">
        Most of my open source work goes into <Out href="https://github.com/driceroland/Search">Search browser</Out>, a
        macOS browser I think is really good.
      </p>

      <ul className="rows pulls">
        {pulls.slice(0, count).map((p) => (
          <li key={p.id}>
            <div>
              <Out className="title" href={pullUrl(p.id)}>
                {p.title}
              </Out>
              <p>
                <Out className="ext" href={pullUrl(p.id)}>
                  Pull request #{p.id}
                </Out>
                <Out className="ext" href={issueUrl(p.issue)}>
                  Issue #{p.issue}
                </Out>
              </p>
            </div>
            <em>{p.status}</em>
          </li>
        ))}
        {issues.slice(0, Math.max(0, count - pulls.length)).map((i) => (
          <Issue key={i.repo + i.id} {...i} />
        ))}
      </ul>
      {count === pulls.length && mergedCount === pulls.length && (
        <Note shape="upturn" className="merged" say="every one got in" />
      )}
      {count < total && (
        <button className="see-more" onClick={() => setCount(count + PAGE)}>
          see more
        </button>
      )}
    </section>
  );
}
