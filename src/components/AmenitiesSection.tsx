import React from 'react';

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
  return (
    <div className="ns ns--alt">
      <div className="ns-inner">
        <div className="ns-head ns-head--center">
          <p className="ns-eyebrow">Lifestyle</p>
          <h2 className="ns-title">World-Class Amenities</h2>
          <p className="ns-sub">Designed for every lifestyle</p>
          <div className="ns-rule" />
        </div>

        <div className="amenity-grid">
          {amenities.map((a) => (
            <figure key={a.label} className="amenity">
              <div className="amenity__media">
                <img src={a.src} alt={a.label} loading="lazy" />
              </div>
              <figcaption className="amenity__label">{a.label}</figcaption>
            </figure>
          ))}

          {/* Sky Retreat card */}
          <figure id="sky-retreat" className="amenity amenity--feature">
            <div className="amenity__media">
              <img src="/assets/nitaara/banner/desk3.jpg" alt="Level 26 Sky Retreat" loading="lazy" />
            </div>
            <figcaption className="amenity__label">
              <span className="amenity__badge">Exclusive</span>
              Level 26 Sky Retreat
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
};
