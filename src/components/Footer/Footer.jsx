import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../Images/qm-1.jpg';
import { PHONE_DISPLAY, STORE_ADDRESS } from '../../api';
import { buildWhatsAppGeneralUrl } from '../../utils/catalogHelpers';
import './Footer.css';

const HOURS = [
  { day: 'Sunday', time: '12:00 PM – 8:00 PM', idx: 0 },
  { day: 'Monday', time: '8:00 AM – 9:00 PM', idx: 1 },
  { day: 'Tuesday', time: '8:00 AM – 9:00 PM', idx: 2 },
  { day: 'Wednesday', time: '8:00 AM – 9:00 PM', idx: 3 },
  { day: 'Thursday', time: '8:00 AM – 9:00 PM', idx: 4 },
  { day: 'Friday', time: '8:00 AM – 9:00 PM', idx: 5 },
  { day: 'Saturday', time: '8:00 AM – 9:00 PM', idx: 6 },
];

export default function Footer() {
  const todayIdx = new Date().getDay();

  return (
    <footer className="qm-footer">
      <div className="qm-container">
        <div className="qm-footer-grid">
          {/* Brand & Contact */}
          <div className="qm-footer-col">
            <Link to="/" className="qm-footer-brand">
              <img src={logoImg} alt="QuickMedics" />
              <div>
                <h3>QuickMedics Pharmacy</h3>
                <span>NAFDAC-Verified · Lagos</span>
              </div>
            </Link>
            <p className="qm-footer-bio">
              Dedicated to your family’s health, QuickMedics Pharmacy delivers authentic medications,
              expert pharmacist consultations, and same-day delivery across Lagos.
            </p>
            <div className="qm-footer-contact">
              <a href="tel:+2348163943804">📞 {PHONE_DISPLAY} · 0811 353 9265</a>
              <a href="mailto:admin@quickmedics.ng">✉️ admin@quickmedics.ng</a>
            </div>
            <div className="qm-footer-socials">
              <a
                href="https://www.instagram.com/quickmedics.rx/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <i className="fa-brands fa-instagram" />
              </a>
              <a
                href="https://web.facebook.com/p/QuickMedics-Pharmacy-Ltd-61554023852848/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <i className="fa-brands fa-facebook-f" />
              </a>
              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                <i className="fa-brands fa-whatsapp" />
              </a>
            </div>
          </div>

          {/* Help */}
          <div className="qm-footer-col">
            <h4>Help</h4>
            <ul>
              <li><Link to="/track">Track your order</Link></li>
              <li><Link to="/refills">Find my refills</Link></li>
              <li><Link to="/returns">Return policy</Link></li>
              <li><Link to="/contact">Contact us</Link></li>
              <li><Link to="/faq">FAQs</Link></li>
            </ul>
          </div>

          {/* Explore (includes preserved Training & Affiliate pages) */}
          <div className="qm-footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">All medications</Link></li>
              <li><Link to="/featured">Featured this week</Link></li>
              <li><Link to="/training">Pharmacy Training</Link></li>
              <li><Link to="/affiliate">Affiliate Program</Link></li>
              <li><Link to="/about">About QuickMedics</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Hours & Outlet */}
          <div className="qm-footer-col">
            <h4>Hours &amp; Location</h4>
            <ul className="qm-hours-list">
              {HOURS.map((h) => (
                <li key={h.day} className={h.idx === todayIdx ? 'today' : ''}>
                  <span>{h.day}</span>
                  <span>{h.time}</span>
                </li>
              ))}
            </ul>
            <div className="qm-outlet-card">
              <strong>QuickMedics Pharmacy — Megida-Ipaja</strong>
              <p>{STORE_ADDRESS}</p>
              <div className="qm-outlet-actions">
                <a href="tel:+2348163943804">Call outlet</a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Guide+Plaza+Alaja+Road+Megida+Ipaja+Lagos"
                  target="_blank"
                  rel="noreferrer"
                >
                  Directions ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="qm-footer-bottom">
          <p>© {new Date().getFullYear()} QuickMedics Pharmacy Ltd. All rights reserved.</p>
          <div className="qm-footer-bottom-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/returns">Returns</Link>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Pharmacist Button */}
      <a
        href={buildWhatsAppGeneralUrl()}
        className="qm-whatsapp-float"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with a pharmacist on WhatsApp"
      >
        <i className="fa-brands fa-whatsapp" />
      </a>
    </footer>
  );
}
