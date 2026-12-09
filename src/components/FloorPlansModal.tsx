import React, { useState, useEffect } from 'react';
import { Search, Sparkle, X } from 'lucide-react';
import { images } from '../data/nitaara.data';

export type PlanTab = 'all' | 'site' | 'wing';

interface FloorPlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnquiry: (unitInfo?: { floor?: number; unitNo?: string; label?: string; price?: string }) => void;
  initialTab?: PlanTab;
}

interface PlanItem {
  id: string;
  name: string;
  subtitle: string;
  src: string;
  type: 'site' | 'wing';
  config: string;
  carpetArea: string;
  balconyArea: string;
  totalArea: string;
  price: string;
  terraceNote?: string;
}

const PLANS: PlanItem[] = [
  {
    id: '3bhk-type-01',
    name: '3 BHK (Type 01)',
    subtitle: 'Flat X01 (Floors 1 to 25)',
    src: '/assets/nitaara/floorplan/floor-plan1.jpg',
    type: 'wing',
    config: '3 BHK',
    carpetArea: '1,058 sq ft',
    balconyArea: '189 sq ft',
    totalArea: '1,247 sq ft',
    price: '₹1.85 Cr All inclusive',
    terraceNote: 'Floor 1 includes 1,519 sq ft private podium terrace',
  },
  {
    id: '3bhk-type-02',
    name: '3 BHK (Type 02)',
    subtitle: 'Flat X02 (Floors 1 to 25)',
    src: '/assets/nitaara/floorplan/floor-plan2.jpg',
    type: 'wing',
    config: '3 BHK',
    carpetArea: '1,050 sq ft',
    balconyArea: '195 sq ft',
    totalArea: '1,245 sq ft',
    price: '₹1.85 Cr All inclusive',
    terraceNote: 'Floor 1 includes 126 sq ft private terrace',
  },
  {
    id: '4bhk',
    name: '4 BHK Grand Luxury',
    subtitle: 'Flat X03 (Floors 1 to 25)',
    src: '/assets/nitaara/floorplan/floor-plan3.jpg',
    type: 'wing',
    config: '4 BHK',
    carpetArea: '1,380 sq ft',
    balconyArea: '212 sq ft',
    totalArea: '1,592 sq ft',
    price: '₹2.36 Cr All inclusive',
    terraceNote: 'Floor 1 includes 1,100 sq ft private podium terrace',
  },
  {
    id: 'master-plan',
    name: 'First Floor Plan & Key Layout',
    subtitle: 'Wing Layout & Master Core Schedule',
    src: '/assets/nitaara/floorplan/master-plan.jpg',
    type: 'site',
    config: 'Wing & Core',
    carpetArea: 'All 3 Flats',
    balconyArea: '3 High-Speed Lifts',
    totalArea: 'G + 25 Residential Slabs',
    price: 'Key Layout Schedule',
    terraceNote: 'Depicts architectural layout, 2 fire staircases, and podium gardens',
  },
];

export const FloorPlansModal: React.FC<FloorPlansModalProps> = ({
  isOpen,
  onClose,
  onOpenEnquiry,
  initialTab = 'all',
}) => {
  const [activeTab, setActiveTab] = useState<PlanTab>(initialTab);
  const [lightboxPlan, setLightboxPlan] = useState<PlanItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPos, setPanPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setActiveTab(initialTab);
    setLightboxPlan(null);
  }, [initialTab, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxPlan) {
          setLightboxPlan(null);
        } else if (isOpen) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lightboxPlan, onClose]);

  if (!isOpen) return null;

  const filteredPlans =
    activeTab === 'all'
      ? PLANS
      : activeTab === 'site'
      ? PLANS.filter((p) => p.type === 'site')
      : PLANS.filter((p) => p.type === 'wing');

  const openLightbox = (plan: PlanItem) => {
    setLightboxPlan(plan);
    setZoomLevel(1);
    setPanPos({ x: 0, y: 0 });
  };

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(Math.max(0.8, prev + delta), 3.0));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanPos({ x: 0, y: 0 });
  };

  const tabs: { id: PlanTab; label: string }[] = [
    { id: 'all', label: 'All Plans' },
    { id: 'site', label: 'Site Plan' },
    { id: 'wing', label: 'Wing Plan' },
  ];

  return (
    <div className="floor-plans-modal-backdrop" role="dialog" aria-modal="true" aria-label="Floor plans">
      {/* Top Header */}
      <header className="fpm-header">
        <div className="fpm-brand">
          <img className="fpm-logo" src={images.logo} alt="Nitaara Tower" />
          <div>
            <div className="fpm-eyebrow">Architectural Plans & Layouts</div>
            <div className="fpm-heading">Nitaara Tower — Nigdi Pradhikaran</div>
          </div>
        </div>

        {/* Builder Filter Tabs: All / Site Plan / Wing Plan */}
        <div className="plan-tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              data-tab={t.id}
              aria-selected={activeTab === t.id}
              className={activeTab === t.id ? 'is-active' : undefined}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Close Button */}
        <button
          type="button"
          className="btn-outline fpm-close"
          onClick={onClose}
          aria-label="Close plans viewer"
        >
          <X size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Close</span>
        </button>
      </header>

      {/* Main Grid Content */}
      <div className="fpm-grid">
        {filteredPlans.map((plan) => (
          <div key={plan.id} data-plan-id={plan.id} className="fpm-card">
            {/* Thumbnail */}
            <div className="fpm-card__media" onClick={() => openLightbox(plan)}>
              <img src={plan.src} alt={plan.name} />
              <span className="fpm-card__inspect">
                <Search size={12} strokeWidth={1.5} aria-hidden="true" />
                Inspect CAD Plan
              </span>
            </div>

            {/* Details */}
            <div className="fpm-card__body">
              <div className="fpm-card__sub">{plan.subtitle}</div>
              <h3 className="fpm-card__title">{plan.name}</h3>

              {/* Specs Box */}
              <dl className="fpm-specs">
                <div>
                  <dt>CARPET AREA</dt>
                  <dd>{plan.carpetArea}</dd>
                </div>
                <div>
                  <dt>BALCONY / AMENITY</dt>
                  <dd>{plan.balconyArea}</dd>
                </div>
                <div className="fpm-specs__total">
                  <dt>TOTAL USABLE AREA</dt>
                  <dd>{plan.totalArea}</dd>
                </div>
              </dl>

              {plan.terraceNote && (
                <div className="fpm-card__note">
                  <Sparkle size={12} strokeWidth={1.5} aria-hidden="true" />
                  {plan.terraceNote}
                </div>
              )}

              {/* Price & CTA */}
              <div className="fpm-card__foot">
                <div>
                  <div className="fpm-card__price-label">PRICING</div>
                  <strong className="fpm-card__price">{plan.price}</strong>
                </div>

                <div className="fpm-card__actions">
                  <button type="button" className="btn-outline fpm-btn-sm" onClick={() => openLightbox(plan)}>
                    View Plan
                  </button>
                  <button
                    type="button"
                    className="btn-primary fpm-btn-sm"
                    onClick={() => {
                      onOpenEnquiry({
                        label: plan.name,
                        price: plan.price,
                      });
                    }}
                  >
                    Enquire
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Master Plan / Unit Plan Lightbox */}
      {lightboxPlan && (
        <div className="plan-lightbox-overlay" onPointerUp={() => setIsDragging(false)}>
          {/* Lightbox Toolbar */}
          <div className="lb-toolbar">
            <div>
              <span className="fpm-eyebrow">CAD Floor Plan Lightbox</span>
              <h2 className="lb-title">
                {lightboxPlan.name} · {lightboxPlan.totalArea} ({lightboxPlan.price})
              </h2>
            </div>

            {/* Pan/Zoom Controls */}
            <div className="lb-controls">
              <button type="button" className="lb-zoom" onClick={() => handleZoom(0.25)} title="Zoom In">
                +
              </button>
              <button type="button" className="lb-zoom" onClick={() => handleZoom(-0.25)} title="Zoom Out">
                -
              </button>
              <button type="button" className="lb-zoom" onClick={handleResetZoom} title="Reset Zoom to 100%">
                Reset ({Math.round(zoomLevel * 100)}%)
              </button>

              <button
                type="button"
                className="btn-primary fpm-btn-sm"
                onClick={() =>
                  onOpenEnquiry({
                    label: lightboxPlan.name,
                    price: lightboxPlan.price,
                  })
                }
              >
                Request Floor Plan
              </button>

              <button type="button" className="btn-outline fpm-btn-sm" onClick={() => setLightboxPlan(null)}>
                <X size={14} strokeWidth={1.5} aria-hidden="true" />
                Close
              </button>
            </div>
          </div>

          {/* Interactive Pan/Zoom Canvas */}
          <div
            className="lb-canvas"
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            onPointerDown={(e) => {
              setIsDragging(true);
              setDragStart({ x: e.clientX - panPos.x, y: e.clientY - panPos.y });
            }}
            onPointerMove={(e) => {
              if (!isDragging) return;
              setPanPos({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y,
              });
            }}
            onWheel={(e) => {
              e.preventDefault();
              const delta = e.deltaY < 0 ? 0.15 : -0.15;
              handleZoom(delta);
            }}
          >
            <img
              className="lb-image"
              src={lightboxPlan.src}
              alt={lightboxPlan.name}
              draggable={false}
              style={{
                transform: `translate(${panPos.x}px, ${panPos.y}px) scale(${zoomLevel})`,
                transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              }}
            />

            <div className="lb-hint">Click & drag to pan · Mouse wheel or buttons to zoom</div>
          </div>
        </div>
      )}
    </div>
  );
};

