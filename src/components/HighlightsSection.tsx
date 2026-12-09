import React from 'react';
import { Building2, CalendarDays, Home, MapPin, type LucideIcon } from 'lucide-react';

const highlights: { icon: LucideIcon; value: string; sub: string }[] = [
  { icon: Building2, value: 'G + 25 Floors', sub: '+ Sky Terrace' },
  { icon: Home, value: '3 BHK & 4 BHK', sub: 'Residences' },
  { icon: MapPin, value: '0.57 Acres', sub: 'Nigdi Pradhikaran' },
  { icon: CalendarDays, value: 'Possession', sub: 'Mar 2028' },
];

export const HighlightsSection: React.FC = () => {
  return (
    <div className="stat-strip">
      <div className="stat-strip__grid">
        {highlights.map((h) => {
          const Icon = h.icon;
          return (
            <div key={h.value} className="stat">
              <Icon className="stat__icon" size={24} strokeWidth={1.25} aria-hidden="true" />
              <div>
                <strong className="stat__value">{h.value}</strong>
                <span className="stat__sub">{h.sub}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
