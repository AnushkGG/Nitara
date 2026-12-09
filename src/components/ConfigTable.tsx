import React from 'react';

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
        <div className="ns-head">
          <p className="ns-eyebrow">Configurations &amp; Pricing</p>
          <h2 className="ns-title">Find Your Home</h2>
          <div className="ns-rule" />
        </div>

        <div className="config-wrap">
          <table className="config">
            <thead>
              <tr>
                {['Configuration', 'Carpet Area', 'Total Area', 'Price', ''].map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {configs.map((row) => (
                <tr key={row.type}>
                  <td className="config__type">{row.type}</td>
                  <td>{row.carpet}</td>
                  <td>{row.total}</td>
                  <td className="config__price">{row.price}</td>
                  <td>
                    <button type="button" className="btn-outline" onClick={onEnquire}>
                      Enquire Now
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="ns-note">
          *All inclusive pricing. Subject to revision. Contact for exact quote.
        </p>
      </div>
    </div>
  );
};
