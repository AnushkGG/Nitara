import React, { useEffect, useState } from 'react';

interface HeaderProps {
  onInquire: () => void;
  onNavigate?: (section: string) => void;
}

/**
 * Stays transparent over the hero, then becomes a solid ivory bar once the
 * page (which scrolls inside `.nitaara-page`, not the window) moves past it.
 */
function useScrolledPastHero(): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('.nitaara-page');
    const hero = document.getElementById('tower-hero');
    if (!scroller || !hero) return;

    const update = () => {
      // 96px early, so an anchor jump (84px scroll margin) already shows the bar
      setScrolled(scroller.scrollTop > hero.offsetHeight - 96);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return scrolled;
}

export const Header: React.FC<HeaderProps> = ({ onInquire, onNavigate }) => {
  const scrolled = useScrolledPastHero();

  return (
    <header className={`top${scrolled ? ' is-solid' : ''}`} role="banner">
      <div className="brand">
        <img
          className="brand-logo-img"
          src="/assets/nitaara/logo-white2.png"
          alt="Nitaara Tower"
        />
      </div>
      <nav className="nav" aria-label="Main Navigation">
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('overview')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('overview')}
        >
          Overview
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('configurations')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('configurations')}
        >
          Configurations
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('floorplans')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('floorplans')}
        >
          Floor Plans
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('amenities')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('amenities')}
        >
          Amenities
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('location')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('location')}
        >
          Location
        </span>
        <a
          className="cta"
          href="#contact"
          data-action="inquire"
          onClick={(e) => {
            e.preventDefault();
            onInquire();
          }}
        >
          Request Site Visit
        </a>
      </nav>
    </header>
  );
};
