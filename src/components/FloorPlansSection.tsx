import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { SplitTitle } from './motion/primitives';

interface FloorPlansSectionProps {
  onOpenModal: () => void;
}

const plans = [
  {
    title: '3 BHK — Type 01',
    carpet: '1,058 sq ft',
    balcony: '189 sq ft',
    total: '1,247 sq ft',
    src: '/assets/nitaara/floorplan/floor-plan1.jpg',
    tag: 'Wing Plan',
  },
  {
    title: '3 BHK — Type 02',
    carpet: '1,050 sq ft',
    balcony: '195 sq ft',
    total: '1,245 sq ft',
    src: '/assets/nitaara/floorplan/floor-plan2.jpg',
    tag: 'Wing Plan',
  },
  {
    title: '4 BHK — Luxury',
    carpet: '1,380 sq ft',
    balcony: '212 sq ft',
    total: '1,592 sq ft',
    src: '/assets/nitaara/floorplan/floor-plan3.jpg',
    tag: 'Wing Plan',
  },
  {
    title: 'First Floor Key Plan',
    carpet: 'Master Layout',
    balcony: 'Podium Terrace',
    total: 'Floor 1',
    src: '/assets/nitaara/floorplan/master-plan.jpg',
    tag: 'Site Plan',
  },
];

export const FloorPlansSection: React.FC<FloorPlansSectionProps> = ({ onOpenModal }) => {
  const [active, setActive] = useState(0);
  const plan = plans[active];

  return (
    <div className="ns">
      <div className="ns-inner">
        <div className="ns-head ns-head--split">
          <div>
            <p className="ns-eyebrow">Architectural Layouts</p>
            <SplitTitle text="Floor Plans & Wings" />
            <div className="ns-rule" />
          </div>

          <button type="button" className="btn-primary" onClick={onOpenModal}>
            <Maximize2 size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Fullscreen Gallery &amp; Zoom</span>
          </button>
        </div>

        <div className="plans" data-reveal>
          <div className="plans__list" role="tablist" aria-label="Floor plans">
            {plans.map((p, i) => (
              <button
                key={p.title}
                type="button"
                role="tab"
                id={`plan-tab-${i}`}
                aria-selected={i === active}
                aria-controls="plan-stage"
                className="plans__item"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className="plans__num">0{i + 1}</span>
                <span className="plans__text">
                  <span className="plans__title">{p.title}</span>
                  <span className="plans__meta">
                    Carpet: {p.carpet} <span aria-hidden="true">·</span> Total: {p.total}
                  </span>
                </span>
                <span className="plans__tag">{p.tag}</span>
              </button>
            ))}
          </div>

          <div
            id="plan-stage"
            className="plans__stage"
            role="tabpanel"
            aria-labelledby={`plan-tab-${active}`}
          >
            {plans.map((p, i) => (
              <img
                key={p.src}
                src={p.src}
                alt={p.title}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={i === active ? 'is-active' : undefined}
              />
            ))}
            <button type="button" className="plans__zoom" onClick={onOpenModal} aria-label={`Open ${plan.title} full screen`}>
              <Maximize2 size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Open {plan.title}</span>
            </button>
            <dl className="plans__specs" key={active}>
              <div>
                <dt>Carpet</dt>
                <dd>{plan.carpet}</dd>
              </div>
              <div>
                <dt>Balcony</dt>
                <dd>{plan.balcony}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{plan.total}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
