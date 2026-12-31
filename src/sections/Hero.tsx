import Contact from '../components/Contact';
import Note from '../components/Note';
import { profile } from '../data';
import Avatar from '../features/basketball/Avatar';
import Banner from '../features/hero/Banner';
import Highlights from '../features/hero/Highlights';
import { order } from '../lib/order';

// Each block fades up in turn when the page opens.
const block = 'min-w-0 animate-enter';

export default function Hero() {
  return (
    <header id="home" className="grid justify-items-start gap-4.5 phone:gap-3.5">
      <div className={block + ' relative w-full pb-10'} style={order(0)}>
        <Banner />
        <Avatar />
        <Note shape="back" look="flip" intro say="tap me, or pull me back" />
      </div>
      <div className={block} style={order(1)}>
        <h1 className="-ml-px text-[clamp(28px,7vw,36px)] leading-[1.15] font-semibold tracking-[-0.035em]">
          {profile.name}{' '}
          <small className="inline-block rounded-lg border border-line px-2.5 py-0.5 align-middle text-[12.5px] font-medium tracking-normal text-muted">
            {profile.alias}
          </small>
        </h1>
        <p className="mt-1 text-[17px] text-muted">{profile.role}</p>
      </div>
      <div className={block} style={order(2)}>
        <Highlights />
      </div>
      <p className={block + ' text-muted'} style={order(3)}>
        {profile.intro}
      </p>
      <p className={block + ' flex items-center gap-2.5 text-[14px]'} style={order(4)}>
        {profile.status}
      </p>
      <div className={block + ' phone:w-full'} style={order(5)}>
        <Contact />
      </div>
    </header>
  );
}
