import { profile } from '../data';
import { button, buttonRow, primaryButton } from './classes';
import Email from './Email';
import Out from './Out';
import { openResume } from './Resume';

export default function Contact() {
  return (
    <div className={buttonRow + ' phone:grid phone:w-full phone:grid-cols-2'}>
      {profile.email && (
        <a data-button data-primary className={primaryButton} href={'mailto:' + profile.email}>
          Email me
        </a>
      )}
      <Out button className={button} href={profile.linkedin}>
        LinkedIn
      </Out>
      <Out button className={button} href={profile.github}>
        GitHub
      </Out>
      <button data-button className={button + ' cursor-pointer'} onClick={openResume}>
        Résumé
      </button>
      {profile.email && <Email />}
    </div>
  );
}
