import HeroLanyard from './HeroLanyard';
import TechText from './TechText';
import type { BadgeArt } from '../lib/badgeArt';

export default function Hero({ badgeArt, darkSky }: { badgeArt: BadgeArt | null; darkSky: boolean }) {
  return (
    <section className="hero" id="top">
      <div className="hero__copy">
        <h1 className="sr-only">Hello, I build internet things.</h1>
        <div className="hero__tech-title" aria-hidden="true">
          <div className="hero__tech-line"><TechText text="Hello, I build" fontFamily="'Instrument Serif', Georgia, serif" fontSize={140} fontWeight={400} letterSpacing={-0.055} color={darkSky ? '#F2EEE6' : '#182334'} accentColor={darkSky ? '#F4C993' : '#59445e'} align="left" reveal="letter" specks={0} intro="none" sweep={false} selection={false} labels={false} draggable={false} clickKick={false} guides={false} /></div>
          <div className="hero__tech-line hero__tech-line--italic"><TechText text="internet things." fontFamily="'Instrument Serif', Georgia, serif" fontSize={140} fontWeight={400} letterSpacing={-0.055} color={darkSky ? '#F4C993' : '#59445e'} accentColor={darkSky ? '#F2EEE6' : '#182334'} align="left" reveal="letter" specks={0} intro="none" sweep={false} selection={false} labels={false} draggable={false} clickKick={false} guides={false} /></div>
        </div>
        <p className="hero__tagline">Software engineering and machine learning.<br/><span>Useful systems, with a little wonder in them.</span></p>
      </div>
          <HeroLanyard art={badgeArt} />
    </section>
  );
}
