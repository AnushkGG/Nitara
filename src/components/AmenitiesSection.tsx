import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { scrollToElementOffset, useScrollContainer } from '../lib/scroll';
import { SplitTitle } from './motion/primitives';

const A = '/assets/nitaara/amenities/';

/* One day at the tower, dawn to night. Each stop is an amenity; the light
   of the whole section follows the clock. Times are illustrative. */
const stops = [
  { time: '6:00', period: 'Dawn', label: 'Yoga & Meditation Deck', src: A + 'yoga-deck.jpg', bg: '#ebe4d6', sun: '#f6e7b0', ink: '#2a2620' },
  { time: '9:30', period: 'Morning', label: 'Co-working Space', src: A + 'co-working-space.jpg', bg: '#f4efe6', sun: '#f4dd9a', ink: '#2a2620' },
  { time: '11:00', period: 'Late morning', label: 'Grand Double-Height Lobby', src: A + 'lobby.jpg', bg: '#f6eee0', sun: '#f2d58a', ink: '#2a2620' },
  { time: '15:30', period: 'Afternoon', label: 'Kids Play Area', src: A + 'kids-play-area.jpg', bg: '#f2e4cb', sun: '#efc477', ink: '#2a2620' },
  { time: '17:00', period: 'Golden hour', label: 'Senior Citizen Sit-out', src: A + 'senior-citizen-sitout-area.jpg', bg: '#ecd3b0', sun: '#e9a764', ink: '#2a2620' },
  { time: '18:00', period: 'Evening', label: 'Gym & Fitness', src: A + 'gym.jpg', bg: '#dfbd98', sun: '#e08b55', ink: '#2a2620' },
  { time: '19:30', period: 'Dusk', label: 'Indoor Games Arena', src: A + 'indoor-games.jpg', bg: '#4f3f35', sun: '#c96a45', ink: '#f4efe6' },
  { time: '20:30', period: 'Night', label: 'Level 26 Sky Retreat', src: '/assets/nitaara/banner/desk3.jpg', bg: '#1f1c17', sun: '#7d693b', ink: '#f4efe6', exclusive: true },
];

const n = stops.length;
const at = stops.map((_, i) => i / (n - 1));

export const AmenitiesSection: React.FC = () => {
  const container = useScrollContainer();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    container,
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))));
    setActive((cur) => (cur === i ? cur : i));
  });

  const bg = useTransform(scrollYProgress, at, stops.map((s) => s.bg));
  const sunColor = useTransform(scrollYProgress, at, stops.map((s) => s.sun));
  // The sun crosses the stage in an arc and sinks after golden hour
  const sunX = useTransform(scrollYProgress, [0, 1], ['-18vw', '34vw']);
  const sunY = useTransform(scrollYProgress, [0, 0.4, 1], ['18vh', '-16vh', '26vh']);
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const jumpTo = (i: number) => {
    const track = trackRef.current;
    if (!track || !container.current) return;
    const travel = track.offsetHeight - window.innerHeight;
    scrollToElementOffset(container.current, track, (i / (n - 1)) * travel + 2);
  };

  const dark = stops[active].ink !== '#2a2620';

  return (
    <div className="amen-wrap">
      <div className="ns ns--alt amen-head">
        <div className="ns-inner">
          <div className="ns-head ns-head--split">
            <div>
              <p className="ns-eyebrow">Lifestyle</p>
              <SplitTitle text="World-Class Amenities" />
              <div className="ns-rule" />
            </div>
            <p className="ns-sub">Designed for every lifestyle</p>
          </div>
        </div>
      </div>

      <div className="day" ref={trackRef} style={{ '--stops': n } as React.CSSProperties}>
        <motion.div
          className={`day__stage${dark ? ' is-dark' : ''}`}
          style={{ backgroundColor: bg }}
        >
          <motion.div
            className="day__sun"
            aria-hidden="true"
            style={{ x: sunX, y: sunY, backgroundColor: sunColor }}
          />

          <div className="day__inner">
            <div className="day__copy">
              <p className="day__eyebrow">A day at Nitaara</p>

              <ol className="day__clock" aria-hidden="true">
                {stops.map((s, i) => (
                  <li key={s.time} className={i === active ? 'is-on' : i < active ? 'is-past' : undefined}>
                    <span className="day__time">{s.time}</span>
                    <span className="day__period">{s.period}</span>
                  </li>
                ))}
              </ol>

              <ol className="day__names">
                {stops.map((s, i) => (
                  <li
                    key={s.label}
                    className={i === active ? 'is-on' : i < active ? 'is-past' : undefined}
                    aria-current={i === active ? 'true' : undefined}
                  >
                    {s.exclusive && <span className="day__badge">Exclusive</span>}
                    <span className="day__name">{s.label}</span>
                  </li>
                ))}
              </ol>

              <p className="day__note">Times are illustrative</p>
            </div>

            <div className="day__photo">
              {stops.map((s, i) => (
                <figure
                  key={s.src}
                  id={s.exclusive ? 'sky-retreat' : undefined}
                  className={i === active ? 'is-on' : undefined}
                >
                  <img src={s.src} alt={s.label} loading={i < 2 ? 'eager' : 'lazy'} />
                </figure>
              ))}
            </div>
          </div>

          <div className="day__rail">
            <motion.span className="day__fill" style={{ scaleX: fill }} aria-hidden="true" />
            {stops.map((s, i) => (
              <button
                key={s.time}
                type="button"
                className={`day__tick${i === active ? ' is-on' : ''}`}
                style={{ left: `${at[i] * 100}%` }}
                onClick={() => jumpTo(i)}
                aria-label={`${s.time} — ${s.label}`}
              >
                <span>{s.time}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
