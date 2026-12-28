import Out from '../components/Out';
import { profile } from '../data';

export default function About() {
  return (
    <section id="about" className="mt-20">
      <h2 data-reveal>Off the keyboard</h2>
      <p data-reveal className="text-muted">
        Anime and manhwa mostly, not movies (<Out href={profile.anilist}>my AniList</Out>). Black Myth: Wukong and
        Phantom Blade Zero are the best games I've played, and the Resident Evil 2 remake was the first game I paid for
        myself. I'm on a MacBook now. Arch with Celestia shell was great, but I'm not giving up this battery. Currently
        learning Japanese.
      </p>
    </section>
  );
}
