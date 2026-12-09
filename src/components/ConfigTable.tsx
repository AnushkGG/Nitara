import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface ConfigTableProps {
  onEnquire: () => void;
}

const configs = [
  {
    type: '3 BHK (Type 01)',
    carpet: '1,058 sq ft',
    total: '1,247 sq ft',
    price: '₹1.85 Cr*',
  },
  {
    type: '3 BHK (Type 02)',
    carpet: '1,050 sq ft',
    total: '1,245 sq ft',
    price: '₹1.85 Cr*',
  },
  {
    type: '4 BHK',
    carpet: '1,380 sq ft',
    total: '1,592 sq ft',
    price: '₹2.36 Cr*',
  },
];

export const ConfigTable: React.FC<ConfigTableProps> = ({ onEnquire }) => {
  return (
    <div className="ns ns--alt">
      <div className="ns-inner">
        <div className="ns-head ns-head--split">
          <div>
            <p className="ns-eyebrow">Configurations &amp; Pricing</p>
            <h2 className="ns-title">Find Your Home</h2>
            <div className="ns-rule" />
          </div>
          <p className="ns-note ns-note--head">
            *All inclusive pricing. Subject to revision. Contact for exact quote.
          </p>
        </div>

        <ul className="res-grid">
          {configs.map((row, i) => {
            const featured = i === configs.length - 1;
            return (
              <li
                key={row.type}
                className={`res${featured ? ' res--featured' : ''}`}
                data-reveal
                style={{ '--d': `${i * 90}ms` } as React.CSSProperties}
              >
                <div className="res__head">
                  <h3 className="res__type">{row.type}</h3>
                  <span className="res__price">{row.price}</span>
                </div>

                <dl className="res__specs">
                  <div>
                    <dt>Carpet Area</dt>
                    <dd>{row.carpet}</dd>
                  </div>
                  <div>
                    <dt>Total Area</dt>
                    <dd>{row.total}</dd>
                  </div>
                </dl>

                <button type="button" className="res__cta" onClick={onEnquire}>
                  <span>Enquire Now</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
