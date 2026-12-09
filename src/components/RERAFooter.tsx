import React, { useRef } from 'react';
import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useScrollContainer } from '../lib/scroll';
import { useMagnetic } from './motion/useMagnetic';
import { SplitTitle } from './motion/primitives';

interface RERAFooterProps {
  onEnquire?: () => void;
}

const WA_HREF =
  'https://wa.me/918600612808?text=Hello%20Nitaara%20Tower%20Sales%20Team%2C%20I%20would%20like%20to%20enquire%20about%20residences.';

export const RERAFooter: React.FC<RERAFooterProps> = ({ onEnquire }) => {
  const container = useScrollContainer();
  const footRef = useRef<HTMLElement>(null);
  const ctaRef = useMagnetic<HTMLButtonElement>();
  const { scrollYProgress } = useScroll({ container, target: footRef, offset: ['start end', 'end end'] });
  // The outlined wordmark fills with brass, left to right, as the page ends
  const clip = useTransform(scrollYProgress, [0.45, 1], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']);

  return (
    <footer className="nitaara-footer" ref={footRef}>
      <div className="footer__inner">
        {/* Closing call to action */}
        <div className="footer__cta" data-reveal>
          <div>
            <p className="footer__eyebrow">Plot No. C8, Sector No. 24</p>
            <SplitTitle as="h2" className="footer__headline" text="Visit Nitaara Tower" />
          </div>
          <div className="footer__cta-actions">
            {onEnquire && (
              <button ref={ctaRef} type="button" className="footer__btn footer__btn--solid" onClick={onEnquire}>
                <span>Request Site Visit</span>
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
            <a className="footer__btn footer__btn--ghost" href={WA_HREF} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="footer__top">
          {/* Address */}
          <div className="footer__col">
            <p className="footer__label">Address</p>
            <p className="footer__name">Nitaara Tower</p>
            <p className="footer__address">
              Plot No. C8, Sector No. 24, Bhakti Shakti Chowk,
              <br />
              Nigdi Pradhikaran, Pune - 411 044
            </p>
          </div>

          {/* Contact */}
          <div className="footer__col">
            <p className="footer__label">Sales</p>
            <p className="footer__phones">
              <Phone size={14} strokeWidth={1.5} aria-hidden="true" />
              <a href="tel:+918600612808">+91 8600612808</a> | <a href="tel:+919890288871">+91 9890288871</a>
            </p>
            <a className="footer__wa" href={WA_HREF} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Chat on WhatsApp: +91 8600612808</span>
            </a>
          </div>

          {/* RERA + QR */}
          <div className="footer__col footer__col--rera">
            <p className="footer__label">Registration</p>
            <p className="footer__rera">MahaRERA: P52100050692</p>
            <div className="footer__badges">
              <img src="/assets/nitaara/rera.png" alt="MahaRERA Registered" />
              <img src="/assets/nitaara/qr1.jpg" alt="MahaRERA QR Code" />
            </div>
          </div>
        </div>

        <p className="footer__disclaimer">
          All Details in this Website are for easy information &amp; concept purposes only, and do
          not form part of the Agreement. This Website is Tentative &amp; Developers Reserve the
          right to make variations and Modification.
          <br />
          <strong>
            Unofficial concept preview, not by the developer. This page is not published by or
            affiliated with the developers of Nitaara Tower. Floor count and specifications are
            illustrative; verify every detail on the MahaRERA portal (P52100050692) and with the
            developer.
          </strong>
        </p>

        <p className="footer__copy">Unofficial concept preview · MahaRERA P52100050692</p>
      </div>

      <div className="footer__wordmark" aria-hidden="true">
        <span className="footer__wordmark-line">Nitaara</span>
        <motion.span className="footer__wordmark-fill" style={{ clipPath: clip }}>
          Nitaara
        </motion.span>
      </div>
    </footer>
  );
};
