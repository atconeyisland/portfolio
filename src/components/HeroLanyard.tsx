import { lazy, Suspense, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { makeBadgeArt, type BadgeArt } from '../lib/badgeArt';
import { useMedia } from '../lib/useMedia';

const Lanyard = lazy(() => import('./Lanyard/Lanyard'));

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function HeroLanyard({ art: preloadedArt }: { art?: BadgeArt | null }) {
  const reducedMotion = useReducedMotion();
  const compact = useMedia('(max-width: 720px)');
  const [webgl] = useState(hasWebGL);
  const [art, setArt] = useState<BadgeArt | null>(preloadedArt ?? null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    if (reducedMotion || !webgl) return undefined;
    const timer = window.setTimeout(() => setWebglReady(true), 1800);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, webgl]);

  useEffect(() => {
    if (preloadedArt) { setArt(preloadedArt); return; }
    let active = true;
    void makeBadgeArt(window.location.origin).then(
      (result) => active && setArt(result),
      (error: unknown) => {
        console.error('Could not create the ID card artwork.', error);
      },
    );
    return () => {
      active = false;
    };
  }, [preloadedArt]);

  return (
    <div className="hero__lanyard" aria-label="Interactive field notes card" onPointerEnter={() => setWebglReady(true)}>
      {art ? (
        reducedMotion || !webgl || !webglReady ? (
          <img className="hero__lanyard-fallback" src={art.front} alt="Anvi Trivedi’s portfolio ID card" />
        ) : (
            <Suspense fallback={<img className="hero__lanyard-fallback" src={art.front} alt="Anvi Trivedi’s portfolio ID card" />}>
            <Lanyard
              frontImage={art.front}
              backImage={art.back}
              strapImage={art.strap}
              orientation="portrait"
              finish="glossy"
              cardColor="#0E0E10"
              metal="silver"
              anchor="right"
              strapLength={compact ? 0.65 : 0.85}
              strapColor="#2A4BE0"
              strapWidth={0.8}
              size={compact ? 0.4 : 0.54}
              breeze={0.35}
              intro
              interactive
            />
          </Suspense>
        )
      ) : (
        <div className="hero__lanyard-placeholder">
          <span className="mono">FIELD CARD / 01</span>
          <strong>Anvi Trivedi</strong>
          <span>Software engineering and machine learning</span>
        </div>
      )}
    </div>
  );
}
