import React from 'react';
import { Building2, CalendarDays, Home, MapPin, type LucideIcon } from 'lucide-react';
import { Counter, ScrollWords } from './motion/primitives';

interface Highlight {
  icon: LucideIcon;
  value: string;
  sub: string;
  /** What the eye sees: the same value, with its number counting up */
  animated: React.ReactNode;
}

const highlights: Highlight[] = [
  {
    icon: Building2,
    value: 'G + 25 Floors',
    sub: '+ Sky Terrace',
    animated: <>G + <Counter to={25} /> Floors</>,
  },
  {
    icon: Home,
    value: '3 BHK & 4 BHK',
    sub: 'Residences',
    animated: <><Counter to={3} /> BHK &amp; <Counter to={4} /> BHK</>,
  },
  {
    icon: MapPin,
    value: '0.57 Acres',
    sub: 'Nigdi Pradhikaran',
    animated: <><Counter to={0.57} decimals={2} /> Acres</>,
  },
  {
    icon: CalendarDays,
    value: 'Possession',
    sub: 'Mar 2028',
    animated: <>Possession</>,
  },
];

/* Places from the location list, run as a slow ticker under the stats */
const nearby = [
  'Bhakti Shakti Metro Station',
  'D Mart',
  'Bhakti Shakti Garden',
  'Old Mumbai-Pune Expressway',
  'Cityone Mall',
  'Akurdi Railway Station',
  'PCCOE Engineering College',
  'Elpro City Square Mall',
];

export const HighlightsSection: React.FC = () => {
  return (
    <div className="hl">
      <div className="hl__inner">
        <div className="hl__intro">
          <p className="ns-eyebrow">Nitaara Tower</p>
          <ScrollWords
            className="hl__statement"
            text="Twenty-five floors of 3 & 4 BHK residences and a Level 26 Sky Retreat, rising over Bhakti Shakti Chowk in Nigdi Pradhikaran."
          />
        </div>

        <ol className="hl__grid">
          {highlights.map((h, i) => {
            const Icon = h.icon;
            return (
              <li key={h.value} className="hl__cell" data-reveal style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
                <div className="hl__top">
                  <span className="hl__index">0{i + 1}</span>
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                </div>
                <strong className="hl__value">
                  <span className="sr-only">{h.value}</span>
                  <span aria-hidden="true">{h.animated}</span>
                </strong>
                <span className="hl__sub">
                  {h.sub === 'Mar 2028' ? (
                    <>
                      <span className="sr-only">Mar 2028</span>
                      <span aria-hidden="true">
                        Mar <Counter from={2020} to={2028} duration={2} />
                      </span>
                    </>
                  ) : (
                    h.sub
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((k) => (
            <span key={k} className="ticker__set">
              {nearby.map((n) => (
                <span key={n} className="ticker__item">
                  {n}
                  <span className="ticker__dot" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
