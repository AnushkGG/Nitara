import React from 'react';
import { Maximize2 } from 'lucide-react';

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
  return (
    <div className="ns">
      <div className="ns-inner">
        <div className="ns-head ns-head--split">
          <div>
            <p className="ns-eyebrow">Architectural Layouts</p>
            <h2 className="ns-title">Floor Plans &amp; Wings</h2>
            <div className="ns-rule" />
          </div>

          <button type="button" className="btn-primary" onClick={onOpenModal}>
            <Maximize2 size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Fullscreen Gallery &amp; Zoom</span>
          </button>
        </div>

        <div className="plan-grid">
          {plans.map((p) => (
            <div
              key={p.title}
              className="plan-card"
              onClick={onOpenModal}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenModal();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className="plan-card__media">
                <img src={p.src} alt={p.title} />
                <span className="plan-card__tag">{p.tag}</span>
              </div>

              <div className="plan-card__body">
                <h3 className="plan-card__title">{p.title}</h3>
                <div className="plan-card__meta">
                  <span>Carpet: {p.carpet}</span>
                  <strong>Total: {p.total}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
