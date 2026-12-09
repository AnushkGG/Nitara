import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useScrollContainer } from '../lib/scroll';
import { SplitTitle } from './motion/primitives';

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

const ResidenceCard: React.FC<{
  row: (typeof configs)[number];
  i: number;
  n: number;
  progress: MotionValue<number>;
  onEnquire: () => void;
}> = ({ row, i, n, progress, onEnquire }) => {
  // Once the next card starts covering this one, it settles back and dims
  const start = i / n;
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - 1 - i) * 0.05]);
  const shade = useTransform(progress, [start, 1], [0, (n - 1 - i) * 0.12]);
  const featured = i === n - 1;

  return (
    <li className="stack__slot" style={{ '--i': i } as React.CSSProperties}>
      <motion.article
        className={`res${featured ? ' res--featured' : ''}`}
        style={{ scale, transformOrigin: 'top center' }}
      >
        <div className="res__head">
          <span className="res__num">0{i + 1}</span>
          <h3 className="res__type">{row.type}</h3>
        </div>

        <span className="res__price">{row.price}</span>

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

        <motion.span className="res__shade" style={{ opacity: shade }} aria-hidden="true" />
      </motion.article>
    </li>
  );
};

export const ConfigTable: React.FC<ConfigTableProps> = ({ onEnquire }) => {
  const container = useScrollContainer();
  const listRef = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({
    container,
    target: listRef,
    offset: ['start 120px', 'end end'],
  });

  return (
    <div className="ns ns--alt">
      <div className="ns-inner">
        <div className="ns-head ns-head--split">
          <div>
            <p className="ns-eyebrow">Configurations &amp; Pricing</p>
            <SplitTitle text="Find Your Home" />
            <div className="ns-rule" />
          </div>
          <p className="ns-note ns-note--head">
            *All inclusive pricing. Subject to revision. Contact for exact quote.
          </p>
        </div>

        <ul className="stack" ref={listRef}>
          {configs.map((row, i) => (
            <ResidenceCard
              key={row.type}
              row={row}
              i={i}
              n={configs.length}
              progress={scrollYProgress}
              onEnquire={onEnquire}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};
