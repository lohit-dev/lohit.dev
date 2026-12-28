import { useState } from 'react';
import Contributions from '../features/open-source/Contributions';
import Issue from '../features/open-source/Issue';
import { row, rowLinks, rowTitle } from '../features/open-source/classes';
import { badge, extLink } from '../components/classes';
import Note from '../components/Note';
import Out from '../components/Out';
import { issues, issueUrl, mergedCount, pulls, pullUrl } from '../data';

const PAGE = 3;
const total = pulls.length + issues.length;

export default function OpenSource() {
  const [count, setCount] = useState(PAGE);
  return (
    <section id="open-source" className="mt-20">
      <h2 data-reveal>Open source</h2>
      <Contributions />
      <p data-reveal className="text-muted">
        Most of my open source work goes into <Out href="https://github.com/driceroland/Search">Search browser</Out>, a
        macOS browser I think is really good.
      </p>

      <ul>
        {pulls.slice(0, count).map((p) => (
          <li key={p.id} data-reveal className={row}>
            <div>
              <Out className={rowTitle} href={pullUrl(p.id)}>
                {p.title}
              </Out>
              <p className={rowLinks}>
                <Out className={extLink} href={pullUrl(p.id)}>
                  Pull request #{p.id}
                </Out>
                <Out className={extLink} href={issueUrl(p.issue)}>
                  Issue #{p.issue}
                </Out>
              </p>
            </div>
            <em className={badge + ' text-accent'}>{p.status}</em>
          </li>
        ))}
        {issues.slice(0, Math.max(0, count - pulls.length)).map((i) => (
          <Issue key={i.repo + i.id} {...i} />
        ))}
      </ul>
      {count === pulls.length && mergedCount === pulls.length && (
        <Note shape="upturn" look="merged" say="every one got in" />
      )}
      {count < total && (
        <button
          className="mx-auto mt-1.5 block justify-self-center px-4 py-3 text-[14px] text-muted [transition:color_0.2s] hover:text-accent focus-visible:text-accent"
          onClick={() => setCount(count + PAGE)}
        >
          see more
        </button>
      )}
    </section>
  );
}
