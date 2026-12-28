import { useEffect, useState } from 'react';
import Out from './Out';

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
    <li>
      <div>
        <Out className="title" href={url}>
          {live.title ?? title}
        </Out>
        <p>
          <Out className="ext" href={url}>
            {name} issue #{id}
          </Out>
        </p>
      </div>
      <em className="open">{live.state === 'closed' ? 'Closed' : 'Open'}</em>
    </li>
  );
}
