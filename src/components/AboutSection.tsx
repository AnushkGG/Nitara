import React from 'react';
import { BadgeCheck, CalendarCheck, Landmark, type LucideIcon } from 'lucide-react';
import { SplitTitle } from './motion/primitives';

const badges: { icon: LucideIcon; label: string }[] = [
  { icon: Landmark, label: 'Admired Landmarks' },
  { icon: CalendarCheck, label: 'Consistently On-Time Delivery' },
  { icon: BadgeCheck, label: 'Quality Construction' },
];

/* Split layout: the heading and copy stay pinned on the left while the
   partner logos and trust points scroll past on the right. */
export const AboutSection: React.FC = () => {
  return (
    <div className="ns">
      <div className="ns-inner about">
        <div className="about__pin">
          <p className="ns-eyebrow">Developer</p>
          <SplitTitle text="About the Developer" />
          <div className="ns-rule" />
          <p className="about-copy" data-reveal>
            A joint venture by <strong>ABC Corp</strong>, <strong>Mittal Group</strong> &amp;{' '}
            <strong>Success Group</strong> — Pune's most trusted real estate developers with
            decades of experience and consistently on-time delivery.
          </p>
        </div>

        <div className="about__stack">
          <figure className="about__logos" data-reveal>
            <img
              src="/assets/nitaara/project-by.png"
              alt="Project By – ABC Corp, Mittal Group & Success Group"
            />
          </figure>

          {badges.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={b.label} className="about__trust" data-reveal>
                <span className="about__num">0{i + 1}</span>
                <Icon className="about__icon" size={28} strokeWidth={1.25} aria-hidden="true" />
                <p className="about__label">{b.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
