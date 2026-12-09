import React from 'react';
import { Building2, CalendarDays, Home, MapPin, type LucideIcon } from 'lucide-react';

const highlights: { icon: LucideIcon; value: string; sub: string }[] = [
  { icon: Building2, value: 'G + 25 Floors', sub: '+ Sky Terrace' },
  { icon: Home, value: '3 BHK & 4 BHK', sub: 'Residences' },
  { icon: MapPin, value: '0.57 Acres', sub: 'Nigdi Pradhikaran' },
  { icon: CalendarDays, value: 'Possession', sub: 'Mar 2028' },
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
        <ol className="hl__grid">
          {highlights.map((h, i) => {
            const Icon = h.icon;
            return (
              <li key={h.value} className="hl__cell" data-reveal style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
                <div className="hl__top">
                  <span className="hl__index">0{i + 1}</span>
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                </div>
                <strong className="hl__value">{h.value}</strong>
                <span className="hl__sub">{h.sub}</span>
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
