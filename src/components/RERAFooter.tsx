import React from 'react';
import { ArrowUpRight, MessageCircle, Phone } from 'lucide-react';

interface RERAFooterProps {
  onEnquire?: () => void;
}

const WA_HREF =
  'https://wa.me/918600612808?text=Hello%20Nitaara%20Tower%20Sales%20Team%2C%20I%20would%20like%20to%20enquire%20about%20residences.';

export const RERAFooter: React.FC<RERAFooterProps> = ({ onEnquire }) => {
  return (
    <footer className="nitaara-footer">
      <div className="footer__inner">
        {/* Closing call to action */}
        <div className="footer__cta" data-reveal>
          <div>
            <p className="footer__eyebrow">Plot No. C8, Sector No. 24</p>
            <h2 className="footer__headline">Visit Nitaara Tower</h2>
          </div>
          <div className="footer__cta-actions">
            {onEnquire && (
              <button type="button" className="footer__btn footer__btn--solid" onClick={onEnquire}>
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
          right to make variations and Modification. | Concept prototype — not an official website.
        </p>

        <p className="footer__copy">© 2024 Nitaara Tower. MahaRERA P52100050692.</p>
      </div>

      <p className="footer__wordmark" aria-hidden="true">Nitaara</p>
    </footer>
  );
};
