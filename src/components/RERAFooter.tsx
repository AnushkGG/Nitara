import React from 'react';
import { MessageCircle } from 'lucide-react';

export const RERAFooter: React.FC = () => {
  return (
    <footer className="nitaara-footer">
      <div className="footer__inner">
        <div className="footer__top">
          {/* Address & contact */}
          <div className="footer__contact">
            <p className="footer__name">Nitaara Tower</p>
            <p className="footer__address">
              Plot No. C8, Sector No. 24, Bhakti Shakti Chowk,
              <br />
              Nigdi Pradhikaran, Pune - 411 044
            </p>
            <p className="footer__phones">
              <a href="tel:+918600612808">+91 8600612808</a> | <a href="tel:+919890288871">+91 9890288871</a>
            </p>
            <a
              className="footer__wa"
              href="https://wa.me/918600612808?text=Hello%20Nitaara%20Tower%20Sales%20Team%2C%20I%20would%20like%20to%20enquire%20about%20residences."
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Chat on WhatsApp: +91 8600612808</span>
            </a>
            <p className="footer__rera">MahaRERA: P52100050692</p>
          </div>

          {/* RERA + QR */}
          <div className="footer__badges">
            <img src="/assets/nitaara/rera.png" alt="MahaRERA Registered" />
            <img src="/assets/nitaara/qr1.jpg" alt="MahaRERA QR Code" />
          </div>
        </div>

        <p className="footer__disclaimer">
          All Details in this Website are for easy information &amp; concept purposes only, and do
          not form part of the Agreement. This Website is Tentative &amp; Developers Reserve the
          right to make variations and Modification. | Concept prototype — not an official website.
        </p>

        <p className="footer__copy">© 2024 Nitaara Tower. MahaRERA P52100050692.</p>
      </div>
    </footer>
  );
};
