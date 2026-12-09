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

/** Which nav item's section sits in the middle band of the viewport. */
const SECTION_TO_NAV: Record<string, string> = {
  highlights: 'overview',
  about: 'overview',
  configurations: 'configurations',
  floorplans: 'floorplans',
  amenities: 'amenities',
  location: 'location',
};

function useActiveNav(): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).pop();
        if (hit) setActive(SECTION_TO_NAV[hit.target.id]);
        else if (entries.every((e) => !e.isIntersecting)) {
          const any = els.some((el) => {
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.45;
          });
          if (!any) setActive(null);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return active;
}

export const Header: React.FC<HeaderProps> = ({ onInquire, onNavigate }) => {
  const scrolled = useScrolledPastHero();
  const active = useActiveNav();
  const cur = (key: string) => (active === key ? { 'aria-current': 'true' as const } : {});

  return (
    <>
    <div className="concept-banner" role="note">
      Unofficial concept preview, not by the developer
    </div>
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
          {...cur('overview')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('overview')}
        >
          Overview
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('configurations')}
          {...cur('configurations')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('configurations')}
        >
          Configurations
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('floorplans')}
          {...cur('floorplans')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('floorplans')}
        >
          Floor Plans
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('amenities')}
          {...cur('amenities')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate?.('amenities')}
        >
          Amenities
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={() => onNavigate?.('location')}
          {...cur('location')}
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
    </>
  );
};
