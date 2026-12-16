import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { experiments, projects } from './content/projects';
import { makeSkyTexture } from './lib/sky';
import About from './components/About';
import Contact from './components/Contact';
import FieldNotes from './components/FieldNotes';
import Hero from './components/Hero';
import TargetCursor from './components/TargetCursor';
import SmoothScroll from './components/SmoothScroll';
import Topbar from './components/Topbar';
import WorkShelf from './components/WorkShelf';
import SectionTimeline from './components/SectionTimeline';
import Loader from './components/Loader';
import { makeBadgeArt, type BadgeArt } from './lib/badgeArt';

export default function App() {
  const [skyTexture, setSkyTexture] = useState('');
  const [skyReady, setSkyReady] = useState(false);
  const [badgeReady, setBadgeReady] = useState(false);
  const [badgeArt, setBadgeArt] = useState<BadgeArt | null>(null);
  const [assetsReady, setAssetsReady] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [darkSky, setDarkSky] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([makeBadgeArt(window.location.origin), document.fonts.ready]).then(async ([art]) => {
      await Promise.all([art.front, art.back, art.strap].map((source) => new Promise<void>((resolve) => {
        const image = new Image();
        image.onload = () => resolve();
        image.onerror = () => resolve();
        image.src = source;
      })));
      if (active) { setBadgeArt(art); setBadgeReady(true); }
    }).catch(() => { if (active) setBadgeReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (skyReady && badgeReady) setAssetsReady(true);
  }, [skyReady, badgeReady]);

  useEffect(() => {
    const appRoot = document.getElementById('root');
    if (!appRoot) return;

    let frame = 0;
    let firstTexture = true;
    const updateSky = () => {
      frame = 0;
      const pageWidth = Math.max(appRoot.clientWidth, window.innerWidth, 1);
      const pageHeight = Math.max(appRoot.scrollHeight, window.innerHeight);
      const textureWidth = Math.max(28, Math.ceil(pageWidth / 12));
      const textureHeight = Math.max(54, Math.ceil((textureWidth * pageHeight) / pageWidth));
      const now = new Date();
      const localHour = now.getHours() + now.getMinutes() / 60;
      setDarkSky(localHour < 5 || localHour >= 19.5);
      const sky = makeSkyTexture('sandbox', textureWidth, textureHeight, now);
      setSkyTexture(sky);
      if (firstTexture) {
        firstTexture = false;
        const image = new Image();
        image.onload = () => setSkyReady(true);
        image.onerror = () => setSkyReady(true);
        image.src = sky;
      }
    };

    const scheduleSkyUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateSky);
    };
    const observer = new ResizeObserver(scheduleSkyUpdate);
    observer.observe(appRoot);
    window.addEventListener('resize', scheduleSkyUpdate);
    const skyTimer = window.setInterval(scheduleSkyUpdate, 60_000);
    updateSky();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', scheduleSkyUpdate);
      window.clearInterval(skyTimer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div className={`portfolio-content${pageVisible ? ' is-ready' : ''}`} data-sky-tone={darkSky ? 'dark' : 'light'} aria-hidden={!pageVisible}>
        <div className="page-background" aria-hidden="true">
          {skyTexture && (
            <img className="page-background__image" src={skyTexture} alt="" draggable={false} />
          )}
        </div>
        <Topbar />
        <SectionTimeline />
        <main>
          <Hero badgeArt={badgeArt} darkSky={darkSky} />
          <About />
          <WorkShelf items={projects} />
          <FieldNotes items={experiments} />
          <Contact />
        </main>
        <TargetCursor />
        </div>
        <AnimatePresence>{!pageVisible && <Loader ready={assetsReady} onDone={() => setPageVisible(true)} />}</AnimatePresence>
      </SmoothScroll>
    </MotionConfig>
  );
}
