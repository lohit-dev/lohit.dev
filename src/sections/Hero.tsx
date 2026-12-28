import Avatar from '../components/Avatar';
import Banner from '../components/Banner';
import Contact from '../components/Contact';
import Highlights from '../components/Highlights';
import Note from '../components/Note';
import { profile } from '../data';
import { order } from '../lib/order';

export default function Hero() {
  return (
    <header id="home" className="hero">
      <div className="enter top" style={order(0)}>
        <Banner />
        <Avatar />
        <Note shape="back" className="flip" intro say="tap me, or pull me back" />
      </div>
      <div className="enter" style={order(1)}>
        <h1>
          {profile.name} <small>{profile.alias}</small>
        </h1>
        <p className="role">{profile.role}</p>
      </div>
      <div className="enter" style={order(2)}>
        <Highlights />
      </div>
      <p className="enter muted" style={order(3)}>
        {profile.intro}
      </p>
      <p className="enter status" style={order(4)}>
        {profile.status}
      </p>
      <div className="enter" style={order(5)}>
        <Contact />
      </div>
    </header>
  );
}
