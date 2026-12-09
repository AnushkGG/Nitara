import React, { useState } from 'react';
import { GraduationCap, MapPin, ShoppingBag, TrainFront, type LucideIcon } from 'lucide-react';
import { SplitTitle } from './motion/primitives';

const conveniences = [
  { label: 'D Mart', time: '1 min' },
  { label: 'Bhakti Shakti Garden', time: '1 min' },
  { label: 'Cityone Mall', time: '5 mins' },
  { label: 'Appu Ghar', time: '5 mins' },
  { label: 'Star Bazaar', time: '5 mins' },
  { label: 'Elpro City Square Mall', time: '10 mins' },
  { label: 'Sentosa Water Park', time: '10 mins' },
];

const transit = [
  { label: 'Old Mumbai-Pune Expressway', time: '1 min' },
  { label: 'Bhakti Shakti Metro Station', time: '3 mins' },
  { label: 'Bhakti Shakti Bus Terminal', time: '2 mins' },
  { label: 'Akurdi Railway Station', time: '10 mins' },
  { label: 'Chinchwad Station', time: '10 mins' },
  { label: 'Chakan MIDC', time: '15 mins' },
  { label: 'Talwade IT/MIDC', time: '10 mins' },
];

const schools = [
  { label: 'Dnyan Prabodhini School', time: '5 mins' },
  { label: 'City Pride School', time: '5 mins' },
  { label: 'St. Ursula High School', time: '6 mins' },
  { label: 'SB Patil College', time: '10 mins' },
  { label: 'PCCOE Engineering College', time: '10 mins' },
  { label: 'DY Patil College Campus', time: '10 mins' },
  { label: 'Elpro International School', time: '10 mins' },
];

interface LocCategory {
  title: string;
  icon: LucideIcon;
  items: { label: string; time: string }[];
}

const categories: LocCategory[] = [
  { title: 'Conveniences', icon: ShoppingBag, items: conveniences },
  { title: 'Transit & Connectivity', icon: TrainFront, items: transit },
  { title: 'Schools & Colleges', icon: GraduationCap, items: schools },
];

export const LocationSection: React.FC = () => {
  const [tab, setTab] = useState(0);
  const cat = categories[tab];

  return (
    <div className="ns">
      <div className="ns-inner">
        <div className="ns-head">
          <p className="ns-eyebrow">Location</p>
          <SplitTitle text="Prime Location Advantage" />
          <div className="ns-rule" />
        </div>

        <div className="loc">
          <figure className="loc__map" data-reveal>
            <img
              src="/assets/nitaara/map.jpg"
              alt="Nitaara Tower Location Map – Nigdi Pradhikaran, Pune"
              loading="lazy"
            />
            <figcaption className="loc__pin">
              <MapPin size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Bhakti Shakti Chowk, Nigdi Pradhikaran</span>
            </figcaption>
          </figure>

          <div className="loc__panel" data-reveal style={{ '--d': '100ms' } as React.CSSProperties}>
            <div className="seg" role="tablist" aria-label="Nearby places">
              {categories.map((c, i) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.title}
                    type="button"
                    role="tab"
                    id={`loc-tab-${i}`}
                    aria-selected={i === tab}
                    aria-controls="loc-list"
                    className="seg__btn"
                    onClick={() => setTab(i)}
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span>{c.title}</span>
                  </button>
                );
              })}
            </div>

            <ul
              id="loc-list"
              key={tab}
              className="loc__list"
              role="tabpanel"
              aria-labelledby={`loc-tab-${tab}`}
            >
              {cat.items.map((item, i) => (
                <li key={item.label} style={{ '--i': i } as React.CSSProperties}>
                  <span>{item.label}</span>
                  <span className="loc__time">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
