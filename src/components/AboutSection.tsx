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
        <div className="bento">
          <article className="bento__card bento__card--lead" data-reveal>
            <p className="ns-eyebrow">Developer</p>
            <h2 className="ns-title">About the Developer</h2>
            <div className="ns-rule" />
            <p className="about-copy">
              A joint venture by <strong>ABC Corp</strong>, <strong>Mittal Group</strong> &amp;{' '}
              <strong>Success Group</strong> — Pune's most trusted real estate developers with
              decades of experience and consistently on-time delivery.
            </p>
          </article>

          <figure className="bento__card bento__card--logos" data-reveal style={{ '--d': '80ms' } as React.CSSProperties}>
            <img
              src="/assets/nitaara/project-by.png"
              alt="Project By – ABC Corp, Mittal Group & Success Group"
            />
          </figure>

          {badges.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="bento__card bento__card--trust"
                data-reveal
                style={{ '--d': `${160 + i * 80}ms` } as React.CSSProperties}
              >
                <span className="bento__icon">
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <p className="bento__label">{b.label}</p>
                <span className="bento__index">0{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
