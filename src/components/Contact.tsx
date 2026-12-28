import { profile } from '../data';
import Email from './Email';
import Out from './Out';
import { openResume } from './Resume';

export default function Contact() {
  return (
    <div className="buttons">
      {profile.email && (
        <a className="button primary" href={'mailto:' + profile.email}>
          Email me
        </a>
      )}
      <Out className={'button' + (profile.email ? '' : ' primary')} href={profile.linkedin}>
        LinkedIn
      </Out>
      <Out className="button" href={profile.github}>
        GitHub
      </Out>
      <button className="button" onClick={openResume}>
        Résumé
      </button>
      {profile.email && <Email />}
    </div>
  );
}
