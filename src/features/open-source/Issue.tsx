import { useEffect, useState } from 'react';
import { badge, extLink } from '../../components/classes';
import Out from '../../components/Out';
import { row, rowLinks, rowTitle } from './classes';

export default function Issue({ repo, name, id, title }: { repo: string; name: string; id: number; title: string }) {
  const [live, setLive] = useState<{ title?: string; state?: string }>({});
  const url = 'https://github.com/' + repo + '/issues/' + id;

  useEffect(() => {
    fetch('https://api.github.com/repos/' + repo + '/issues/' + id)
      .then((r) => (r.ok ? r.json() : {}))
      .then(setLive)
      .catch(() => {});
  }, [repo, id]);

  return (
    <li data-reveal className={row}>
      <div>
        <Out className={rowTitle} href={url}>
          {live.title ?? title}
        </Out>
        <p className={rowLinks}>
          <Out className={extLink} href={url}>
            {name} issue #{id}
          </Out>
        </p>
      </div>
      <em className={badge + ' text-muted'}>{live.state === 'closed' ? 'Closed' : 'Open'}</em>
    </li>
  );
}
