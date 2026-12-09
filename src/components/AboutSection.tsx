import React from 'react';
import { BadgeCheck, CalendarCheck, Landmark, type LucideIcon } from 'lucide-react';

const badges: { icon: LucideIcon; label: string }[] = [
  { icon: Landmark, label: 'Admired Landmarks' },
  { icon: CalendarCheck, label: 'Consistently On-Time Delivery' },
  { icon: BadgeCheck, label: 'Quality Construction' },
];

export const AboutSection: React.FC = () => {
  return (
    <div className="ns">
      <div className="ns-inner">
        <div className="about-split">
          <div>
            <p className="ns-eyebrow">Developer</p>
            <h2 className="ns-title">About the Developer</h2>
            <div className="ns-rule" />
            <p className="about-copy">
              A joint venture by <strong>ABC Corp</strong>, <strong>Mittal Group</strong> &amp;{' '}
              <strong>Success Group</strong> — Pune's most trusted real estate developers with
              decades of experience and consistently on-time delivery.
            </p>
          </div>

          <div className="about-partners">
            <img
              src="/assets/nitaara/project-by.png"
              alt="Project By – ABC Corp, Mittal Group & Success Group"
            />
          </div>
        </div>

        <div className="trust-row">
          {badges.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.label} className="trust">
                <Icon className="trust__icon" size={28} strokeWidth={1.25} aria-hidden="true" />
                <p className="trust__label">{b.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
