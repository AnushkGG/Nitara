import React, { useState } from 'react';

const amenities = [
  { src: '/assets/nitaara/amenities/co-working-space.jpg', label: 'Co-working Space' },
  { src: '/assets/nitaara/amenities/gym.jpg', label: 'Gym & Fitness' },
  { src: '/assets/nitaara/amenities/indoor-games.jpg', label: 'Indoor Games Arena' },
  { src: '/assets/nitaara/amenities/kids-play-area.jpg', label: 'Kids Play Area' },
  { src: '/assets/nitaara/amenities/lobby.jpg', label: 'Grand Double-Height Lobby' },
  { src: '/assets/nitaara/amenities/senior-citizen-sitout-area.jpg', label: 'Senior Citizen Sit-out' },
  { src: '/assets/nitaara/amenities/yoga-deck.jpg', label: 'Yoga & Meditation Deck' },
];

export const AmenitiesSection: React.FC = () => {
  const [active, setActive] = useState(4);

  return (
    <div className="ns ns--alt">
      <div className="ns-inner">
        <div className="ns-head ns-head--split">
          <div>
            <p className="ns-eyebrow">Lifestyle</p>
            <h2 className="ns-title">World-Class Amenities</h2>
            <div className="ns-rule" />
          </div>
          <p className="ns-sub">Designed for every lifestyle</p>
        </div>

        {/* Expanding gallery: the active panel opens wide, the rest stay as slim strips */}
        <ul className="amen" data-reveal>
          {amenities.map((a, i) => (
            <li
              key={a.label}
              className={`amen__panel${i === active ? ' is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
            >
              <button
                type="button"
                className="amen__hit"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <img src={a.src} alt={a.label} loading="lazy" />
                <span className="amen__num">0{i + 1}</span>
                <span className="amen__label">{a.label}</span>
              </button>
            </li>
          ))}
        </ul>

        {/* Sky Retreat feature */}
        <figure id="sky-retreat" className="sky" data-reveal>
          <img src="/assets/nitaara/banner/desk3.jpg" alt="Level 26 Sky Retreat" loading="lazy" />
          <figcaption className="sky__caption">
            <span className="sky__badge">Exclusive</span>
            <span className="sky__title">Level 26 Sky Retreat</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
};
