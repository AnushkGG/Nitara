import React, { useState, useEffect } from 'react';
import { Check, MessageCircle, X } from 'lucide-react';
import { project } from '../data/nitaara.data';

export interface EnquiryPrefill {
  floor?: number;
  unitNo?: string;
  label?: string;
  price?: string;
}

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'floorplan' | 'sitevisit';
  prefill?: EnquiryPrefill | null;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'floorplan',
  prefill,
}) => {
  const [mode, setMode] = useState<'floorplan' | 'sitevisit'>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setIsSubmitted(false);
  }, [initialMode, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unitDesc = prefill?.unitNo
    ? `Floor ${prefill.floor || ''} · Flat ${prefill.unitNo} (${prefill.label || 'Residence'})${prefill.price ? ' - ' + prefill.price : ''}`
    : 'Nitaara Tower Nigdi Pradhikaran (3 & 4 BHK Luxury Residences)';

  const defaultWhatsappMessage =
    mode === 'floorplan'
      ? `Hello Nitaara Tower! I am interested in requesting the official floor plan & brochure for ${unitDesc}. My name is ${name || 'Buyer'} (Phone: ${phone || 'contact me'}).`
      : `Hello Nitaara Tower! I would like to request a site visit for Nitaara Tower, Bhakti Shakti Chowk, Nigdi Pradhikaran. Interested in: ${unitDesc}. Preferred Date: ${date || 'Soon'}. Name: ${name || 'Buyer'} (Phone: ${phone || 'contact me'}).`;

  const whatsappUrl = `https://wa.me/918600612808?text=${encodeURIComponent(
    defaultWhatsappMessage
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 400);
  };

  return (
    <div
      className="enquiry-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="enquiry-modal-card" role="dialog" aria-modal="true" aria-label="Enquiry">
        {/* Close Button */}
        <button
          type="button"
          className="enquiry-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>

        {/* Tab Toggle */}
        <div className="modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'floorplan'}
            className={mode === 'floorplan' ? 'is-active' : undefined}
            onClick={() => {
              setMode('floorplan');
              setIsSubmitted(false);
            }}
          >
            Request Floor Plan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sitevisit'}
            className={mode === 'sitevisit' ? 'is-active' : undefined}
            onClick={() => {
              setMode('sitevisit');
              setIsSubmitted(false);
            }}
          >
            Request for Site Visit
          </button>
        </div>

        {isSubmitted ? (
          <div className="enq-success">
            <div className="enq-success__mark">
              <Check size={24} strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="enq-success__title">Enquiry Received Successfully</h3>
            <p className="enq-success__copy">
              Thank you, <strong>{name || 'valued customer'}</strong>! Our senior relationship
              manager for Nitaara Tower will connect with you regarding {unitDesc}.
            </p>

            <div className="enq-actions enq-actions--center">
              <a
                className="btn-wa"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>Instant WhatsApp Connect</span>
              </a>
              <button type="button" className="btn-outline" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="enq-field">
              <label className="enq-label enq-label--accent">Residence of Interest</label>
              <div className="enq-readout">{unitDesc}</div>
            </div>

            <div className="enq-row">
              <div className="enq-field">
                <label className="enq-label" htmlFor="enq-name">
                  Your Name *
                </label>
                <input
                  id="enq-name"
                  className="enq-input"
                  type="text"
                  required
                  placeholder="e.g. Rahul Patil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="enq-field">
                <label className="enq-label" htmlFor="enq-phone">
                  Phone Number (+91) *
                </label>
                <input
                  id="enq-phone"
                  className="enq-input"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className={mode === 'sitevisit' ? 'enq-row' : 'enq-row enq-row--single'}>
              <div className="enq-field">
                <label className="enq-label" htmlFor="enq-email">
                  Email Address
                </label>
                <input
                  id="enq-email"
                  className="enq-input"
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {mode === 'sitevisit' && (
                <div className="enq-field">
                  <label className="enq-label" htmlFor="enq-date">
                    Preferred Visit Date
                  </label>
                  <input
                    id="enq-date"
                    className="enq-input"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="enq-field">
              <label className="enq-label" htmlFor="enq-notes">
                Notes or Specific Questions
              </label>
              <textarea
                id="enq-notes"
                className="enq-input enq-input--area"
                rows={2}
                placeholder="Inquire about payment schedules, floor rise policy, or bank loan sanctions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="enq-actions">
              <button type="submit" className="btn-primary enq-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending Request...' : mode === 'floorplan' ? 'Send Floor Plan Request' : 'Confirm Site Visit'}
              </button>

              <a
                className="btn-wa"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Chat directly on WhatsApp"
              >
                <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="enq-foot">
              MahaRERA: <strong>{project.rera.number}</strong> · Direct Helpline:{' '}
              <a href="tel:+918600612808">+91 8600612808</a>
              <br />
              Location: Bhakti Shakti Chowk, Nigdi Pradhikaran, Pune 411044.
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

